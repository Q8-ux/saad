"use strict";

const STORAGE_MESSAGES = "tawasul.messages.v1";
const STORAGE_SETTINGS = "tawasul.settings.v1";
const CHANNEL_NAME = "tawasul.live.v1";
const APPROVED_VOICE_READY = false;

const icons = {
  message: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 11h40a6 6 0 0 1 6 6v25a6 6 0 0 1-6 6H31L18 57v-9h-6a6 6 0 0 1-6-6V17a6 6 0 0 1 6-6Z" fill="#d9f3ef" stroke="#176b87" stroke-width="4"/><path d="M20 25h24M20 34h17" stroke="#176b87" stroke-width="4" stroke-linecap="round"/><path d="m44 15 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#f4bf4f"/></svg>`,
  sound: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 25h12l14-11v36L22 39H10Z" fill="#fff" stroke="#176b87" stroke-width="4" stroke-linejoin="round"/><path d="M44 22c6 5 6 15 0 20M50 15c11 10 11 24 0 34" fill="none" stroke="#176b87" stroke-width="4" stroke-linecap="round"/></svg>`,
  book: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M7 12c10-3 18-1 25 6v37C25 49 17 47 7 50Z" fill="#fff7cf" stroke="#176b87" stroke-width="4" stroke-linejoin="round"/><path d="M57 12c-10-3-18-1-25 6v37c7-6 15-8 25-5Z" fill="#e7f7ff" stroke="#176b87" stroke-width="4" stroke-linejoin="round"/><path d="M15 23h10M15 31h10M39 23h10M39 31h10" stroke="#198f80" stroke-width="3" stroke-linecap="round"/></svg>`,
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
  { id: "quiet", label: "هدوء", phrase: "الصوت يزعجني، أريد مكانا هادئا", category: "needs", icon: "quiet", color: "#e9f8f2" },
  { id: "happy", label: "سعيد", phrase: "أنا أشعر بالسعادة", category: "feelings", icon: "happy", color: "#fff7cf" },
  { id: "sad", label: "حزين", phrase: "أنا أشعر بالحزن، ابق معي", category: "feelings", icon: "sad", color: "#e7f5fc" },
  { id: "angry", label: "غاضب", phrase: "أنا غاضب، أحتاج وقتا لأهدأ", category: "feelings", icon: "angry", color: "#fff0ed" },
  { id: "afraid", label: "خائف", phrase: "أنا خائف، أريد شخصا بجانبي", category: "feelings", icon: "afraid", color: "#f2edff" },
  { id: "tired", label: "متعب", phrase: "أنا أشعر بالتعب", category: "feelings", icon: "tired", color: "#edf7f3" },
  { id: "worried", label: "متوتر", phrase: "أنا متوتر، ساعدني لأهدأ", category: "feelings", icon: "worried", color: "#fff3e2" },
  { id: "head", label: "رأسي", phrase: "رأسي يؤلمني", category: "pain", icon: "head", color: "#fff0ee", priority: "important" },
  { id: "stomach", label: "بطني", phrase: "بطني يؤلمني", category: "pain", icon: "stomach", color: "#fff1ef", priority: "important" },
  { id: "tooth", label: "أسناني", phrase: "أسناني تؤلمني", category: "pain", icon: "tooth", color: "#fff2f1", priority: "important" },
  { id: "mother", label: "أمي", phrase: "أريد أمي بجانبي", category: "people", icon: "mother", color: "#f7edfb" },
  { id: "father", label: "أبي", phrase: "أريد أبي بجانبي", category: "people", icon: "father", color: "#eaf6fb" },
  { id: "teacher", label: "المعلم", phrase: "أريد المعلم ليساعدني", category: "people", icon: "teacher", color: "#fff7db" },
  { id: "help", label: "ساعدني", phrase: "أحتاج مساعدة الآن، تعال إلي من فضلك", category: "urgent", icon: "help", color: "#fff0f1", priority: "urgent" },
  { id: "yes", label: "نعم", phrase: "نعم، هذا ما أريده", category: "core", icon: "yes", color: "#eaf8f2" },
  { id: "no", label: "لا", phrase: "لا، لا أريد هذا", category: "core", icon: "no", color: "#fff1f2" },
  { id: "stop", label: "توقف", phrase: "توقف من فضلك", category: "core", icon: "stop", color: "#fff3e9", priority: "important" },
  { id: "more", label: "المزيد", phrase: "أريد المزيد من فضلك", category: "core", icon: "more", color: "#edf8fb" },
  { id: "finished", label: "انتهيت", phrase: "انتهيت، لا أريد المزيد", category: "core", icon: "finished", color: "#eef8f1" },
  { id: "play", label: "ألعب", phrase: "أريد أن ألعب", category: "activities", icon: "play", color: "#fff7cf" },
  { id: "outside", label: "أخرج", phrase: "أريد أن أخرج", category: "activities", icon: "outside", color: "#eaf7ef" },
  { id: "school", label: "المدرسة", phrase: "أريد الذهاب إلى المدرسة", category: "activities", icon: "school", color: "#eaf6fb" }
];

