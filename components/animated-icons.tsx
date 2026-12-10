"use client";

import { useId, type SVGProps } from "react";

/**
 * Filled icons whose parts move on hover (lid opens, arrow passes through,
 * sheet slides) instead of the whole icon popping. Hovering or focusing any
 * ancestor with `data-ai-trigger` plays them; the motion lives in globals.css.
 */
type Props = SVGProps<SVGSVGElement> & { size?: number };

function Frame({ size = 20, className = "", children, ...props }: Props) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"
      className={`ai ${className}`} {...props}>
      {children}
    </svg>
  );
}

/** Box with a lid and bow; the lid lifts and tips open. */
export function GiftIcon(props: Props) {
  return (
    <Frame className="aiGift" {...props}>
      <path d="M4 12.75h7v8.75H6.5A2.5 2.5 0 0 1 4 19v-6.25ZM13 12.75h7V19a2.5 2.5 0 0 1-2.5 2.5H13v-8.75Z" />
      <g className="aiGiftLid">
        <path d="M4.6 7.25H11v4.5H4.6A1.6 1.6 0 0 1 3 10.15v-1.3a1.6 1.6 0 0 1 1.6-1.6ZM13 7.25h6.4a1.6 1.6 0 0 1 1.6 1.6v1.3a1.6 1.6 0 0 1-1.6 1.6H13v-4.5Z" />
        <path d="M11.2 6.4C9.9 4.2 7.7 2.7 6.6 3.7c-1.2 1.1.4 3 4.6 3.2l-.03-.5Z" />
        <path d="M12.8 6.4c1.3-2.2 3.5-3.7 4.6-2.7 1.2 1.1-.4 3-4.6 3.2l.03-.5Z" />
      </g>
    </Frame>
  );
}

/** Arrow that slides out to the left and comes back in from the right. */
export function BackArrowIcon(props: Props) {
  const clip = useId();
  return (
    <Frame className="aiBack" {...props}>
      <clipPath id={clip}><rect width="24" height="24" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <path className="aiBackArrow" d="M20 11.25a.75.75 0 0 1 0 1.5h-9.25V18a.75.75 0 0 1-1.28.53l-6-6a.75.75 0 0 1 0-1.06l6-6A.75.75 0 0 1 10.75 6v5.25H20Z" />
      </g>
    </Frame>
  );
}

/** Filled circle with an arrow cut out; the arrow leaves top-right and returns bottom-left. */
export function GoArrowIcon(props: Props) {
  const mask = useId();
  return (
    <Frame className="aiGo" {...props}>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <circle cx="12" cy="12" r="11.75" fill="#fff" />
        <g className="aiGoArrow" fill="none" stroke="#000" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8.25 15.75 15.5 8.5M10 8.5h5.5V14" />
        </g>
      </mask>
      <circle cx="12" cy="12" r="11.75" mask={`url(#${mask})`} />
    </Frame>
  );
}

/** Two sheets; the front one slides off the back one. */
export function CopyIcon(props: Props) {
  const mask = useId();
  return (
    <Frame className="aiCopy" {...props}>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        <rect className="aiCopyFront" x="6.75" y="5.75" width="15.5" height="17.5" rx="4.25" fill="#000" />
      </mask>
      <rect x="2.5" y="1.5" width="13" height="15" rx="3.25" mask={`url(#${mask})`} />
      <rect className="aiCopyFront" x="8.5" y="7.5" width="12" height="14" rx="3" />
    </Frame>
  );
}

/** Copied: the front sheet with a tick drawn into it. */
export function CopiedIcon(props: Props) {
  const mask = useId();
  return (
    <Frame className="aiCopied" {...props}>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect x="3" y="3" width="18" height="18" rx="4.5" fill="#fff" />
        <path className="aiCopiedTick" d="M8 12.3 10.8 15 16 9.3" pathLength={1} fill="none" stroke="#000"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </mask>
      <rect x="3" y="3" width="18" height="18" rx="4.5" mask={`url(#${mask})`} />
    </Frame>
  );
}

/** Four tiles; the top-right one rounds into a circle. */
export function GridIcon(props: Props) {
  return (
    <Frame className="aiGrid" {...props}>
      <rect x="2" y="2" width="8.75" height="8.75" rx="2.75" />
      <rect className="aiGridMorph" x="13.25" y="2" width="8.75" height="8.75" rx="2.75" />
      <rect x="2" y="13.25" width="8.75" height="8.75" rx="2.75" />
      <rect x="13.25" y="13.25" width="8.75" height="8.75" rx="2.75" />
    </Frame>
  );
}

/** Two rows that slide past each other. */
export function ListIcon(props: Props) {
  const clip = useId();
  return (
    <Frame className="aiList" {...props}>
      <clipPath id={clip}><rect x="2" width="20" height="24" rx="2.5" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect className="aiListTop" x="2" y="2.5" width="20" height="8" rx="2.5" />
        <rect className="aiListBottom" x="2" y="13.5" width="20" height="8" rx="2.5" />
      </g>
    </Frame>
  );
}

/** A brand mark that sits faint and fills in with colour as an ink sweep. */
function InkMark({ d, sweep, size = 18, ...props }: Props & { d: string; sweep: "right" | "up" }) {
  const mask = useId();
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"
      className={`ai aiInk aiInk-${sweep}`} {...props}>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect className="aiInkSweep" width="24" height="24" fill="#fff" />
      </mask>
      <path className="aiInkBase" d={d} />
      <path d={d} mask={`url(#${mask})`} />
    </svg>
  );
}

const xPath = "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z";
const githubPath = "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

export const XInkIcon = (props: Props) => <InkMark d={xPath} sweep="right" {...props} />;
export const GithubInkIcon = (props: Props) => <InkMark d={githubPath} sweep="up" {...props} />;
