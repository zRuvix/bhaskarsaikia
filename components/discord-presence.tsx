"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "../config";
import { DiscordLogo } from "./brand-icons";
import { DiscordInkIcon } from "./animated-icons";

type Status = "online" | "idle" | "dnd" | "offline";

type Activity = {
  id: string;
  type: number;
  name: string;
  state?: string;
  details?: string;
  application_id?: string;
  emoji?: { name: string; id?: string; animated?: boolean };
  timestamps?: { start?: number; end?: number };
  assets?: { large_image?: string; large_text?: string; small_image?: string; small_text?: string };
};

type Presence = {
  discord_user: {
    id: string;
    username: string;
    global_name: string | null;
    avatar: string | null;
    avatar_decoration_data: { asset: string } | null;
  };
  discord_status: Status;
  activities: Activity[];
  kv?: Record<string, string>;
};

const statusLabel: Record<Status, string> = {
  online: "Online",
  idle: "Away",
  dnd: "Do not disturb",
  offline: "Offline",
};

const verbs: Record<number, string> = { 0: "Playing", 1: "Streaming", 2: "Listening to", 3: "Watching", 5: "Competing in" };

/** Discord's `mp:external/...` and app-asset ids both resolve to a public image URL. */
function assetUrl(asset: string | undefined, applicationId?: string) {
  if (!asset) return null;
  if (asset.startsWith("mp:")) return `https://media.discordapp.net/${asset.slice(3)}`;
  if (asset.startsWith("spotify:")) return `https://i.scdn.co/image/${asset.slice(8)}`;
  if (applicationId && /^\d+$/.test(asset)) return `https://cdn.discordapp.com/app-assets/${applicationId}/${asset}.png`;
  return null;
}

function avatarUrl(user: Presence["discord_user"]) {
  if (!user.avatar) return `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> BigInt(22)) % BigInt(6))}.png`;
  const ext = user.avatar.startsWith("a_") ? "gif" : "webp";
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=160`;
}

// Display names are sometimes padded with symbols to sort first in member lists.
function cleanName(user: Presence["discord_user"]) {
  const name = (user.global_name ?? "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s+/g, " ").trim();
  return name || user.username;
}

function elapsedLabel(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

function ActivityRow({ activity, now }: { activity: Activity; now: number }) {
  const large = assetUrl(activity.assets?.large_image, activity.application_id);
  const small = assetUrl(activity.assets?.small_image, activity.application_id);
  const start = activity.timestamps?.start;
  return (
    <div className="discordActivity">
      <div className="discordActivityArt">
        {large ? <img src={large} alt={activity.assets?.large_text ?? ""} width={52} height={52} referrerPolicy="no-referrer" />
          : <span className="discordActivityFallback"><DiscordLogo size={22} /></span>}
        {small && <img className="discordActivitySmall" src={small} alt={activity.assets?.small_text ?? ""} title={activity.assets?.small_text}
          width={20} height={20} referrerPolicy="no-referrer" />}
      </div>
      <div className="discordActivityText">
        <small>{verbs[activity.type] ?? "Doing"}</small>
        <strong>{activity.name}</strong>
        {activity.details && <span>{activity.details}</span>}
        {activity.state && <span>{activity.state}</span>}
        {start && <span className="discordElapsed">{elapsedLabel(now - start)} elapsed</span>}
      </div>
    </div>
  );
}

export function DiscordPresence() {
  const [presence, setPresence] = useState<Presence | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const { api, userId, pollMs } = siteConfig.discord;
    let controller: AbortController | undefined;
    let timer: number;

    async function load() {
      controller?.abort();
      controller = new AbortController();
      try {
        const response = await fetch(`${api}/${userId}`, { signal: controller.signal, cache: "no-store" });
        const body = await response.json();
        if (body?.success && body.data?.discord_user) setPresence(body.data);
      } catch { /* Keep showing the last presence we had. */ }
      timer = window.setTimeout(load, document.hidden ? pollMs * 4 : pollMs);
    }

    function onVisible() {
      if (document.hidden) return;
      clearTimeout(timer);
      void load();
    }

    void load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      controller?.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const activities = presence?.activities.filter(activity => activity.type !== 4) ?? [];
  const ticking = activities.some(activity => activity.timestamps?.start);
  useEffect(() => {
    if (!ticking) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [ticking]);

  if (!presence) return null;

  const user = presence.discord_user;
  const custom = presence.activities.find(activity => activity.type === 4);
  const decoration = user.avatar_decoration_data?.asset;
  const join = presence.kv?.JOIN?.startsWith("https://discord.gg/") ? presence.kv.JOIN : null;
  const status = presence.discord_status in statusLabel ? presence.discord_status : "offline";

  return (
    <section aria-labelledby="discord">
      <div className="sectionHeading">
        <h2 id="discord" data-reveal="ink">{siteConfig.discord.heading}</h2>
        {join && <a className="discordJoin" data-ai-trigger="" href={join} target="_blank" rel="noreferrer" data-reveal="rise">
          <DiscordInkIcon size={15} /> Join server
        </a>}
      </div>
      <div className="discordCard" data-reveal="rise">
        <div className="discordProfile">
          <a className="discordAvatar" href={`https://discord.com/users/${user.id}`} target="_blank" rel="noreferrer"
            aria-label={`Open ${user.username} on Discord`}>
            <img src={avatarUrl(user)} alt="" width={64} height={64} referrerPolicy="no-referrer" />
            {decoration && <img className="discordDecoration" alt="" width={77} height={77} referrerPolicy="no-referrer"
              src={`https://cdn.discordapp.com/avatar-decoration-presets/${decoration}.png?size=160&passthrough=true`} />}
            <span className="discordStatusDot" data-status={status} />
          </a>
          <div className="discordIdentity">
            <h3>{cleanName(user)}</h3>
            <p>@{user.username} · <span data-status={status}>{statusLabel[status]}</span></p>
            {custom && (custom.state || custom.emoji) && (
              <p className="discordCustom">
                {custom.emoji && !custom.emoji.id && <span aria-hidden="true">{custom.emoji.name} </span>}
                {custom.emoji?.id && <img src={`https://cdn.discordapp.com/emojis/${custom.emoji.id}.${custom.emoji.animated ? "gif" : "webp"}?size=32`}
                  alt={custom.emoji.name} width={16} height={16} />}
                {custom.state}
              </p>
            )}
          </div>
        </div>
        {activities.map(activity => <ActivityRow key={activity.id} activity={activity} now={now} />)}
      </div>
    </section>
  );
}