const arabicLessons = [
  ["أ", "أسد", "🦁"], ["ب", "بطة", "🦆"], ["ت", "تفاحة", "🍎"], ["ث", "ثعلب", "🦊"],
  ["ج", "جمل", "🐪"], ["ح", "حصان", "🐴"], ["خ", "خروف", "🐑"], ["د", "دب", "🐻"],
  ["ذ", "ذرة", "🌽"], ["ر", "ريشة", "🪶"], ["ز", "زهرة", "🌸"], ["س", "سمكة", "🐟"],
  ["ش", "شمس", "☀️"], ["ص", "صقر", "🦅"], ["ض", "ضفدع", "🐸"], ["ط", "طائرة", "✈️"],
  ["ظ", "ظرف", "✉️"], ["ع", "عنب", "🍇"], ["غ", "غيمة", "☁️"], ["ف", "فراشة", "🦋"],
  ["ق", "قمر", "🌙"], ["ك", "كتاب", "📖"], ["ل", "ليمون", "🍋"], ["م", "موز", "🍌"],
  ["ن", "نجمة", "⭐"], ["هـ", "هدية", "🎁"], ["و", "وردة", "🌹"], ["ي", "يد", "🖐️"]
].map(([letter, word, visual], index) => ({ id: `ar-${index}`, letter, word, visual, lang: "ar-KW", speech: `${letter}، ${word}` }));

const englishLessons = [
  ["A a", "Apple", "🍎"], ["B b", "Ball", "⚽"], ["C c", "Cat", "🐈"], ["D d", "Duck", "🦆"],
  ["E e", "Elephant", "🐘"], ["F f", "Fish", "🐟"], ["G g", "Grapes", "🍇"], ["H h", "House", "🏠"],
  ["I i", "Ice cream", "🍦"], ["J j", "Juice", "🧃"], ["K k", "Kite", "🪁"], ["L l", "Lion", "🦁"],
  ["M m", "Moon", "🌙"], ["N n", "Nest", "🪺"], ["O o", "Orange", "🍊"], ["P p", "Pencil", "✏️"],
  ["Q q", "Queen", "👑"], ["R r", "Rabbit", "🐇"], ["S s", "Sun", "☀️"], ["T t", "Tree", "🌳"],
  ["U u", "Umbrella", "☂️"], ["V v", "Van", "🚐"], ["W w", "Whale", "🐋"], ["X x", "Xylophone", "🎼"],
  ["Y y", "Yo-yo", "🪀"], ["Z z", "Zebra", "🦓"]
].map(([letter, word, visual], index) => ({ id: `en-${index}`, letter, word, visual, lang: "en-US", speech: `${letter.charAt(0)}. ${word}` }));

const numberWords = [
  [0, "صفر", "Zero"], [1, "واحد", "One"], [2, "اثنان", "Two"], [3, "ثلاثة", "Three"],
  [4, "أربعة", "Four"], [5, "خمسة", "Five"], [6, "ستة", "Six"], [7, "سبعة", "Seven"],
  [8, "ثمانية", "Eight"], [9, "تسعة", "Nine"], [10, "عشرة", "Ten"]
].map(([value, arabic, english]) => ({
  id: `num-${value}`,
  value,
  arabicDigit: new Intl.NumberFormat("ar-KW", { useGrouping: false }).format(value),
  englishDigit: String(value),
  arabic,
  english,
  lang: "dual"
}));

const lessonTabs = {
  arabic: { label: "أ ب ت", title: "حروفي العربية", visual: "أ", color: "#ffb7a7" },
  english: { label: "A B C", title: "English ABC", visual: "A", color: "#9edbf2" },
  numbers: { label: "١ ٢ ٣", title: "الأرقام · Numbers", visual: "١", color: "#f7d36c" },
  puzzle: { label: "بازل", title: "بازل الحروف والأرقام", visual: "🧩", color: "#bfe7d7" }
};

