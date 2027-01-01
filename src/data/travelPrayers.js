// What each school says about prayer on a journey. Every line comes from the
// page it links to, read on 2027-01-01. Where sources of one school differ, the
// text says so. Nothing here is this site's own ruling.
const SOURCES = {
  askimam: ["Askimam, South Africa", "https://islamqa.org/hanafi/askimam/12819/is-it-permissible-to-join-two-salaats-like-duhr-with-asr-and-magrib-with-isha-when-a-person-is-travelling-do-any-of-the-madhabs-allows-this/"],
  themufti: ["TheMufti.com, South Africa", "https://islamqa.org/hanafi/themufti/152610/laws-of-a-traveller-musaafir/"],
  jordanDistance: ["Jordan's Iftaa Department", "https://islamqa.org/shafii/darul-iftaa-jordan/225988/for-how-long-is-a-traveler-allowed-to-shorten-and-combine-prayers/"],
  jordanCombine: ["Jordan's Iftaa Department", "https://islamqa.org/shafii/darul-iftaa-jordan/226509/shortening-and-combining-prayers-during-travel/"],
  nsour: ["Shaykh Rami Nsour, SeekersGuidance", "https://islamqa.org/maliki/seekersguidance-maliki/85244/the-travelers-prayer-mixing-madhabs-and-maliki-reference-works/"],
  burud: ["Islam Q&A, answer 84", "https://islamqa.info/en/answers/84/minimum-distance-for-shortening-prayer"],
  majority: ["Islam Q&A, answer 38079", "https://islamqa.info/en/answers/38079/the-distance-that-permits-shortening-prayers"],
  days: ["Islam Q&A, answer 470854", "https://islamqa.info/en/answers/470854"],
  hanbali: ["Hanbali Disciples", "https://islamqa.org/hanbali/hanbalidisciples/154045/what-are-the-exact-conditions-to-combine-and-shorten-your-prayers-when-traveling/"],
  sistani: ["Ayatollah Sistani's office", "https://www.sistani.org/english/book/26890/8506/"],
  dilp: ["Al-Islam.org", "https://al-islam.org/articles/laws-and-practices-why-do-shiah-combine-prayers"],
};

const rule = (answer, text, ...sources) => ({ answer, text, sources: sources.map((id) => SOURCES[id]) });

export const SCHOOLS = [
  {
    id: "hanafi",
    name: "Hanafi",
    distance: rule("About 78 km", "48 miles or more, from the edge of your town. Some Hanafi scholars use a longer mile, which makes it about 89 km.", "themufti", "askimam"),
    stay: rule("Under 15 days", "In one place. If you plan to stay 15 days or more, pray in full once you arrive.", "themufti"),
    shorten: rule("Required", "A traveller prays two instead of four.", "askimam"),
    combine: rule("Not on a journey", "Each prayer is prayed in its own time.", "askimam"),
    combines: false,
    example: "You'd shorten in both cities, because each stay is under 15 days. You'd pray each prayer in its own time.",
  },
  {
    id: "maliki",
    name: "Maliki",
    distance: rule("About 80 to 89 km", "Four burud, an old measure. Scholars turn it into kilometres in different ways.", "majority", "burud"),
    stay: rule("Under 4 full days", "In one place. The days you arrive and leave don't count.", "days"),
    shorten: rule("Strongly advised", "A firm sunnah of the Prophet, peace be upon him.", "nsour"),
    combine: rule("Only on the road", "While you're on the way, not while you're staying somewhere.", "nsour"),
    combines: true,
    example: "You'd pray in full in Tokyo, because the stay is longer than four full days. You'd shorten on the way and in Kyoto, and combine only on the way.",
  },
  {
    id: "shafii",
    name: "Shafi'i",
    distance: rule("About 81 km", "From your home town, for a trip with a permitted purpose.", "jordanDistance"),
    stay: rule("Under 4 full days", "In one place. The days you arrive and leave don't count.", "jordanDistance"),
    shorten: rule("Allowed", "You may shorten once you've left home.", "jordanCombine"),
    combine: rule("Allowed", "On any journey where you may shorten.", "jordanCombine"),
    combines: true,
    example: "You'd pray in full in Tokyo, because the stay is longer than four full days. You could shorten and combine on the way and in Kyoto.",
  },
  {
    id: "hanbali",
    name: "Hanbali",
    distance: rule("About 80 km", "Measured from the last homes of your town.", "hanbali"),
    stay: rule("Up to 4 days", "In one place. Here the days you arrive and leave do count.", "hanbali", "days"),
    shorten: rule("Recommended", "Praying in full isn't disliked.", "hanbali"),
    combine: rule("Allowed", "Though it's better to pray each one in its own time.", "hanbali"),
    combines: true,
    example: "You'd pray in full in Tokyo, because the stay is longer than four days. You'd shorten on the way and in Kyoto, where you're there on four days.",
  },
  {
    id: "jafari",
    name: "Ja'fari (Shia)",
    distance: rule("About 44 km", "One way, or there and back together.", "sistani"),
    stay: rule("Under 10 days", "In one place. After 30 days of not knowing when you'll leave, pray in full.", "sistani"),
    shorten: rule("Required", "In Makkah, Madinah, Kufa and at the shrine of Imam Husayn you can choose. People who travel often, such as drivers, pray in full.", "sistani"),
    combine: rule("Always allowed", "At home too, not only on a journey.", "dilp"),
    combines: true,
    example: "You'd shorten in both cities, because each stay is under 10 days. You could combine anywhere.",
  },
];

export const RULE_TITLES = [
  ["distance", "How far you travel"],
  ["stay", "How long you stay"],
  ["shorten", "Shortening"],
  ["combine", "Combining"],
];

// [name, units at home, units when shortened]
export const UNITS = [
  ["Fajr", 2, 2],
  ["Dhuhr", 4, 2],
  ["Asr", 4, 2],
  ["Maghrib", 3, 3],
  ["Isha", 4, 2],
];

export const PLANE_TIPS = [
  {
    title: "Stand if you can",
    text: "Standing is part of the prayer. If you can't, or the time would run out before you find a place to stand, you may sit.",
    source: ["Egypt's Dar al-Ifta", "https://dar-alifta.org/en/fatwa/details/7872/is-it-permissible-to-pray-in-planes"],
  },
  {
    title: "Face the Qibla",
    text: "If the screen doesn't show the direction, ask the crew. If you can't keep facing it, try to face it as you begin.",
    source: ["MuslimSG, Singapore", "https://muslim.sg/articles/how-to-pray-when-you-are-travelling-on-a-plane"],
  },
  {
    title: "Praying it again",
    text: "If you had to sit or couldn't face the Qibla, some scholars say to repeat the prayer after you land. Others say you don't need to.",
    source: ["MuslimSG, Singapore", "https://muslim.sg/articles/how-to-pray-when-you-are-travelling-on-a-plane"],
  },
];

export const ROOTS = [
  {
    title: "The Quran, 4:101",
    text: "There's no blame in shortening the prayer when you travel.",
    source: ["Read the verse", "https://quran.com/4/101"],
  },
  {
    title: "Sahih Muslim 686",
    text: "Asked whether this still holds in times of safety, the Prophet, peace be upon him, called it a charity from Allah and said to accept it.",
    source: ["Read the hadith", "https://quranx.com/hadith/Muslim/Reference/Hadith-686a/"],
  },
];

export const BEHIND_IMAM = [SOURCES.askimam, SOURCES.hanbali];
