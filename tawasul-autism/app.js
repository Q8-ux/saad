"use strict";

const STORAGE_MESSAGES = "tawasul.messages.v1";
const STORAGE_SETTINGS = "tawasul.settings.v1";
const CHANNEL_NAME = "tawasul.live.v1";

const icons = {
  message: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 11h40a6 6 0 0 1 6 6v25a6 6 0 0 1-6 6H31L18 57v-9h-6a6 6 0 0 1-6-6V17a6 6 0 0 1 6-6Z" fill="#d9f3ef" stroke="#176b87" stroke-width="4"/><path d="M20 25h24M20 34h17" stroke="#176b87" stroke-width="4" stroke-linecap="round"/><path d="m44 15 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#f4bf4f"/></svg>`,
  water: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M17 11h30l-4 44H21Z" fill="#e8f8ff" stroke="#176b87" stroke-width="4" stroke-linejoin="round"/><path d="M21 32c7-4 14 4 22 0l-2 19H23Z" fill="#55bce2"/><path d="M25 16h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
  food: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="21" fill="#fff" stroke="#198f80" stroke-width="4"/><circle cx="32" cy="34" r="12" fill="#ffe5a6"/><path d="M15 9v15M10 9v9c0 4 10 4 10 0V9M49 9v43" stroke="#176b87" stroke-width="4" stroke-linecap="round"/><path d="M44 9c9 2 9 14 5 19" fill="none" stroke="#176b87" stroke-width="4" stroke-linecap="round"/></svg>`,
  toilet: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M19 9h22v20H19Z" fill="#e9f7fb" stroke="#176b87" stroke-width="4"/><path d="M15 28h34c0 11-5 17-14 18v9H23v-9c-5-2-8-8-8-18Z" fill="#fff" stroke="#176b87" stroke-width="4" stroke-linejoin="round"/><circle cx="35" cy="17" r="2" fill="#176b87"/></svg>`,
  sleep: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 38h48v15H8Z" fill="#d9f3ef" stroke="#176b87" stroke-width="4"/><path d="M11 27h13a8 8 0 0 1 8 8v3H11Z" fill="#fff" stroke="#176b87" stroke-width="4"/><path d="M32 31h20a4 4 0 0 1 4 4v3H32Z" fill="#90d5c9"/><path d="M47 8a12 12 0 1 0 9 19A14 14 0 0 1 47 8Z" fill="#f4bf4f"/></svg>`,
  hug: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="22" cy="19" r="8" fill="#ffd5bd" stroke="#176b87" stroke-width="3"/><circle cx="43" cy="19" r="8" fill="#ffd5bd" stroke="#176b87" stroke-width="3"/><path d="M9 51c1-14 8-22 14-22 5 0 8 4 10 8 2-4 5-8 10-8 7 0 12 8 13 22" fill="#a8ded5" stroke="#176b87" stroke-width="4" stroke-linecap="round"/><path d="M23 36c4 1 6 4 10 8 4-4 6-7 10-8" fill="none" stroke="#cf4551" stroke-width="4" stroke-linecap="round"/><path d="M33 45c-7-5-9-9-6-12 3-3 6-1 7 1 2-2 5-4 8-1 3 4-2 9-9 12Z" fill="#cf4551"/></svg>`,
  quiet: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="31" cy="31" r="22" fill="#dff5ee" stroke="#198f80" stroke-width="4"/><path d="M22 29c4-5 14-5 18 0M23 39c6 4 12 4 17 0" fill="none" stroke="#176b87" stroke-width="4" stroke-linecap="round"/><path d="M46 16c8 7 8 22 0 30" fill="none" stroke="#198f80" stroke-width="3" stroke-linecap="round" opacity=".5"/></svg>`,
  help: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 54V31l-5-9c-2-4 3-7 6-3l5 7V9c0-5 7-5 7 0v14-11c0-5 7-5 7 0v12-8c0-5 7-5 7 0v14-6c0-5 7-4 7 1v13c0 10-7 17-18 17Z" fill="#ffd7c1" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><circle cx="12" cy="12" r="8" fill="#fff"/><path d="M12 8v5M12 17h.1" stroke="#cf4551" stroke-width="3" stroke-linecap="round"/></svg>`,
  happy: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#ffe27a" stroke="#ca8d20" stroke-width="3"/><path d="M20 26c3-4 7-4 10 0M39 26c3-4 7-4 10 0M20 37c6 12 19 12 25 0Z" fill="#fff" stroke="#7a5520" stroke-width="3" stroke-linejoin="round"/></svg>`,
  sad: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#bde5f5" stroke="#176b87" stroke-width="3"/><circle cx="23" cy="27" r="3" fill="#173c49"/><circle cx="42" cy="27" r="3" fill="#173c49"/><path d="M21 45c6-9 17-9 23 0" fill="none" stroke="#173c49" stroke-width="3" stroke-linecap="round"/><path d="M44 32c5 7 4 11 0 11s-5-4 0-11Z" fill="#4ba9dd"/></svg>`,
  angry: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#ffb1a7" stroke="#b53845" stroke-width="3"/><path d="m18 22 11 5M46 22l-11 5" stroke="#6c2730" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="30" r="3" fill="#6c2730"/><circle cx="40" cy="30" r="3" fill="#6c2730"/><path d="M21 45c6-7 16-7 22 0" fill="none" stroke="#6c2730" stroke-width="4" stroke-linecap="round"/></svg>`,
  afraid: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#ded2f5" stroke="#67528b" stroke-width="3"/><circle cx="23" cy="26" r="4" fill="#3f315b"/><circle cx="41" cy="26" r="4" fill="#3f315b"/><ellipse cx="32" cy="43" rx="7" ry="9" fill="#fff" stroke="#3f315b" stroke-width="3"/><path d="M13 14 8 8M51 14l5-6" stroke="#67528b" stroke-width="3" stroke-linecap="round"/></svg>`,
  tired: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="30" cy="34" r="24" fill="#d7ece4" stroke="#557c70" stroke-width="3"/><path d="M18 29h9M36 29h9M22 45c6-3 12-3 17 0" fill="none" stroke="#36584f" stroke-width="3" stroke-linecap="round"/><path d="M43 8h11l-10 9h11M48 2h8l-7 6h8" fill="none" stroke="#176b87" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  worried: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#ffe1bd" stroke="#b77a35" stroke-width="3"/><path d="M17 25c4-4 8-4 12 0M36 25c4-4 8-4 12 0" fill="none" stroke="#6a4522" stroke-width="3" stroke-linecap="round"/><circle cx="23" cy="30" r="3" fill="#6a4522"/><circle cx="41" cy="30" r="3" fill="#6a4522"/><path d="M22 43c5 4 15 4 20 0" fill="none" stroke="#6a4522" stroke-width="3" stroke-linecap="round"/><path d="M53 27c5 7 4 11 0 11s-5-4 0-11Z" fill="#55bce2"/></svg>`,
  head: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 54V40C9 29 15 9 33 8c14-1 23 10 22 22 0 8-4 12-9 16v8Z" fill="#ffd5bd" stroke="#176b87" stroke-width="4"/><path d="M17 20c7-12 25-15 35-3" fill="none" stroke="#425e66" stroke-width="7" stroke-linecap="round"/><path d="m19 19-7-5M18 25l-9 1M23 14l-3-8" stroke="#cf4551" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="29" r="2" fill="#176b87"/></svg>`,
  stomach: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="13" r="8" fill="#ffd5bd" stroke="#176b87" stroke-width="3"/><path d="M17 55c1-20 4-32 15-32s14 12 15 32Z" fill="#d9f3ef" stroke="#176b87" stroke-width="4"/><circle cx="32" cy="42" r="9" fill="#ffb1a7" opacity=".9"/><path d="M24 40c5-5 11 6 16-1" fill="none" stroke="#b53845" stroke-width="3" stroke-linecap="round"/></svg>`,
  tooth: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M17 11c7-4 10 1 15 1s8-5 15-1c12 7 5 22 2 30-3 9-7 15-11 10-3-4-2-13-6-13s-3 9-6 13c-4 5-8-1-11-10-3-8-10-23 2-30Z" fill="#fff" stroke="#176b87" stroke-width="4"/><path d="m47 18 7-6M50 24h9M45 13l2-8" stroke="#cf4551" stroke-width="4" stroke-linecap="round"/></svg>`,
  mother: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="21" r="12" fill="#ffd5bd" stroke="#176b87" stroke-width="3"/><path d="M17 55c1-17 6-25 15-25s14 8 15 25Z" fill="#e7c9ee" stroke="#176b87" stroke-width="4"/><path d="M19 21C18 5 45 3 45 21c-3-5-8-9-14-9-4 5-8 7-12 9Z" fill="#4f3a33"/><path d="M26 23h1M37 23h1M27 27c3 3 7 3 10 0" stroke="#6b4331" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  father: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="21" r="12" fill="#d9a77d" stroke="#176b87" stroke-width="3"/><path d="M17 55c1-17 6-25 15-25s14 8 15 25Z" fill="#a9d9ec" stroke="#176b87" stroke-width="4"/><path d="M20 18C21 7 43 6 44 19c-6-5-17-6-24-1Z" fill="#333f42"/><path d="M26 23h1M37 23h1M27 27c3 3 7 3 10 0" stroke="#5d3a2d" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  teacher: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M7 8h50v35H7Z" fill="#e5f4ec" stroke="#176b87" stroke-width="4"/><path d="M14 17h23M14 25h17" stroke="#198f80" stroke-width="4" stroke-linecap="round"/><circle cx="45" cy="31" r="8" fill="#ffd5bd" stroke="#176b87" stroke-width="3"/><path d="M34 57c1-12 5-18 11-18s10 6 11 18Z" fill="#f4bf4f" stroke="#176b87" stroke-width="4"/></svg>`,
  yes: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#dff5ee" stroke="#19825f" stroke-width="4"/><path d="m18 33 9 9 19-21" fill="none" stroke="#19825f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  no: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#fff0f1" stroke="#cf4551" stroke-width="4"/><path d="m21 21 22 22M43 21 21 43" stroke="#cf4551" stroke-width="7" stroke-linecap="round"/></svg>`,
  stop: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M23 55V32l-5-8c-2-4 3-7 6-3l4 6V10c0-5 7-5 7 0v13-10c0-5 7-5 7 0v11-7c0-5 7-5 7 0v12-5c0-5 7-4 7 1v12c0 11-7 18-18 18Z" fill="#ffd7c1" stroke="#cf4551" stroke-width="4" stroke-linejoin="round"/></svg>`,
  more: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#edf8fb" stroke="#176b87" stroke-width="4"/><path d="M32 18v28M18 32h28" stroke="#176b87" stroke-width="7" stroke-linecap="round"/></svg>`,
  finished: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="21" fill="#fff" stroke="#198f80" stroke-width="4"/><path d="m21 35 7 7 15-18" fill="none" stroke="#19825f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 9h38" stroke="#176b87" stroke-width="4" stroke-linecap="round"/></svg>`,
  play: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="#ffe27a" stroke="#ca8d20" stroke-width="4"/><path d="M18 23c8 4 20 4 28 0M18 41c8-4 20-4 28 0M23 18c4 8 4 20 0 28M41 18c-4 8-4 20 0 28" fill="none" stroke="#fff" stroke-width="3"/></svg>`,
  outside: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 33h48v22H8Z" fill="#bfe6bd"/><path d="M9 33 22 20l10 9 8-8 15 12" fill="#e7f7ff" stroke="#176b87" stroke-width="3" stroke-linejoin="round"/><circle cx="48" cy="13" r="7" fill="#f4bf4f"/><path d="M19 55V31h19v24" fill="#fff" stroke="#176b87" stroke-width="4"/><path d="M29 37v12m0 0-5-5m5 5 5-5" stroke="#19825f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  school: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 25 32 9l20 16v30H12Z" fill="#e7f5fc" stroke="#176b87" stroke-width="4" stroke-linejoin="round"/><path d="M25 55V37h14v18M18 29h7v7h-7Zm21 0h7v7h-7Z" fill="#fff" stroke="#176b87" stroke-width="3"/><path d="M8 25h48" stroke="#198f80" stroke-width="4" stroke-linecap="round"/></svg>`
};

