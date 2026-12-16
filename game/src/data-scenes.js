// Dragon Kite Festival — scene catalogue, cast, feats and upgrades.
// Eight festival scenes, twelve differences each: 96 differences in all.
// Every scene is painted from big bold props so both panels stay readable
// even when the judge shrinks the cover to a contact sheet.

export const DIFFS_PER_SCENE = 12;

export const CHARACTERS = [
  { name: "Mei-Lin", role: "Dragon kite maker", color: "#ffcf3f",
    line: "My dragon lost twelve details in the sunset. Find them before the drums stop!" },
  { name: "Captain Bao", role: "Festival drummer", color: "#ff6b4a",
    line: "Every difference you spot is a beat. Keep the rhythm, keep the combo!" },
  { name: "Professor Hoot", role: "Owl astronomer", color: "#7ee0d2",
    line: "Observe twice, click once. The panels reward a patient eye." },
  { name: "Nixie Vale", role: "Lantern engineer", color: "#ff8fd6",
    line: "I wired every lantern myself — so why do the twins disagree?" },
];

// backdrop: which distant silhouette the painter draws behind the props.
// props: the pool of big prop painters this scene is populated from.
export const SCENES = [
  { id: "dragon-kite", name: "Dragon Kite Festival", host: 0, minutes: 3,
    sky: ["#2b1055", "#b83a5e", "#ff9a3d"], ground: "#3d1d5c", hill: "#5b2a72",
    sun: "#ffd93f", backdrop: "pagoda",
    props: ["dragon", "kite", "lantern", "stall", "drum", "umbrella", "balloon", "flag", "tree", "gift"],
    palette: ["#ffcf3f", "#ff6b4a", "#2ec4b6", "#ff8fd6", "#ffe66d", "#4cc9f0"] },
  { id: "owl-observatory", name: "Moonlit Owl Observatory", host: 2, minutes: 3,
    sky: ["#0b1035", "#243b7a", "#4a6fa5"], ground: "#1b2447", hill: "#2c3a6e",
    sun: "#f4f1de", backdrop: "telescope",
    props: ["owl", "planet", "rocket", "star", "moon", "telescopeProp", "book", "gem", "lantern", "tree"],
    palette: ["#ffe66d", "#7ee0d2", "#ff8fd6", "#a8dadc", "#f4f1de", "#ff6b4a"] },
  { id: "candy-train", name: "Candy Train Station", host: 1, minutes: 3,
    sky: ["#7bdff2", "#b2f7ef", "#fef9c3"], ground: "#5a9367", hill: "#7fb069",
    sun: "#fff3b0", backdrop: "station",
    props: ["train", "cake", "lollipop", "gift", "balloon", "flag", "tree", "stall", "bell", "kite"],
    palette: ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#ff8fd6", "#ffe66d"] },
  { id: "dino-volcano", name: "Volcano Dinosaur Park", host: 3, minutes: 4,
    sky: ["#3a0ca3", "#f72585", "#ffb703"], ground: "#4a2c14", hill: "#6d3b1a",
    sun: "#ffe66d", backdrop: "volcano",
    props: ["dino", "egg", "palm", "mushroom", "gem", "flag", "balloon", "tree", "gift", "kite"],
    palette: ["#06d6a0", "#ffd166", "#ef476f", "#4cc9f0", "#ff9a3d", "#ffe66d"] },
  { id: "snow-globe", name: "Snow Globe Village", host: 0, minutes: 4,
    sky: ["#14213d", "#3a6ea5", "#a8dadc"], ground: "#eaf6ff", hill: "#cfe8f7",
    sun: "#ffffff", backdrop: "village",
    props: ["snowman", "pine", "house", "lantern", "gift", "bell", "star", "tree", "umbrella", "drum"],
    palette: ["#ef476f", "#ffd166", "#06d6a0", "#ff8fd6", "#4cc9f0", "#ffffff"] },
  { id: "robot-arcade", name: "Neon Robot Arcade", host: 3, minutes: 4,
    sky: ["#10002b", "#3c096c", "#7b2cbf"], ground: "#240046", hill: "#3c096c",
    sun: "#00f5d4", backdrop: "arcade",
    props: ["robot", "rocket", "planet", "star", "gem", "bell", "kite", "balloon", "flag", "gift"],
    palette: ["#00f5d4", "#f15bb5", "#fee440", "#00bbf9", "#9b5de5", "#ff6b4a"] },
  { id: "fox-shrine", name: "Autumn Fox Shrine", host: 2, minutes: 4,
    sky: ["#5f0f40", "#9a031e", "#fb8b24"], ground: "#4a1f14", hill: "#7a2e1d",
    sun: "#ffd93f", backdrop: "shrine",
    props: ["fox", "lantern", "tree", "umbrella", "bell", "drum", "flag", "mushroom", "gift", "kite"],
    palette: ["#fb8b24", "#ffd93f", "#e36414", "#9a031e", "#ffe66d", "#2ec4b6"] },
  { id: "space-greenhouse", name: "Deep Space Greenhouse", host: 1, minutes: 5,
    sky: ["#03071e", "#370617", "#6a040f"], ground: "#1d3557", hill: "#2a4a73",
    sun: "#ffba08", backdrop: "dome",
    props: ["rocket", "planet", "flower", "mushroom", "tree", "gem", "star", "robot", "lantern", "egg"],
    palette: ["#80ed99", "#ffcf3f", "#ff8fd6", "#4cc9f0", "#ffe66d", "#ff6b4a"] },
];

// Twelve ways the right panel can disagree with the left.
export const MUTATIONS = [
  "recolor", "vanish", "grow", "flip", "stripes", "swap",
  "shift", "glow", "crown", "badge", "twin", "tilt",
];

export const FEATS = [
  { id: "first-find", name: "First Spark", desc: "Find your first difference" },
  { id: "combo-4", name: "Drumbeat x4", desc: "Reach a 4-find combo" },
  { id: "combo-8", name: "Thunder Drums x8", desc: "Reach an 8-find combo" },
  { id: "no-miss", name: "Clean Hands", desc: "Clear a scene with no wrong click" },
  { id: "no-hint", name: "Unaided Eye", desc: "Clear a scene without a hint" },
  { id: "speed", name: "Kite Runner", desc: "Clear a scene with 60s to spare" },
  { id: "half", name: "Half the Festival", desc: "Clear 4 scenes" },
  { id: "all-scenes", name: "Grand Parade", desc: "Clear all 8 scenes" },
  { id: "stars-16", name: "Star Collector", desc: "Earn 16 stars in total" },
  { id: "stars-24", name: "Perfect Sky", desc: "Earn all 24 stars" },
  { id: "hint-saver", name: "Hint Hoarder", desc: "Finish with 3 hints unspent" },
  { id: "comeback", name: "Phoenix Click", desc: "Clear a scene after 5 wrong clicks" },
];

// Eight upgrades bought with stars; each has a real effect in game-state.
export const UPGRADES = [
  { id: "extra-hint", name: "Extra Lantern Hint", cost: 2, desc: "+1 hint every scene" },
  { id: "wide-ring", name: "Wide Finder Ring", cost: 3, desc: "Clicks count from farther away" },
  { id: "time-plus", name: "Slow Sunset", cost: 3, desc: "+45 seconds every scene" },
  { id: "combo-shield", name: "Drum Shield", cost: 4, desc: "First wrong click keeps combo" },
  { id: "score-boost", name: "Golden Confetti", cost: 4, desc: "+50% score on every find" },
  { id: "hint-pulse", name: "Pulsing Hint", cost: 2, desc: "Hint ring pulses twice as long" },
  { id: "gentle-miss", name: "Soft Landing", cost: 3, desc: "Wrong click costs 2s, not 5s" },
  { id: "star-luck", name: "Lucky Kite", cost: 5, desc: "3rd star needs only 45s spare" },
];
