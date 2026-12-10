export type Category = {
  id: string;
  label: string;
  blurb: string;
};

export type Station = {
  id: string;
  name: string;
  location: string;
  blurb: string;
  category: Category["id"];
  /** Direct stream URL. `.m3u8` is played via hls.js, everything else natively. */
  stream: string;
  /** Per-station accent hex. Themes the player, focus rings and visualizer. */
  accent: string;
  tags: string[];
  /**
   * Stream sends CORS headers, so it can be routed through the Web Audio API
   * for a real spectrum without silencing playback. Streams without this fall
   * back to the simulated equalizer (and never get a Web Audio source node).
   */
  cors?: boolean;
};

export const categories: Category[] = [
  {
    id: "ambient",
    label: "Ambient & Focus",
    blurb: "Atmospheric drift for deep work and late nights.",
  },
  {
    id: "downtempo",
    label: "Downtempo & Chill",
    blurb: "Slow grooves, deep house and after-hours warmth.",
  },
  {
    id: "bass",
    label: "Bass & Breaks",
    blurb: "Dub, dubstep, garage and broken low-end.",
  },
  {
    id: "synth",
    label: "Synthwave & Phonk",
    blurb: "Neon, retrowave, darksynth and dark trap.",
  },
  {
    id: "eclectic",
    label: "Eclectic & Discovery",
    blurb: "Tastemaker stations digging across every genre.",
  },
  {
    id: "funk",
    label: "Funk & Soul",
    blurb: "Funk, soul, rare grooves and old-school cuts.",
  },
  {
    id: "calcio",
    label: "Calcio & Viola",
    blurb: "Fiorentina talk, phone-ins and match commentary from Florence.",
  },
];