const cards = [
  { id: "water", label: "ماء", phrase: "أنا عطشان، أريد ماء من فضلك", category: "needs", icon: "water", color: "#e7f7ff" },
  { id: "food", label: "طعام", phrase: "أنا جائع، أريد أن آكل", category: "needs", icon: "food", color: "#fff5d9" },
  { id: "toilet", label: "الحمام", phrase: "أريد الذهاب إلى الحمام", category: "needs", icon: "toilet", color: "#eaf8fb" },
  { id: "sleep", label: "راحة", phrase: "أنا متعب، أريد أن أرتاح", category: "needs", icon: "sleep", color: "#edf0ff" },
  { id: "hug", label: "احتضان", phrase: "أريد حضنا من فضلك", category: "needs", icon: "hug", color: "#fff0ee" },
  { id: "quiet", label: "مكان هادئ", phrase: "الصوت يزعجني، أريد مكانا هادئا", category: "needs", icon: "quiet", color: "#e9f8f2" },
  { id: "happy", label: "سعيد", phrase: "أنا أشعر بالسعادة", category: "feelings", icon: "happy", color: "#fff7cf" },
  { id: "sad", label: "حزين", phrase: "أنا أشعر بالحزن، ابق معي", category: "feelings", icon: "sad", color: "#e7f5fc" },
  { id: "angry", label: "غاضب", phrase: "أنا غاضب، أحتاج وقتا لأهدأ", category: "feelings", icon: "angry", color: "#fff0ed" },
  { id: "afraid", label: "خائف", phrase: "أنا خائف، أريد شخصا بجانبي", category: "feelings", icon: "afraid", color: "#f2edff" },
  { id: "tired", label: "متعب", phrase: "أنا أشعر بالتعب", category: "feelings", icon: "tired", color: "#edf7f3" },
  { id: "worried", label: "متوتر", phrase: "أنا متوتر، ساعدني لأهدأ", category: "feelings", icon: "worried", color: "#fff3e2" },
  { id: "head", label: "رأسي يؤلمني", phrase: "رأسي يؤلمني", category: "pain", icon: "head", color: "#fff0ee", priority: "important" },
  { id: "stomach", label: "بطني يؤلمني", phrase: "بطني يؤلمني", category: "pain", icon: "stomach", color: "#fff1ef", priority: "important" },
  { id: "tooth", label: "أسناني تؤلمني", phrase: "أسناني تؤلمني", category: "pain", icon: "tooth", color: "#fff2f1", priority: "important" },
  { id: "mother", label: "أريد أمي", phrase: "أريد أمي بجانبي", category: "people", icon: "mother", color: "#f7edfb" },
  { id: "father", label: "أريد أبي", phrase: "أريد أبي بجانبي", category: "people", icon: "father", color: "#eaf6fb" },
  { id: "teacher", label: "أريد المعلم", phrase: "أريد المعلم ليساعدني", category: "people", icon: "teacher", color: "#fff7db" },
  { id: "help", label: "ساعدني الآن", phrase: "أحتاج مساعدة الآن، تعال إلي من فضلك", category: "urgent", icon: "help", color: "#fff0f1", priority: "urgent" },
  { id: "yes", label: "نعم", phrase: "نعم، هذا ما أريده", category: "core", icon: "yes", color: "#eaf8f2" },
  { id: "no", label: "لا", phrase: "لا، لا أريد هذا", category: "core", icon: "no", color: "#fff1f2" },
  { id: "stop", label: "توقف", phrase: "توقف من فضلك", category: "core", icon: "stop", color: "#fff3e9", priority: "important" },
  { id: "more", label: "المزيد", phrase: "أريد المزيد من فضلك", category: "core", icon: "more", color: "#edf8fb" },
  { id: "finished", label: "انتهيت", phrase: "انتهيت، لا أريد المزيد", category: "core", icon: "finished", color: "#eef8f1" },
  { id: "play", label: "ألعب", phrase: "أريد أن ألعب", category: "activities", icon: "play", color: "#fff7cf" },
  { id: "outside", label: "أخرج", phrase: "أريد أن أخرج", category: "activities", icon: "outside", color: "#eaf7ef" },
  { id: "school", label: "المدرسة", phrase: "أريد الذهاب إلى المدرسة", category: "activities", icon: "school", color: "#eaf6fb" }
];

