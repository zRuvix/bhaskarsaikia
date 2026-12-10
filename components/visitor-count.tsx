"use client";

import { UserGroup } from "kubai-icons-react";
import { useEffect, useState } from "react";
import { siteConfig } from "../config";

export function VisitorCount() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let id: string | null = null;
    try {
      const key = "portfolio-visitor-id";
      // Keep IDs saved under the project's old name so returning visitors aren't recounted.
      id = localStorage.getItem(key) ?? localStorage.getItem("arex-visitor-id");
      if (id) localStorage.setItem(key, id);
      else {
        const newId = crypto.randomUUID();
        localStorage.setItem(key, newId);
        id = newId;
      }
    } catch {
      // Read the total without counting refreshes when storage is unavailable.
    }
    void fetch("/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
      signal: controller.signal,
    }).then(async response => {
      if (response.ok) setCount((await response.json()).count);
    }).catch(() => {});
    return () => controller.abort();
  }, []);

  if (count === null) return null;
  return <span className="visitorCount" data-reveal="rise" title="Unique browsers">
    <UserGroup {...siteConfig.icons} size={16} trigger="none" aria-hidden="true" />
    {count.toLocaleString("en")}<span className="visitorLabel"> visitors</span>
  </span>;
}
