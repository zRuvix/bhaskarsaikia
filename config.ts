const listenUrl = "https://listen.lat";

export const siteConfig = {
  myInfo: {
    name: "Bhaskar",
    role: "Thinker & Executer",
    bio: "I build interfaces and explore the space between typography, code, and motion.",
    avatar: "/bhaskar-avatar.webp",
  },

  socials: {
    x: "bhaskarsaikia69",
    // GitHub uses github.username below.
  },

  discord: {
    // Lanyard-compatible presence API (decord.gg).
    userId: "1452582810421559306",
    api: "https://api.decord.gg/v1/users",
    heading: "discord.",
    pollMs: 30000,
  },

  listening: {
    url: listenUrl,
    heading: "listening.",
    username: "zbhaskar",
    websocketOrigin: "wss://api.listen.lat",
  },

  github: {
    username: "zRuvix",
    heading: "github activity.",
    commitsHeading: "latest commits.",
    commitCount: 5,
    // Needs GITHUB_TOKEN. Private commits show their message and repo name, unlinked.
    showPrivateCommits: true,
  },

  quotes: {
    endpoint: "https://dummyjson.com/quotes/random/10",
    maxLength: 45,
    fallback: { quote: "Well done is better than well said.", author: "Benjamin Franklin" },
  },

  projects: [
    {
      id: "imaginry",
      preview: "/previews/imaginry.webp",
      logo: "/logos/imaginry.svg",
      title: "Imaginry",
      url: "https://imaginry.tech",
      medium: "Graphics tool",
      description: "Layer shaders to make abstract backgrounds, then export a still image, a video loop, or an embed.",
    },
    {
      id: "what-did-you-make",
      preview: "/previews/what-did-you-make.webp",
      logo: "/logos/what-did-you-make.svg",
      title: "What Did You Make?",
      url: "https://whatdidyoumake.com",
      medium: "Product discovery",
      description: "A public board where makers share their products and visitors vote for their favorites.",
    },
    {
      id: "listen",
      preview: "/previews/listen.webp",
      logo: "/logos/listen.svg",
      title: "listen.lat",
      url: listenUrl,
      medium: "Music",
      description: "Search for music and play it for free, or open a room to listen with friends.",
    },
    {
      id: "motions",
      preview: "/previews/motions.webp",
      logo: "/logos/motions.svg",
      title: "Motions.top",
      url: "https://motions.top",
      medium: "Design library",
      description: "Browse design styles for inspiration or bring one into your AI coding agent through MCP.",
    },
    {
      id: "genkai",
      preview: "/previews/genkai.webp",
      logo: "/logos/genkai.webp",
      title: "Genkai",
      url: "https://github.com/zRuvix/genkai",
      medium: "Developer tool",
      description: "Track token usage, estimated API costs, and subscription limits for AI coding agents in your terminal or on your desktop.",
    },
    {
      id: "arcbar",
      preview: "/previews/arcbar.webp",
      logo: "/logos/arcbar.webp",
      title: "ArcBar",
      url: "https://github.com/zRuvix/ArcBar",
      medium: "Desktop app",
      description: "A glass dock for Windows that keeps your apps, system controls, and widgets within reach.",
    },
    {
      id: "kommit",
      preview: "/previews/kommit.webp",
      logo: "/logos/kommit.webp",
      title: "Kommit",
      url: "https://github.com/zRuvix/Kommit",
      medium: "Developer tool",
      description: "Turns the changes from a coding session into grouped Git commits, with a desktop app and CLI.",
    },
  ],

  projectSection: {
    heading: "projects.",
    defaultView: "list" satisfies "list" | "grid",
    // Projects shown before "Show all"; the rest appear on request.
    initialCount: 4,
  },

  stuffs: {
    heading: "stuffs.",
    intro: "Things I made that you can grab for free, plus the odd deal when there is one.",
    // kind: "free" for things that cost nothing, "offer" for discounts or limited deals.
    // image/logo point at files in public/.
    items: [
      {
        id: "imaginry",
        title: "Imaginry",
        url: "https://imaginry.tech",
        kind: "offer",
        category: "Graphics tool",
        image: "/previews/imaginry.webp",
        logo: "/logos/imaginry.svg",
        description: "Layer shaders into abstract backgrounds and export a still, a video loop or an embed.",
      },
      {
        id: "listen",
        title: "listen.lat",
        url: listenUrl,
        kind: "free",
        category: "Music",
        image: "/previews/listen.webp",
        logo: "/logos/listen.svg",
        description: "Search any song and play it free, or open a room and listen with friends.",
      },
      {
        id: "motions",
        title: "Motions.top",
        url: "https://motions.top",
        kind: "free",
        category: "Design library",
        image: "/previews/motions.webp",
        logo: "/logos/motions.svg",
        description: "Design styles to browse for inspiration or plug into your AI coding agent over MCP.",
      },
      {
        id: "genkai",
        title: "Genkai",
        url: "https://github.com/zRuvix/genkai",
        kind: "free",
        category: "Open source",
        image: "/previews/genkai.webp",
        logo: "/logos/genkai.webp",
        description: "Token usage, API cost estimates and plan limits for AI coding agents.",
      },
      {
        id: "arcbar",
        title: "ArcBar",
        url: "https://github.com/zRuvix/ArcBar",
        kind: "free",
        category: "Open source",
        image: "/previews/arcbar.webp",
        logo: "/logos/arcbar.webp",
        description: "A glass dock for Windows with your apps, system controls and widgets.",
      },
      {
        id: "kommit",
        title: "Kommit",
        url: "https://github.com/zRuvix/Kommit",
        kind: "free",
        category: "Open source",
        image: "/previews/kommit.webp",
        logo: "/logos/kommit.webp",
        description: "Turns a coding session's changes into grouped Git commits.",
      },
    ],
  },

  site: {
    language: "en",
    titleSuffix: "Design & development",
    awayTitle: "Come back 👋",
    description: "Explore Bhaskar’s design and development portfolio, featuring Imaginry, What Did You Make?, listen.lat, Motions.top, Genkai, ArcBar, and Kommit.",
  },

  sound: {
    clickVolume: 0.075,
    greetingVolume: 0.055,
  },

  doodles: {
    // Shown under the visitor count whenever images are in public/doodles.
    // Use the exact wording and link the artist asked for.
    credit: { text: "", url: "" },
  },

  theme: {
    // "system" follows the visitor's OS setting. The toggle cycles system → light → dark.
    initial: "dark" satisfies "system" | "dark" | "light",
    storageKey: "portfolio-theme",
    // Visual style picked from the top-right dropdown.
    initialStyle: "default" satisfies "default" | "cosmic" | "snow",
    styleStorageKey: "portfolio-style",
  },

  icons: {
    size: 20,
    variant: "soft",
    color: "currentColor",
  },

  intro: {
    greetings: [
      { lang: "en", text: "Hello" },
      { lang: "fr", text: "Bonjour" },
      { lang: "hi", text: "नमस्कार" },
      { lang: "it", text: "Ciao" },
      { lang: "pt", text: "Olá" },
      { lang: "ja", text: "こんにちは" },
      { lang: "sv", text: "Hallå" },
      { lang: "de", text: "Guten Tag" },
    ],
    greetingMs: 180,
    greetingGapMs: 135,
    // On a slow connection words slow down toward this, paced by download progress.
    greetingMaxMs: 900,
    identityHoldMs: 600,
    flightMs: 720,
    // The pixel curtain starts dissolving this long before the portrait lands.
    curtainOverlapMs: 160,
    preloadTimeoutMs: 10000,
  },
} as const;