const photos = {
  food: { sheet: "needs", position: "tl" },
  water: { sheet: "needs", position: "tr" },
  sleep: { sheet: "needs", position: "bl" },
  toilet: { sheet: "needs", position: "br" },
  hug: { sheet: "comfort", position: "tl" },
  quiet: { sheet: "comfort", position: "tr" },
  happy: { sheet: "comfort", position: "bl" },
  sad: { sheet: "comfort", position: "br" },
  angry: { sheet: "feelings", position: "tl" },
  afraid: { sheet: "feelings", position: "tr" },
  tired: { sheet: "feelings", position: "bl" },
  worried: { sheet: "feelings", position: "br" },
  head: { sheet: "pain-people", position: "tl" },
  stomach: { sheet: "pain-people", position: "tr" },
  tooth: { sheet: "pain-people", position: "bl" },
  mother: { sheet: "pain-people", position: "br" },
  father: { sheet: "support", position: "tl" },
  teacher: { sheet: "support", position: "tr" },
  help: { sheet: "support", position: "bl" },
  yes: { sheet: "core", position: "tl" },
  no: { sheet: "core", position: "tr" },
  stop: { sheet: "core", position: "bl" },
  more: { sheet: "core", position: "br" },
  finished: { sheet: "activities", position: "tl" },
  play: { sheet: "activities", position: "tr" },
  outside: { sheet: "activities", position: "bl" },
  school: { sheet: "activities", position: "br" }
};

