export const bus = new EventTarget();
export const emit = (type, detail) =>
  bus.dispatchEvent(new CustomEvent(type, { detail }));
export const on = (type, cb) => bus.addEventListener(type, (e) => cb(e.detail));
const key = "amanverse.explorer.v1";
export const fresh = () => ({
  achievements: {},
  amiFinale: false,
  logs: {},
  preference: {
    friend: false,
    voice: true,
    bubbles: true,
    color: "#56f0ff",
    frequency: "Normal",
  },
  pocket: [],
  games: {},
  taps: 0,
  bonds: 0,
  seen: [],
});
export const profile = fresh();
try {
  Object.assign(profile, JSON.parse(localStorage.getItem(key) || "{}"));
} catch {}
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(profile));
  } catch {}
}
export const seen = new Set(profile.seen);
export function remember(s) {
  seen.add(s);
  profile.seen = [...seen];
  save();
}
export const medals = [
  ["New Best Friend", "Uncommon", "Invite A.M.I. to join you.", "ami"],
  ["Best Friends", "Rare", "Share ten moments with A.M.I.", "bond"],
  ["The Strategist", "Uncommon", "Finish a game of chess.", "chess"],
  ["Checkmate", "Rare", "Defeat the computer in chess.", "mate"],
  ["Nature's Gift", "Common", "Pick five varieties of fruit.", "fruit", 5],
  [
    "A Kind Heart",
    "Rare",
    "Even in a world built with technology, kindness matters.",
    "animal",
    5,
  ],
  [
    "Know the Creator",
    "Rare",
    "Read all eight chapters of the Book of Aman.",
    "book",
    8,
  ],
  ["The Wanderer", "Uncommon", "Ride the entire city loop.", "rail"],
  ["The Dream Walker", "Rare", "Enter through the sleeping sequence.", "dream"],
  ["The Explorer", "Epic", "Enter all seven project worlds.", "worlds", 7],
  ["The Speedster", "Rare", "Earn 1,000 points in AMANVERSE Dash.", "dash"],
  ["Memory Master", "Rare", "Complete the largest memory board.", "memory"],
  [
    "The Curious Mind",
    "Epic",
    "Try fifteen different environmental interactions.",
    "curious",
    15,
  ],
  ["Golden Hour", "Uncommon", "Watch the sunset from a viewpoint.", "sun"],
  [
    "The Knowledge Seeker",
    "Epic",
    "Visit all seven technology districts.",
    "district",
    7,
  ],
  [
    "The Time Traveller",
    "Rare",
    "Read the four career stations in the gallery.",
    "timeline",
    4,
  ],
  [
    "Beyond the Horizon",
    "Legendary",
    "You've discovered that this world was only the beginning.",
    "beyond_the_horizon",
  ],
  [
    "The Infinite Star",
    "Legendary",
    "Find the brightest secret in deep space.",
    "infinite",
  ],
  [
    "Two Explorers, One Universe",
    "Legendary",
    "Explore all seven projects with A.M.I.",
    "together",
    7,
  ],
  [
    "Master of AMANVERSE",
    "Mythic",
    "You didn't just visit this world. You became part of it.",
    "master",
  ],
].map(([title, rarity, description, id, count], i) => ({
  title,
  rarity,
  description,
  id,
  count,
  i,
  category:
    i === 16
      ? "Secret Discovery"
      : i === 19
        ? "Mastery"
        : ["Companion", "Games", "Exploration"][
            [0, 1, 18].includes(i) ? 0 : [2, 3, 10, 11].includes(i) ? 1 : 2
          ],
}));
export function earned(id) {
  return !!profile.achievements[id];
}
export function unlock(id) {
  if (earned(id)) return false;
  const medal = medals.find((m) => m.id === id);
  if (!medal) return false;
  profile.achievements[id] = new Date().toISOString();
  save();
  emit("unlock", medal);
  if (id !== "master" && medals.slice(0, 19).every((m) => earned(m.id))) {
    profile.preference.gold = true;
    profile.preference.constellation = true;
    unlock("master");
  }
  return true;
}
export function discover(id, value) {
  const list = (profile.logs[id] ??= []);
  if (!list.includes(value)) {
    list.push(value);
    save();
  }
  const m = medals.find((o) => o.id === id);
  if (m?.count && list.length >= m.count) unlock(id);
}
export function bond() {
  if (++profile.bonds >= 10) unlock("bond");
  save();
}
export function resetProgress() {
  try {
    sessionStorage.removeItem("amanverse.page");
  } catch {}
  Object.assign(profile, fresh());
  seen.clear();
  save();
  emit("reset");
}
export const rewardColors = {
  Common: "#d28359",
  Uncommon: "#70eba7",
  Rare: "#61c0ff",
  Epic: "#bd8bff",
  Legendary: "#ffce75",
  Mythic: "#9ffbfc",
};
export function seal(m) {
  const c = rewardColors[m.rarity];
  if (m.id === "beyond_the_horizon" && earned(m.id))
    return `<svg viewBox="0 0 100 100" width="72" role="img" aria-label="A star rising over a little blue planet">
  <defs>
    <linearGradient id="brass" x2="0.4" y2="1"><stop stop-color="#ffefaf"/><stop offset="0.38" stop-color="#b07426"/><stop offset=".56" stop-color="#fff2c7"/><stop offset="1" stop-color="#e6a548"/></linearGradient>
    <radialGradient id="lagoon" cx="38%" cy="14%" r="82%"><stop stop-color="#739bd9"/><stop offset=".52" stop-color="#154780"/><stop offset="1" stop-color="#07152e"/></radialGradient>
  </defs>
  <circle cx="50" cy="50" r="46" fill="#0f2042" stroke="url(#brass)" stroke-width="5"/>
  <circle cx="50" cy="50" r="40" fill="none" stroke="#ecc886"/>
  <circle cx="50" cy="60" r="23" fill="url(#lagoon)" stroke="url(#brass)" stroke-width="2"/>
  <path d="M26 55C1 88 99 45 79 47L72 47" fill="none" stroke="url(#brass)" stroke-width="2.5"/>
  <path d="M31 50L50 21 69 50M39 38H61" stroke="#ffd89d" fill="none"/>
  <g fill="#fff1ad"><path d="M50 9Q51 20 61 21Q51 22 50 34Q49 22 39 21Q49 20 50 9"/><circle cx="31" cy="50" r="2.2"/><circle cx="69" cy="50" r="2.2"/><circle cx="39" cy="38" r="2"/><circle cx="61" cy="38" r="2"/></g></svg>`;
  return `<svg viewBox="0 0 100 100" width="62" aria-hidden="true"><circle cx="50" cy="50" r="46" stroke="${c}" stroke-width="3" fill="#102039"/><circle cx="50" cy="50" r="40" fill="none" stroke="${c}"/><g fill="none" stroke="${c}" stroke-width="2"><ellipse cx="50" cy="55" rx="42" ry="13" transform="rotate(-24 50 55)"/><path d="M24 65Q50 29 76 65M36 57L50 20 65 57M41 43H59"/></g><text x="50" y="38" font-size="24" text-anchor="middle" fill="${c}">✦</text><text x="50" y="74" fill="${c}" font-size="20" text-anchor="middle">${["Ω", "♥", "♞", "♛", "♧", "♡", "¶", "◎", "☾", "◈", "ϟ", "◇", "?", "☀", "⌘", "⧖", "✧", "∞", "✦", "♕"][m.i]}</text></svg>`;
}