export const stations: Station[] = [
  // — Ambient & Focus —
  {
    id: "drone-zone",
    name: "Drone Zone",
    location: "SomaFM · San Francisco",
    blurb: "Atmospheric ambient space music. Serve best chilled.",
    category: "ambient",
    stream: "https://ice1.somafm.com/dronezone-256-mp3",
    accent: "#3a6ea5",
    cors: true,
    tags: ["ambient", "drone", "space"],
  },
  {
    id: "space-station",
    name: "Space Station Soma",
    location: "SomaFM · San Francisco",
    blurb: "Tune in, turn on, space out. Ambient mid-tempo electronica.",
    category: "ambient",
    stream: "https://ice1.somafm.com/spacestation-128-mp3",
    accent: "#4a7c8c",
    cors: true,
    tags: ["ambient", "electronica"],
  },
  {
    id: "9128",
    name: "9128.live",
    location: "A Strangely Isolated Place",
    blurb: "Ambient and drone, curated by ASIP.",
    category: "ambient",
    stream: "https://streams.radio.co/s0aa1e6f4a/listen",
    accent: "#5b6c8f",
    tags: ["ambient", "drone", "curated"],
  },

  // — Downtempo & Chill —
  {
    id: "groove-salad",
    name: "Groove Salad",
    location: "SomaFM · San Francisco",
    blurb: "A nicely chilled plate of ambient beats and grooves.",
    category: "downtempo",
    stream: "https://ice1.somafm.com/groovesalad-256-mp3",
    accent: "#5a8f5a",
    cors: true,
    tags: ["downtempo", "chill"],
  },
  {
    id: "beat-blender",
    name: "Beat Blender",
    location: "SomaFM · San Francisco",
    blurb: "A late-night blend of deep house and downtempo chill.",
    category: "downtempo",
    stream: "https://ice1.somafm.com/beatblender-128-mp3",
    accent: "#7a5fb0",
    cors: true,
    tags: ["deep house", "downtempo"],
  },
  {
    id: "the-trip",
    name: "The Trip",
    location: "SomaFM · San Francisco",
    blurb: "Progressive house and trance for the long drive.",
    category: "downtempo",
    stream: "https://ice1.somafm.com/thetrip-128-mp3",
    accent: "#8a6d3b",
    cors: true,
    tags: ["prog house", "trance"],
  },
  {
    id: "secret-agent",
    name: "Secret Agent",
    location: "SomaFM · San Francisco",
    blurb: "The soundtrack for your stylish, mysterious, dangerous life.",
    category: "downtempo",
    stream: "https://ice1.somafm.com/secretagent-128-mp3",
    accent: "#b0792e",
    cors: true,
    tags: ["lounge", "spy", "downtempo"],
  },

  // — Bass & Breaks —
  {
    id: "dub-step-beyond",
    name: "Dub Step Beyond",
    location: "SomaFM · San Francisco",
    blurb: "Dubstep, dub and deep bass. May damage speakers at volume.",
    category: "bass",
    stream: "https://ice1.somafm.com/dubstep-256-mp3",
    accent: "#2f8f6f",
    cors: true,
    tags: ["dubstep", "bass", "dub"],
  },
  {
    id: "cliqhop",
    name: "cliqhop idm",
    location: "SomaFM · San Francisco",
    blurb: "Blips'n'bleeps backed with beats. IDM and glitch.",
    category: "bass",
    stream: "https://ice1.somafm.com/cliqhop-256-mp3",
    accent: "#4d9ab5",
    cors: true,
    tags: ["idm", "glitch", "electronic"],
  },
  {
    id: "rinse-fm",
    name: "Rinse FM",
    location: "London",
    blurb: "East London pirate-turned-legend. Grime, garage, dubstep.",
    category: "bass",
    stream: "https://admin.stream.rinse.fm/proxy/rinse_uk/stream",
    accent: "#c8431f",
    tags: ["grime", "garage", "uk"],
  },

  // — Synthwave & Phonk —
  {
    id: "nightride",
    name: "Nightride FM",
    location: "Nightride · synthwave",
    blurb: "The flagship channel. Synthwave, retrowave, outrun.",
    category: "synth",
    stream: "https://stream.nightride.fm/nightride.mp3",
    accent: "#c0397a",
    cors: true,
    tags: ["synthwave", "retrowave"],
  },
  {
    id: "darksynth",
    name: "Darksynth",
    location: "Nightride · darksynth",
    blurb: "Aggressive, cinematic darksynth and cyberpunk.",
    category: "synth",
    stream: "https://stream.nightride.fm/darksynth.mp3",
    accent: "#7e2f9e",
    cors: true,
    tags: ["darksynth", "cyberpunk"],
  },
  {
    id: "chillsynth",
    name: "ChillSynth",
    location: "Nightride · chillsynth",
    blurb: "Dreamy, slow synthwave for night drives.",
    category: "synth",
    stream: "https://stream.nightride.fm/chillsynth.mp3",
    accent: "#4f86c6",
    cors: true,
    tags: ["chillsynth", "dreamy"],
  },
  {
    id: "datawave",
    name: "Datawave",
    location: "Nightride · datawave",
    blurb: "Vaporwave-tinged synth and mallsoft.",
    category: "synth",
    stream: "https://stream.nightride.fm/datawave.mp3",
    accent: "#2f8fb0",
    cors: true,
    tags: ["vaporwave", "synth"],
  },
  {
    id: "nightwave-plaza",
    name: "Nightwave Plaza",
    location: "Online · 24/7",
    blurb: "Vaporwave, future funk and city pop, around the clock.",
    category: "synth",
    stream: "https://radio.plaza.one/mp3",
    accent: "#b5489b",
    cors: true,
    tags: ["vaporwave", "future funk", "city pop"],
  },
  {
    id: "bad-radio",
    name: "Bad Radio",
    location: "New Zealand",
    blurb: "Phonk and dark trap from the bottom of the world.",
    category: "synth",
    stream: "https://s2.radio.co/s2b2b68744/listen",
    accent: "#b03a2e",
    tags: ["phonk", "dark trap"],
  },

  // — Eclectic & Discovery —
  {
    id: "nts-1",
    name: "NTS 1",
    location: "London",
    blurb: "The gold standard of underground radio. Channel one.",
    category: "eclectic",
    stream: "https://stream-relay-geo.ntslive.net/stream",
    accent: "#d44a28",
    cors: true,
    tags: ["eclectic", "underground"],
  },
  {
    id: "nts-2",
    name: "NTS 2",
    location: "London",
    blurb: "The second NTS channel. Deeper, weirder, looser.",
    category: "eclectic",
    stream: "https://stream-relay-geo.ntslive.net/stream2",
    accent: "#8a8276",
    cors: true,
    tags: ["eclectic", "underground"],
  },
  {
    id: "radio-meuh",
    name: "Radio Meuh",
    location: "French Alps",
    blurb: "Electronic, soul and funk from a farm in the mountains.",
    category: "eclectic",
    stream: "https://radiomeuh.ice.infomaniak.ch/radiomeuh-128.mp3",
    accent: "#c77d2e",
    cors: true,
    tags: ["electronic", "soul", "funk"],
  },
  {
    id: "le-mellotron",
    name: "Le Mellotron",
    location: "Paris",
    blurb: "Eclectic DJ sets — electro, jazz, hip-hop, soul.",
    category: "eclectic",
    stream: "https://www.lemellotron.com/stream",
    accent: "#4a8c6f",
    cors: true,
    tags: ["eclectic", "jazz", "soul"],
  },
  {
    id: "noods",
    name: "Noods Radio",
    location: "Bristol",
    blurb: "Rare and deep cuts for record collectors.",
    category: "eclectic",
    stream: "https://noods-radio.radiocult.fm/stream",
    accent: "#8f6db0",
    cors: true,
    tags: ["eclectic", "digging"],
  },
  {
    id: "suburbs-of-goa",
    name: "Suburbs of Goa",
    location: "SomaFM · San Francisco",
    blurb: "Desi-influenced Asian world beats and grooves.",
    category: "eclectic",
    stream: "https://ice1.somafm.com/suburbsofgoa-128-mp3",
    accent: "#c25b2e",
    cors: true,
    tags: ["world", "global", "beats"],
  },

  // — Funk & Soul —
  {
    id: "wefunk",
    name: "WEFUNK Radio",
    location: "Montréal",
    blurb: "A Montréal institution. Funk, soul and old-school hip-hop.",
    category: "funk",
    stream: "https://s-09.wefunkradio.com:8443/wefunk64.mp3",
    accent: "#cc7722",
    cors: true,
    tags: ["funk", "soul", "hip-hop"],
  },

  // — Calcio & Viola —
  {
    id: "radio-firenze-viola",
    name: "Radio Firenze Viola",
    location: "Firenze",
    blurb: "All Fiorentina, all day. Viola talk, phone-ins and live match radio.",
    category: "calcio",
    stream: "https://stream.tmwradio.com/rfviola.mp3",
    accent: "#6a2c91",
    cors: true,
    tags: ["fiorentina", "calcio", "talk"],
  },
];

export const stationById = (id: string): Station | undefined =>
  stations.find((s) => s.id === id);

export const stationsByCategory = (categoryId: string): Station[] =>
  stations.filter((s) => s.category === categoryId);