const categoryLabels = {
  starter: "الأساسية",
  needs: "أريد",
  feelings: "أشعر",
  pain: "يؤلمني",
  people: "الأشخاص",
  core: "كلمات",
  activities: "أنشطة",
  all: "الكل"
};

const starterCardIds = ["water", "food", "toilet", "quiet", "yes", "no", "stop", "more"];

const state = {
  mode: new URLSearchParams(location.search).get("mode") === "parent" ? "parent" : "child",
  category: "starter",
  settings: loadSettings()
};

const app = document.getElementById("app");
const toast = document.getElementById("toast");
const liveRegion = document.getElementById("liveRegion");
const sentDialog = document.getElementById("sentDialog");
const sentPhrase = document.getElementById("sentPhrase");
const sentVisual = document.getElementById("sentVisual");
const sentSentence = document.getElementById("sentSentence");
const recordedVoice = new Audio();
recordedVoice.preload = "auto";
let lastSpoken = { text: "", cardId: "" };
let toastTimer;
const channel = "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL_NAME) : null;

function loadSettings() {
  try {
    return { childName: "سالم", voiceEnabled: true, parentVoice: true, ...JSON.parse(localStorage.getItem(STORAGE_SETTINGS) || "{}") };
  } catch {
    return { childName: "سالم", voiceEnabled: true, parentVoice: true };
  }
}

