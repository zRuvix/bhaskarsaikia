"use client";

import { Headphones, Pause } from "kubai-icons-react";
import { ArrowUpRightIcon } from "./animated-icons";
import { useEffect, useState } from "react";
import { siteConfig } from "../config";

type Track = {
  title: string;
  artist: string;
  playing: boolean;
  artwork: string | null;
  spotifyUrl: string | null;
  duration: number;
  position: number;
  receivedAt: number;
  inRoom: boolean;
};

function timeLabel(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function ListeningPhoto({ artwork, avatar, title }: { artwork?: string | null; avatar: string | null; title?: string }) {
  const [failed, setFailed] = useState<string[]>([]);
  const photo = [artwork, avatar].find(url => url && !failed.includes(url));
  return (
    <a className="trackCoverLink" href={siteConfig.listening.url} target="_blank" rel="noreferrer" aria-label="Open listen.lat">
      <img className={photo ? "trackCover" : "trackCover fallback"} width={84} height={84}
        src={photo || "/logos/listen.svg"} referrerPolicy="no-referrer"
        alt={photo && photo === artwork ? `Cover art for ${title}` : ""}
        onError={photo ? () => setFailed(previous => [...previous, photo]) : undefined} />
    </a>
  );
}

function TrackCard({ track, avatar }: { track: Track; avatar: string | null }) {
  const [now, setNow] = useState(track.receivedAt);

  useEffect(() => {
    if (!track.playing || !track.duration) return;
    const tick = () => setNow(performance.now());
    tick();
    const timer = window.setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [track]);

  const elapsed = track.playing ? Math.max(0, now - track.receivedAt) : 0;
  const position = Math.min(track.duration, track.position + elapsed);
  return (
    <div className="listeningCard" data-reveal="rise">
      <ListeningPhoto key={track.artwork} artwork={track.artwork} avatar={avatar} title={track.title} />
      <div className="trackDetails" key={`${track.title}|${track.artist}`}>
        <div className="trackStatus">
          {track.playing ? (
            <span className="playbackMeter" aria-hidden="true"><i /><i /><i /></span>
          ) : <Pause {...siteConfig.icons} size={16} trigger="none" />}
          <span>{track.playing ? "Playing" : "Paused"} on listen.lat{track.inRoom && " · In a room"}</span>
        </div>
        <h3>{track.spotifyUrl ? <a href={track.spotifyUrl} target="_blank" rel="noreferrer" data-ai-trigger="">
          {track.title}<ArrowUpRightIcon size={13} />
        </a> : track.title}</h3>
        <p className="trackArtist">{track.artist}</p>
        {track.duration > 0 && <div className="trackTimeline">
          <div className="trackBar" role="progressbar" aria-label="Track position"
            aria-valuemin={0} aria-valuemax={track.duration} aria-valuenow={Math.round(position)}
            aria-valuetext={`${timeLabel(position)} of ${timeLabel(track.duration)}`}>
            <span style={{ transform: `scaleX(${track.duration ? position / track.duration : 0})` }} />
          </div>
          <div className="trackTimes"><span>{timeLabel(position)}</span><span>{timeLabel(track.duration)}</span></div>
        </div>}
      </div>
    </div>
  );
}

export function ListeningStatus() {
  const [track, setTrack] = useState<Track | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const { username, websocketOrigin } = siteConfig.listening;
    let stopped = false;
    let socket: WebSocket;
    let retry: number;
    let delay = 3000;

    function connect() {
      socket = new WebSocket(`${websocketOrigin}/api/public/users/${encodeURIComponent(username)}/ws`);
      socket.onmessage = event => {
        if (stopped) return;
        let message;
        try { message = JSON.parse(event.data); } catch { return; }
        if (message?.type === "unavailable") {
          stopped = true;
          setAvailable(false);
          socket.close();
          return;
        }
        if (message?.type !== "now_playing") return;
        const status = message.status;
        if (status === null) {
          setAvailable(false);
          setTrack(null);
          setAvatar(null);
          return;
        }
        if (!["online", "listening", "paused"].includes(status?.state)) return;
        const next = status.listening;
        if (status.state === "online" ? next !== null :
          typeof next?.title !== "string" || typeof next.artist !== "string") return;
        const playing = status.state === "listening";
        const elapsed = playing && Number.isFinite(message.server_time_ms)
          ? Math.max(0, Date.now() - message.server_time_ms) : 0;
        // Anchor the server's playback snapshot to a monotonic local clock.
        setTrack(next && {
          title: next.title,
          artist: next.artist,
          playing,
          artwork: typeof next.artwork_url === "string" && next.artwork_url.startsWith("https://") ? next.artwork_url : null,
          spotifyUrl: typeof next.spotify_url === "string" && next.spotify_url.startsWith("https://open.spotify.com/track/") ? next.spotify_url : null,
          duration: Number.isFinite(next.duration_ms) ? Math.max(0, next.duration_ms) : 0,
          position: Number.isFinite(next.position_ms) ? Math.max(0, next.position_ms + elapsed) : 0,
          receivedAt: performance.now(),
          inRoom: next.in_room === true,
        });
        const avatar = message.user?.avatar_url;
        setAvatar(typeof avatar === "string" && avatar.startsWith("https://") ? avatar : null);
        setAvailable(true);
        delay = 3000;
      };
      socket.onclose = () => {
        if (stopped) return;
        setAvailable(false);
        retry = window.setTimeout(connect, delay);
        delay = Math.min(delay * 2, 30000);
      };
    }

    connect();
    return () => {
      stopped = true;
      clearTimeout(retry);
      socket.close();
    };
  }, []);

  if (!available) return null;
  return (
    <section aria-labelledby="listening">
      <h2 id="listening" data-reveal="ink">{siteConfig.listening.heading}</h2>
      {track ? <TrackCard track={track} avatar={avatar} /> : (
        <div className="listeningCard" data-reveal="rise">
          <ListeningPhoto avatar={avatar} />
          <p className="trackStatus"><Headphones {...siteConfig.icons} size={16} trigger="none" />Online on listen.lat</p>
        </div>
      )}
    </section>
  );
}
