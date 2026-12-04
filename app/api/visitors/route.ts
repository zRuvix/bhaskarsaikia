import Redis from "ioredis";

export const runtime = "nodejs";

let client: Redis | undefined;
const key = "portfolio:visitors";
// Visitors counted before the rename; merged into `key` once per server instance.
const legacyKey = "arex:portfolio:visitors";
let migrated = false;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (body?.id !== null && (typeof body?.id !== "string" || !uuid.test(body.id))) {
    return new Response(null, { status: 400 });
  }

  if (process.env.REDIS_URL) {
    try {
      if (!client || client.status === "end") {
        client = new Redis(process.env.REDIS_URL, {
          connectTimeout: 4000,
          commandTimeout: 4000,
          maxRetriesPerRequest: 1,
          retryStrategy: attempt => attempt === 1 ? 100 : null,
        });
        client.on("error", () => { /* Command failures are handled below. */ });
      }
      if (!migrated) {
        await client.sunionstore(key, key, legacyKey);
        migrated = true;
      }
      if (body.id) await client.sadd(key, body.id);
      const count = await client.scard(key);
      return Response.json({ count }, { headers: { "Cache-Control": "no-store" } });
    } catch {
      return new Response(null, { status: 503 });
    }
  }

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return new Response(null, { status: 503 });

  // Set membership makes retries and repeat visits from the same browser idempotent.
  const commands = body.id ? [["SADD", key, body.id], ["SCARD", key]] : [["SCARD", key]];
  if (!migrated) commands.unshift(["SUNIONSTORE", key, key, legacyKey]);
  try {
    const response = await fetch(`${url.replace(/\/$/, "")}/multi-exec`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) {
      const results = await response.json();
      const count = results.at(-1)?.result;
      if (results.length === commands.length && results.every((r: { error?: string }) => !r.error)
        && Number.isSafeInteger(count) && count >= 0) {
        migrated = true;
        return Response.json({ count }, { headers: { "Cache-Control": "no-store" } });
      }
    }
  } catch {
    // The portfolio can still render when the counter is unavailable.
  }
  return new Response(null, { status: 503 });
}