function saveSettings() {
  localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(state.settings));
}

function getMessages() {
  try { return JSON.parse(localStorage.getItem(STORAGE_MESSAGES) || "[]"); }
  catch { return []; }
}

function saveMessages(messages) {
  localStorage.setItem(STORAGE_MESSAGES, JSON.stringify(messages));
  updateNavCount();
}

function icon(name) { return icons[name] || icons.message; }

function photoVisual(cardOrId, variant = "card") {
  const card = typeof cardOrId === "string"
    ? cards.find(item => item.id === cardOrId || item.icon === cardOrId)
    : cardOrId;
  const photo = photos[card?.id];
  if (!card || !photo) return `<span class="icon-wrap">${icon(card?.icon || "message")}</span>`;
  return `
    <span class="photo-frame photo-${variant}" aria-hidden="true">
      <span class="photo-sprite photo-sheet-${photo.sheet} photo-pos-${photo.position}"></span>
      <span class="vector-badge">${icon(card.icon)}</span>
    </span>`;
}

function formatTime(value) {
  return new Intl.DateTimeFormat("ar-KW", { hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

function isToday(value) {
  const date = new Date(value);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
}

function browserSpeak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  utterance.voice = voices.find(v => /^ar[-_](KW|SA|AE)/i.test(v.lang)) || voices.find(v => /^ar/i.test(v.lang)) || null;
  utterance.lang = utterance.voice?.lang || "ar-KW";
  utterance.rate = .86;
  utterance.pitch = 1;
  speechSynthesis.speak(utterance);
}

function speak(text, force = false, cardId = "") {
  if (!state.settings.voiceEnabled && !force) return;
  const card = cards.find(item => item.id === cardId || item.phrase === text);
  lastSpoken = { text, cardId: card?.id || cardId };
  recordedVoice.pause();
  recordedVoice.currentTime = 0;
  window.speechSynthesis?.cancel?.();
  if (!card) return browserSpeak(text);
  recordedVoice.src = `assets/audio/${card.id}.mp3?v=3`;
  recordedVoice.play().catch(() => browserSpeak(text));
}

function sentenceParts(card) {
  if (!card) return [];
  if (card.category === "needs") return ["أنا أريد", card.label];
  if (card.category === "feelings") return ["أنا أشعر", card.label];
  if (card.category === "pain") {
    const painPart = { head: "رأسي", stomach: "بطني", tooth: "أسناني" }[card.id] || card.label;
    return [painPart, "يؤلمني"];
  }
  if (card.category === "people") return ["أريد", card.label.replace(/^أريد\s+/, "")];
  if (card.category === "activities") return ["أنا أريد", card.label];
  if (card.category === "urgent") return ["ساعدني", "الآن"];
  return [card.label];
}

function sentenceTokens(card) {
  return sentenceParts(card).map((part, index) => `<span class="sentence-token ${index === 0 ? "starter" : "choice"}">${escapeHtml(part)}</span>`).join("");
}

function renderSentenceStrip(card) {
  const target = document.getElementById("sentenceTokens");
  if (target) target.innerHTML = sentenceTokens(card);
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function sendCard(card) {
  const message = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    childName: state.settings.childName,
    cardId: card.id,
    label: card.label,
    phrase: card.phrase,
    category: card.category,
    icon: card.icon,
    color: card.color,
    priority: card.priority || "normal",
    sentence: sentenceParts(card),
    status: "new",
    createdAt: new Date().toISOString()
  };
  const messages = getMessages();
  messages.unshift(message);
  saveMessages(messages.slice(0, 100));
  channel?.postMessage({ type: "new-message", message });
  navigator.vibrate?.(card.priority === "urgent" ? [160, 80, 160] : 90);
  renderSentenceStrip(card);
  speak(card.phrase, false, card.id);
  showSentDialog(card);
  renderLastMessage(message);
}

function showSentDialog(card) {
  sentVisual.innerHTML = photoVisual(card, "dialog");
  sentVisual.style.background = "transparent";
  sentPhrase.textContent = card.phrase;
  if (sentSentence) sentSentence.innerHTML = sentenceTokens(card);
  liveRegion.textContent = `تم إرسال الرسالة: ${card.phrase}`;
  if (typeof sentDialog.showModal === "function") sentDialog.showModal();
  else showToast(`تم الإرسال: ${card.phrase}`);
}

function childTemplate() {
  const filtered = state.category === "starter"
    ? starterCardIds.map(id => cards.find(card => card.id === id)).filter(Boolean)
    : state.category === "all"
      ? cards.filter(card => card.category !== "urgent")
      : cards.filter(card => card.category === state.category);
  return `
    <section class="hero">
      <div>
        <p class="eyebrow">مرحبًا ${escapeHtml(state.settings.childName)}</p>
        <h1>ماذا تريد؟ وكيف تشعر؟</h1>
        <p>اضغط على الصورة. سيُنطق الكلام بصوت واضح وتصل الرسالة فورًا إلى لوحة الأسرة.</p>
      </div>
      <div class="hero-badge">${icon("message")}<span>اضغط<br>لأتكلم</span></div>
    </section>

    <button class="urgent-button" type="button" data-card-id="help" aria-label="إرسال طلب مساعدة عاجل">
      ${photoVisual("help", "urgent")}
      <span><strong>ساعدني الآن</strong><small>للحاجة العاجلة أو عندما لا أستطيع شرح ما يحدث</small></span>
      <span class="send-mark">إشعار عاجل</span>
    </button>

    <section class="sentence-strip" aria-labelledby="sentenceStripTitle">
      <div class="sentence-strip-label">
        <span>${icon("message")}</span>
        <div><strong id="sentenceStripTitle">شريط عبارتي</strong><small>اختر صورة؛ تظهر الجملة وتُرسل فورًا إلى الأسرة</small></div>
      </div>
      <div id="sentenceTokens" class="sentence-tokens" aria-live="polite">
        <span class="sentence-token starter">أنا أريد</span><span class="sentence-token placeholder">اختر صورة</span>
      </div>
    </section>

    <div class="child-toolbar">
      <div class="categories" role="group" aria-label="تصنيف البطاقات">
        ${Object.entries(categoryLabels).map(([key, value]) => `<button class="category-button ${state.category === key ? "active" : ""}" type="button" data-category="${key}" aria-pressed="${state.category === key}">${value}</button>`).join("")}
      </div>
      <button class="sound-toggle" type="button" data-action="toggle-voice" aria-pressed="${state.settings.voiceEnabled}">${state.settings.voiceEnabled ? "الصوت يعمل" : "الصوت متوقف"}</button>
    </div>

    <div class="section-heading">
      <div><h2>${state.category === "all" ? "كل بطاقات التواصل" : categoryLabels[state.category]}</h2><p>الصورة والكلمة والجملة الصوتية تعطي المعنى نفسه.</p></div>
    </div>
    <section class="cards-grid" aria-label="بطاقات التواصل">
      ${filtered.map(card => `
        <button class="choice-card" type="button" data-card-id="${card.id}" style="--card-bg:${card.color}" aria-label="${card.phrase}">
          <span class="speaker-mark" aria-hidden="true">صوت</span>
          ${photoVisual(card)}
          <strong>${card.label}</strong>
          <small>${card.phrase}</small>
        </button>`).join("")}
    </section>
    <div id="lastMessage" class="last-message">لم تُرسل رسالة بعد. اضغط على أي بطاقة لبدء التجربة.</div>
  `;
}

function parentTemplate() {
  const messages = getMessages().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const today = messages.filter(m => isToday(m.createdAt));
  const feelings = today.filter(m => m.category === "feelings").length;
  const urgent = today.filter(m => m.priority === "urgent" && m.status !== "done").length;
  const latest = messages[0];
  return `
    <section class="hero">
      <div>
        <p class="eyebrow">لوحة الأب والأسرة</p>
        <h1>رسائل ${escapeHtml(state.settings.childName)} واضحة وفي مكان واحد</h1>
        <p>تابع ما يريده الطفل وما يشعر به، استمع إلى الجملة، ثم سجّل أنك شاهدتها واستجبت لها.</p>
      </div>
      <div class="hero-badge">${icon("message")}<span id="heroUnread">${messages.filter(m => m.status === "new").length}<br>جديدة</span></div>
    </section>

    <section class="live-panel" aria-live="polite">
      <span class="live-dot" aria-hidden="true"></span>
      <div>
        <p class="eyebrow">الاتصال التجريبي يعمل</p>
        <h2>${latest ? escapeHtml(latest.phrase) : "بانتظار أول رسالة"}</h2>
        <p>${latest ? `${escapeHtml(latest.childName)} · ${formatTime(latest.createdAt)}` : "افتح شاشة الطفل واضغط على إحدى البطاقات."}</p>
      </div>
      ${latest ? `<button class="button secondary" type="button" data-speak="${escapeAttr(latest.phrase)}" data-speak-card="${escapeAttr(latest.cardId || "")}">استمع إلى الرسالة</button>` : `<a class="button secondary" href="?mode=child" data-mode-link="child">افتح شاشة الطفل</a>`}
    </section>

    <div class="parent-toolbar">
      <div>
        <button class="button primary" type="button" data-action="notifications">تفعيل إشعارات المتصفح</button>
        <button class="button secondary" type="button" data-action="parent-voice">${state.settings.parentVoice ? "التنبيه الصوتي يعمل" : "تشغيل التنبيه الصوتي"}</button>
      </div>
      ${messages.length ? `<button class="button danger" type="button" data-action="clear">مسح رسائل التجربة</button>` : ""}
    </div>

    <div class="notice"><strong>مهم:</strong> هذه النسخة تعرض عمل الفكرة بين تبويبين على الجهاز نفسه. الربط الحقيقي بين جهاز الطفل وهاتف الأب يحتاج قاعدة بيانات آمنة مثل Firebase في مرحلة الإنتاج.</div>

    <section class="metrics" aria-label="ملخص اليوم">
      <article class="metric"><small>رسائل اليوم</small><strong>${today.length}</strong></article>
      <article class="metric"><small>رسائل المشاعر</small><strong>${feelings}</strong></article>
      <article class="metric urgent"><small>طلبات عاجلة مفتوحة</small><strong>${urgent}</strong></article>
    </section>

    <div class="section-heading"><div><h2>سجل الرسائل</h2><p>الأحدث يظهر أولًا.</p></div></div>
    <section id="messageList" class="message-list" aria-label="رسائل الطفل">
      ${messages.length ? messages.map(messageCard).join("") : emptyMessages()}
    </section>
  `;
}

function messageCard(message) {
  const statusText = message.status === "new" ? "رسالة جديدة" : message.status === "seen" ? "تم الاطلاع" : "تمت الاستجابة";
  const nextAction = message.status === "new" ? "تم الاطلاع" : message.status === "seen" ? "تمت الاستجابة" : "";
  return `
    <article class="message-card ${message.status === "new" ? "new" : ""} ${message.priority === "urgent" ? "urgent" : ""}" data-message-id="${message.id}" style="--card-bg:${message.color || "#edf8fb"}">
      ${photoVisual(message.cardId || message.icon, "message")}
      <div>
        <h3>${escapeHtml(message.label)} ${message.priority === "urgent" ? "· عاجل" : ""}</h3>
        <p>${escapeHtml(message.phrase)}</p>
        <div class="message-sentence">${(message.sentence || sentenceParts(cards.find(card => card.id === message.cardId))).map(part => `<span>${escapeHtml(part)}</span>`).join("")}</div>
        <div class="message-meta"><span>${escapeHtml(message.childName)}</span><span>${formatTime(message.createdAt)}</span><span>${statusText}</span></div>
      </div>
      <div class="message-actions">
        <button class="button secondary" type="button" data-speak="${escapeAttr(message.phrase)}" data-speak-card="${escapeAttr(message.cardId || "")}">استمع</button>
        ${nextAction ? `<button class="button ghost" type="button" data-action="advance" data-id="${message.id}">${nextAction}</button>` : `<span class="status-chip">تمت الاستجابة</span>`}
      </div>
    </article>`;
}

function emptyMessages() {
  return `<div class="empty-state">${icon("message")}<h3>لا توجد رسائل بعد</h3><p>جرّب الضغط على بطاقة من شاشة الطفل، وستظهر هنا مباشرة.</p><a class="button primary" href="?mode=child" data-mode-link="child">انتقل إلى شاشة الطفل</a></div>`;
}

function render() {
  app.innerHTML = state.mode === "parent" ? parentTemplate() : childTemplate();
  document.querySelectorAll("[data-mode-link]").forEach(link => link.classList.toggle("active", link.dataset.modeLink === state.mode));
  updateNavCount();
  bindView();
}

function bindView() {
  app.querySelectorAll("[data-card-id]").forEach(button => button.addEventListener("click", () => {
    const card = cards.find(item => item.id === button.dataset.cardId);
    if (card) sendCard(card);
  }));
  app.querySelectorAll("[data-category]").forEach(button => button.addEventListener("click", () => {
    state.category = button.dataset.category;
    render();
  }));
  app.querySelectorAll("[data-speak]").forEach(button => button.addEventListener("click", () => speak(button.dataset.speak, true, button.dataset.speakCard || "")));
  app.querySelector("[data-action='toggle-voice']")?.addEventListener("click", () => {
    state.settings.voiceEnabled = !state.settings.voiceEnabled;
    saveSettings();
    render();
    showToast(state.settings.voiceEnabled ? "تم تشغيل الصوت" : "تم إيقاف الصوت");
  });
  app.querySelector("[data-action='notifications']")?.addEventListener("click", requestNotifications);
  app.querySelector("[data-action='parent-voice']")?.addEventListener("click", () => {
    state.settings.parentVoice = !state.settings.parentVoice;
    saveSettings();
    render();
  });
  app.querySelectorAll("[data-action='advance']").forEach(button => button.addEventListener("click", () => advanceStatus(button.dataset.id)));
  app.querySelector("[data-action='clear']")?.addEventListener("click", () => {
    if (confirm("هل تريد مسح جميع رسائل هذه التجربة؟")) {
      saveMessages([]);
      render();
    }
  });
}

function renderLastMessage(message) {
  const target = document.getElementById("lastMessage");
  if (target) target.innerHTML = `<strong>آخر رسالة:</strong> ${escapeHtml(message.phrase)} <span>· ${formatTime(message.createdAt)}</span>`;
}

function advanceStatus(id) {
  const messages = getMessages();
  const target = messages.find(m => m.id === id);
  if (!target) return;
  target.status = target.status === "new" ? "seen" : "done";
  saveMessages(messages);
  channel?.postMessage({ type: "status-updated", id, status: target.status });
  render();
}

function updateNavCount() {
  const unread = getMessages().filter(m => m.status === "new").length;
  const badge = document.getElementById("navUnread");
  if (!badge) return;
  badge.textContent = unread;
  badge.hidden = unread === 0;
}

async function requestNotifications() {
  if (!("Notification" in window)) return showToast("هذا المتصفح لا يدعم الإشعارات");
  const result = await Notification.requestPermission();
  showToast(result === "granted" ? "تم تفعيل إشعارات المتصفح" : "لم يتم السماح بالإشعارات");
}

function notifyParent(message) {
  if (state.mode !== "parent") return;
  if (state.settings.parentVoice) speak(message.phrase, true, message.cardId);
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(`رسالة من ${message.childName}`, { body: message.phrase, icon: "icon.svg", tag: message.id });
  }
  liveRegion.textContent = `وصلت رسالة جديدة من ${message.childName}: ${message.phrase}`;
  render();
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
}

function escapeAttr(value = "") { return escapeHtml(value).replace(/`/g, "&#96;"); }

document.addEventListener("click", event => {
  const link = event.target.closest("[data-mode-link]");
  if (!link) return;
  event.preventDefault();
  state.mode = link.dataset.modeLink;
  history.pushState({}, "", `?mode=${state.mode}`);
  render();
  app.focus();
});

document.getElementById("closeDialog").addEventListener("click", () => sentDialog.close());
document.getElementById("repeatVoice").addEventListener("click", () => speak(lastSpoken.text, true, lastSpoken.cardId));
sentDialog.addEventListener("click", event => { if (event.target === sentDialog) sentDialog.close(); });

channel?.addEventListener("message", event => {
  if (event.data?.type === "new-message") notifyParent(event.data.message);
  if (event.data?.type === "status-updated" && state.mode === "parent") render();
});

window.addEventListener("storage", event => {
  if (event.key === STORAGE_MESSAGES) {
    updateNavCount();
    if (state.mode === "parent") render();
  }
});

window.addEventListener("popstate", () => {
  state.mode = new URLSearchParams(location.search).get("mode") === "parent" ? "parent" : "child";
  render();
});

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js?v=3").catch(() => {});
window.speechSynthesis?.getVoices?.();
render();