const puzzleTypes = {
  arabic: { label: "أ ب ت", title: "حروف عربية", visual: "أ", items: arabicLessons },
  english: { label: "A B C", title: "English", visual: "A", items: englishLessons },
  numbers: { label: "١ ٢ ٣", title: "أرقام", visual: "١", items: numberWords }
};

const puzzleColors = ["#ffb7a7", "#f7d36c", "#9edbf2", "#a9dfc8"];
const puzzlePieceOrders = [
  [2, 0, 3, 1],
  [1, 3, 0, 2],
  [3, 1, 2, 0],
  [2, 3, 1, 0]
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

const categorySymbols = {
  starter: "⭐", needs: "✋", feelings: "💛", pain: "🩹", people: "👨‍👩‍👦", core: "💬", activities: "🧩", all: "🌈"
};

const starterCardIds = ["water", "food", "toilet", "quiet", "yes", "no", "stop", "more"];

const requestedMode = new URLSearchParams(location.search).get("mode");
const state = {
  mode: ["child", "learn", "parent"].includes(requestedMode) ? requestedMode : "child",
  category: "starter",
  lesson: "arabic",
  puzzleType: "arabic",
  puzzleIndex: 0,
  puzzlePlaced: [],
  puzzleSelected: null,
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
    const stored = JSON.parse(localStorage.getItem(STORAGE_SETTINGS) || "{}");
    return { childName: "سالم", ...stored, voiceEnabled: APPROVED_VOICE_READY && stored.voiceEnabled !== false, parentVoice: APPROVED_VOICE_READY && stored.parentVoice !== false };
  } catch {
    return { childName: "سالم", voiceEnabled: false, parentVoice: false };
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

function browserSpeak(text, language = "ar-KW", onEnd) {
  if (!APPROVED_VOICE_READY) return;
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  const languageRoot = language.split("-")[0];
  utterance.voice = voices.find(v => v.lang?.toLowerCase() === language.toLowerCase()) || voices.find(v => v.lang?.toLowerCase().startsWith(languageRoot)) || null;
  utterance.lang = utterance.voice?.lang || language;
  utterance.rate = languageRoot === "ar" ? .82 : .78;
  utterance.pitch = 1;
  if (onEnd) utterance.addEventListener("end", onEnd, { once: true });
  speechSynthesis.speak(utterance);
}

function speak(text, force = false, cardId = "") {
  if (!APPROVED_VOICE_READY) return;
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

function speakLearning(item) {
  if (!item) return;
  liveRegion.textContent = item.lang === "dual" ? `${item.arabic}، ${item.english}` : `${item.letter}، ${item.word}`;
  if (!APPROVED_VOICE_READY || !state.settings.voiceEnabled) return;
  recordedVoice.pause();
  window.speechSynthesis?.cancel?.();
  if (item.lang === "dual") {
    browserSpeak(`${item.arabicDigit}، ${item.arabic}`, "ar-KW", () => browserSpeak(`${item.englishDigit}. ${item.english}`, "en-US"));
  } else {
    browserSpeak(item.speech, item.lang);
  }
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
  sentPhrase.textContent = card.label;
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
    <section class="hero child-hero">
      <div class="child-hero-copy">
        <span class="hello-sticker" aria-hidden="true">👋</span>
        <div><p class="eyebrow">${escapeHtml(state.settings.childName)}</p><h1>ماذا تريد؟</h1></div>
      </div>
      <div class="hero-badge">${icon("message")}<span>اضغط</span></div>
    </section>

    <button class="urgent-button" type="button" data-card-id="help" aria-label="إرسال طلب مساعدة عاجل">
      ${photoVisual("help", "urgent")}
      <strong>ساعدني</strong>
      <span class="urgent-mark" aria-hidden="true">!</span>
    </button>

    <section class="sentence-strip" aria-labelledby="sentenceStripTitle">
      <div class="sentence-strip-label">
        <span>${icon("message")}</span>
        <strong id="sentenceStripTitle">جملتي</strong>
      </div>
      <div id="sentenceTokens" class="sentence-tokens" aria-live="polite">
        <span class="sentence-token starter">أنا أريد</span><span class="sentence-token placeholder">اختر</span>
      </div>
    </section>

    <div class="child-toolbar">
      <div class="categories" role="group" aria-label="تصنيف البطاقات">
        ${Object.entries(categoryLabels).map(([key, value]) => `<button class="category-button ${state.category === key ? "active" : ""}" type="button" data-category="${key}" aria-pressed="${state.category === key}"><span aria-hidden="true">${categorySymbols[key]}</span>${value}</button>`).join("")}
      </div>
      ${APPROVED_VOICE_READY ? `<button class="sound-toggle icon-button" type="button" data-action="toggle-voice" aria-label="${state.settings.voiceEnabled ? "إيقاف الصوت" : "تشغيل الصوت"}" aria-pressed="${state.settings.voiceEnabled}"><span aria-hidden="true">${state.settings.voiceEnabled ? "🔊" : "🔇"}</span></button>` : ""}
    </div>

    <div class="section-heading child-section-heading"><h2>${state.category === "all" ? "كل الصور" : categoryLabels[state.category]}</h2></div>
    <section class="cards-grid" aria-label="بطاقات التواصل">
      ${filtered.map(card => `
        <button class="choice-card" type="button" data-card-id="${card.id}" style="--card-bg:${card.color}" aria-label="${card.phrase}">
          ${APPROVED_VOICE_READY ? `<span class="speaker-mark" aria-hidden="true">${icon("sound")}</span>` : ""}
          ${photoVisual(card)}
          <strong>${card.label}</strong>
        </button>`).join("")}
    </section>
    <div id="lastMessage" class="sr-only" aria-live="polite"></div>
  `;
}

function numberDots(value) {
  if (value === 0) return `<span class="zero-ring" aria-hidden="true"></span>`;
  return Array.from({ length: value }, (_, index) => `<span style="--dot:${index}" aria-hidden="true"></span>`).join("");
}

function learningCard(item, tab) {
  const palette = ["#ffcfbf", "#ffe79a", "#bfe7f5", "#cbeed8", "#ddcdf7", "#ffcfe0"];
  const color = palette[Number(item.id.match(/\d+/)?.[0] || 0) % palette.length];
  if (tab === "numbers") {
    return `
      <button class="learning-card number-card" type="button" data-learning-id="${item.id}" style="--lesson-color:${color}" aria-label="${item.arabicDigit} ${item.arabic}، ${item.englishDigit} ${item.english}">
        ${APPROVED_VOICE_READY ? `<span class="audio-corner" aria-hidden="true">${icon("sound")}</span>` : ""}
        <span class="number-pair"><b>${item.arabicDigit}</b><i aria-hidden="true">/</i><b dir="ltr">${item.englishDigit}</b></span>
        <span class="count-dots">${numberDots(item.value)}</span>
        <small>${item.arabic} · <bdi>${item.english}</bdi></small>
      </button>`;
  }
  return `
    <button class="learning-card ${tab === "english" ? "english-card" : "arabic-card"}" type="button" data-learning-id="${item.id}" style="--lesson-color:${color}" aria-label="${item.letter} ${item.word}">
      ${APPROVED_VOICE_READY ? `<span class="audio-corner" aria-hidden="true">${icon("sound")}</span>` : ""}
      <span class="learning-visual" aria-hidden="true">${item.visual}</span>
      <strong class="learning-letter" ${tab === "english" ? "dir=\"ltr\"" : ""}>${item.letter}</strong>
      <small ${tab === "english" ? "dir=\"ltr\"" : ""}>${item.word}</small>
    </button>`;
}

function currentPuzzleItems() {
  return puzzleTypes[state.puzzleType]?.items || arabicLessons;
}

function currentPuzzleItem() {
  const items = currentPuzzleItems();
  const safeIndex = ((state.puzzleIndex % items.length) + items.length) % items.length;
  return items[safeIndex];
}

function puzzleSymbol(item = currentPuzzleItem()) {
  if (state.puzzleType === "numbers") return item.arabicDigit;
  if (state.puzzleType === "english") return item.letter.split(" ")[0];
  return item.letter;
}

function puzzleLabel(item = currentPuzzleItem()) {
  if (state.puzzleType === "numbers") return `${item.arabic} · ${item.english}`;
  return item.word;
}

function puzzleFragment(piece, symbol) {
  const row = piece > 1 ? 1 : 0;
  const column = piece % 2;
  const direction = state.puzzleType === "english" ? "ltr" : "rtl";
  return `
    <span class="puzzle-fragment puzzle-shape-${piece}" style="--piece-color:${puzzleColors[piece]};--piece-row:${row};--piece-column:${column}" aria-hidden="true">
      <span class="puzzle-fragment-glyph" dir="${direction}">${symbol}</span>
    </span>`;
}

function puzzleGameTemplate() {
  const item = currentPuzzleItem();
  const symbol = puzzleSymbol(item);
  const label = puzzleLabel(item);
  const order = puzzlePieceOrders[state.puzzleIndex % puzzlePieceOrders.length];
  const complete = state.puzzlePlaced.length === 4;
  const progress = state.puzzlePlaced.length;
  return `
    <section class="puzzle-room ${complete ? "is-complete" : ""}" aria-labelledby="puzzleTitle">
      <div class="puzzle-type-tabs" role="group" aria-label="اختيار نوع البازل">
        ${Object.entries(puzzleTypes).map(([key, type]) => `
          <button class="puzzle-type ${state.puzzleType === key ? "active" : ""}" type="button" data-puzzle-type="${key}" aria-pressed="${state.puzzleType === key}">
            <span aria-hidden="true">${type.visual}</span><strong>${type.label}</strong>
          </button>`).join("")}
      </div>

      <div class="puzzle-title-row">
        <div>
          <p class="eyebrow">اضغط على القطعة ثم ضعها في مكانها</p>
          <h2 id="puzzleTitle">ركّب ${state.puzzleType === "numbers" ? "الرقم" : "الحرف"}</h2>
        </div>
        <div class="puzzle-progress" aria-label="تم تركيب ${progress} من 4"><strong>${progress}</strong><span>/ ٤</span></div>
      </div>

      <div class="puzzle-play-area">
        <div class="puzzle-board-wrap">
          <div class="puzzle-board ${complete ? "complete" : ""}" role="group" aria-label="لوحة تركيب ${symbol}">
            <span class="puzzle-guide" dir="${state.puzzleType === "english" ? "ltr" : "rtl"}" aria-hidden="true">${symbol}</span>
            ${[0, 1, 2, 3].map(piece => {
              const placed = state.puzzlePlaced.includes(piece);
              return `
                <button class="puzzle-slot ${placed ? "filled" : ""}" type="button" data-puzzle-slot="${piece}" ${placed || complete ? "disabled" : ""} aria-label="مكان القطعة ${piece + 1}${placed ? "، تم التركيب" : ""}">
                  ${placed ? puzzleFragment(piece, symbol) : `<span class="slot-dot" aria-hidden="true"></span>`}
                </button>`;
            }).join("")}
            ${complete ? `<div class="puzzle-stars" aria-hidden="true"><span>★</span><span>★</span><span>★</span></div>` : ""}
          </div>
          <div class="puzzle-answer ${complete ? "show" : ""}" aria-live="polite">
            <strong dir="${state.puzzleType === "english" ? "ltr" : "rtl"}">${symbol}</strong>
            <span dir="${state.puzzleType === "english" ? "ltr" : "auto"}">${label}</span>
          </div>
        </div>

        <div class="puzzle-tray-wrap">
          <div class="puzzle-tray-heading"><span aria-hidden="true">🧩</span><strong>قطع البازل</strong></div>
          <div class="puzzle-tray" role="group" aria-label="قطع البازل المتاحة">
            ${order.filter(piece => !state.puzzlePlaced.includes(piece)).map(piece => `
              <button class="puzzle-piece ${state.puzzleSelected === piece ? "selected" : ""}" type="button" draggable="true" data-puzzle-piece="${piece}" aria-pressed="${state.puzzleSelected === piece}" aria-label="اختر القطعة ${piece + 1}">
                ${puzzleFragment(piece, symbol)}
              </button>`).join("") || `<div class="tray-complete"><span aria-hidden="true">🌟</span><strong>أحسنت!</strong></div>`}
          </div>
          <p id="puzzleHint" class="puzzle-hint">${state.puzzleSelected === null ? "اختر قطعة" : `اختر مكان القطعة ${state.puzzleSelected + 1}`}</p>
          <div class="puzzle-actions">
            <button class="button secondary" type="button" data-action="puzzle-reset">إعادة</button>
            <button class="button ghost" type="button" data-action="puzzle-help">مساعدة</button>
            <button class="button primary" type="button" data-action="puzzle-next">التالي</button>
          </div>
        </div>
      </div>
    </section>`;
}

function learningTemplate() {
  const items = state.lesson === "arabic" ? arabicLessons : state.lesson === "english" ? englishLessons : numberWords;
  const current = lessonTabs[state.lesson];
  return `
    <section class="learning-hero" aria-labelledby="learningTitle">
      <div class="learning-hero-art" aria-hidden="true">${icon("book")}<span>أ</span><span>A</span><span>١</span></div>
      <div><p class="eyebrow">ألعب · أركّب · أتعلم</p><h1 id="learningTitle">نتعلم ونلعب</h1></div>
    </section>

    <nav class="book-shelf" aria-label="اختيار نشاط التعلم">
      ${Object.entries(lessonTabs).map(([key, tab]) => `
        <button class="book-tab ${state.lesson === key ? "active" : ""}" type="button" data-lesson="${key}" aria-pressed="${state.lesson === key}" style="--book-color:${tab.color}">
          <span class="book-letter" aria-hidden="true">${tab.visual}</span>
          <strong ${key === "numbers" ? "dir=\"ltr\"" : ""}>${tab.label}</strong>
        </button>`).join("")}
    </nav>

    ${state.lesson === "puzzle" ? puzzleGameTemplate() : `
      <div class="lesson-heading">
        <span aria-hidden="true">${current.visual}</span>
        <h2>${current.title}</h2>
        ${APPROVED_VOICE_READY ? `<button class="sound-toggle icon-button" type="button" data-action="toggle-voice" aria-label="${state.settings.voiceEnabled ? "إيقاف الصوت" : "تشغيل الصوت"}" aria-pressed="${state.settings.voiceEnabled}"><span aria-hidden="true">${state.settings.voiceEnabled ? "🔊" : "🔇"}</span></button>` : ""}
      </div>
      <section class="learning-grid" aria-label="${current.title}">
        ${items.map(item => learningCard(item, state.lesson)).join("")}
      </section>`}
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
        <p>تابع ما يريده الطفل وما يشعر به، ثم سجّل أنك شاهدت رسالته واستجبت لها.</p>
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
      ${latest ? (APPROVED_VOICE_READY ? `<button class="button secondary" type="button" data-speak="${escapeAttr(latest.phrase)}" data-speak-card="${escapeAttr(latest.cardId || "")}">استمع إلى الرسالة</button>` : "") : `<a class="button secondary" href="?mode=child" data-mode-link="child">افتح شاشة الطفل</a>`}
    </section>

    <div class="parent-toolbar">
      <div>
        <button class="button primary" type="button" data-action="notifications">تفعيل إشعارات المتصفح</button>
        ${APPROVED_VOICE_READY ? `<button class="button secondary" type="button" data-action="parent-voice">${state.settings.parentVoice ? "التنبيه الصوتي يعمل" : "تشغيل التنبيه الصوتي"}</button>` : ""}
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
        ${APPROVED_VOICE_READY ? `<button class="button secondary" type="button" data-speak="${escapeAttr(message.phrase)}" data-speak-card="${escapeAttr(message.cardId || "")}">استمع</button>` : ""}
        ${nextAction ? `<button class="button ghost" type="button" data-action="advance" data-id="${message.id}">${nextAction}</button>` : `<span class="status-chip">تمت الاستجابة</span>`}
      </div>
    </article>`;
}

function emptyMessages() {
  return `<div class="empty-state">${icon("message")}<h3>لا توجد رسائل بعد</h3><p>جرّب الضغط على بطاقة من شاشة الطفل، وستظهر هنا مباشرة.</p><a class="button primary" href="?mode=child" data-mode-link="child">انتقل إلى شاشة الطفل</a></div>`;
}

function render() {
  app.innerHTML = state.mode === "parent" ? parentTemplate() : state.mode === "learn" ? learningTemplate() : childTemplate();
  document.body.dataset.mode = state.mode;
  document.querySelectorAll("[data-mode-link]").forEach(link => link.classList.toggle("active", link.dataset.modeLink === state.mode));
  updateNavCount();
  bindView();
}

function resetPuzzle() {
  state.puzzlePlaced = [];
  state.puzzleSelected = null;
}

function changePuzzle(step) {
  const items = currentPuzzleItems();
  state.puzzleIndex = (state.puzzleIndex + step + items.length) % items.length;
  resetPuzzle();
  render();
}

function placePuzzlePiece(piece, slot, fromHelp = false) {
  if (state.puzzlePlaced.includes(piece)) return;
  if (piece !== slot && !fromHelp) {
    const target = app.querySelector(`[data-puzzle-slot="${slot}"]`);
    target?.classList.add("wrong");
    window.setTimeout(() => target?.classList.remove("wrong"), 360);
    liveRegion.textContent = "جرّب مكانا آخر";
    navigator.vibrate?.([22, 35, 22]);
    return;
  }
  state.puzzlePlaced = [...state.puzzlePlaced, piece].sort();
  state.puzzleSelected = null;
  const complete = state.puzzlePlaced.length === 4;
  navigator.vibrate?.(complete ? [35, 45, 80] : 25);
  render();
  if (complete) {
    const item = currentPuzzleItem();
    liveRegion.textContent = `أحسنت، اكتمل ${puzzleSymbol(item)}، ${puzzleLabel(item)}`;
    window.setTimeout(() => speakLearning(item), 80);
  } else {
    liveRegion.textContent = `تم تركيب القطعة ${piece + 1}`;
  }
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
  app.querySelectorAll("[data-lesson]").forEach(button => button.addEventListener("click", () => {
    state.lesson = button.dataset.lesson;
    if (state.lesson === "puzzle") resetPuzzle();
    render();
    app.focus();
  }));
  app.querySelectorAll("[data-puzzle-type]").forEach(button => button.addEventListener("click", () => {
    state.puzzleType = button.dataset.puzzleType;
    state.puzzleIndex = 0;
    resetPuzzle();
    render();
  }));
  app.querySelectorAll("[data-puzzle-piece]").forEach(button => {
    button.addEventListener("click", () => {
      state.puzzleSelected = Number(button.dataset.puzzlePiece);
      render();
      app.querySelector(`[data-puzzle-slot="${state.puzzleSelected}"]`)?.focus();
    });
    button.addEventListener("dragstart", event => {
      event.dataTransfer?.setData("text/plain", button.dataset.puzzlePiece);
      if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
    });
  });
  app.querySelectorAll("[data-puzzle-slot]").forEach(slot => {
    slot.addEventListener("click", () => {
      if (state.puzzleSelected === null) {
        liveRegion.textContent = "اختر قطعة أولا";
        showToast("اختر قطعة البازل أولًا");
        return;
      }
      placePuzzlePiece(state.puzzleSelected, Number(slot.dataset.puzzleSlot));
    });
    slot.addEventListener("dragover", event => event.preventDefault());
    slot.addEventListener("drop", event => {
      event.preventDefault();
      const piece = Number(event.dataTransfer?.getData("text/plain"));
      if (Number.isInteger(piece)) placePuzzlePiece(piece, Number(slot.dataset.puzzleSlot));
    });
  });
  app.querySelector("[data-action='puzzle-reset']")?.addEventListener("click", () => {
    resetPuzzle();
    render();
  });
  app.querySelector("[data-action='puzzle-help']")?.addEventListener("click", () => {
    const piece = [0, 1, 2, 3].find(value => !state.puzzlePlaced.includes(value));
    if (piece !== undefined) placePuzzlePiece(piece, piece, true);
  });
  app.querySelector("[data-action='puzzle-next']")?.addEventListener("click", () => changePuzzle(1));
  app.querySelectorAll("[data-learning-id]").forEach(button => button.addEventListener("click", () => {
    const collection = state.lesson === "arabic" ? arabicLessons : state.lesson === "english" ? englishLessons : numberWords;
    const item = collection.find(entry => entry.id === button.dataset.learningId);
    if (!item) return;
    app.querySelectorAll(".learning-card.is-speaking").forEach(card => card.classList.remove("is-speaking"));
    button.classList.add("is-speaking");
    window.setTimeout(() => button.classList.remove("is-speaking"), 900);
    speakLearning(item);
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
  if (APPROVED_VOICE_READY && state.settings.parentVoice) speak(message.phrase, true, message.cardId);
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
document.getElementById("repeatVoice")?.addEventListener("click", () => speak(lastSpoken.text, true, lastSpoken.cardId));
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
  const mode = new URLSearchParams(location.search).get("mode");
  state.mode = ["child", "learn", "parent"].includes(mode) ? mode : "child";
  render();
});

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js?v=6").catch(() => {});
if (APPROVED_VOICE_READY) window.speechSynthesis?.getVoices?.();
render();

