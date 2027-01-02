import { t } from "./i18n";

// The mosque list also holds prayer rooms in hotels, universities, shops and
// more. The database doesn't say which is which, so it is read from the name.
// The first pattern that fits wins: "University Hospital" is a hospital.
export const PRAYER_KINDS = [
  {
    key: "mosque",
    label: t("Mosques"),
    one: "mosque",
    many: "mosques",
    pattern: /mosque|masjid|camii|islam|muslim|musulman|darus|mus(a|ha|ho)lla|al-(hidaya|bukhari)/i,
  },
  { key: "hospital", label: t("Hospitals"), where: ["in a hospital", "in hospitals"], pattern: /hospital|medical center/i },
  { key: "airport", label: t("Airports"), where: ["at an airport", "at airports"], pattern: /airport/i },
  {
    key: "hotel",
    label: t("Hotels"),
    where: ["in a hotel", "in hotels"],
    pattern: /hotel|hyatt|hilton|mercure|oakwood|conrad|ibis |fraser place|shilla|holiday inn|paradise city/i,
  },
  { key: "shop", label: t("Shops, malls"), where: ["in a shop or mall", "in shops and malls"], pattern: /\bmall\b|outlet|laox|parco|don quijote|avenuel|coex/i },
  {
    key: "university",
    label: t("Universities"),
    where: ["at a university", "at universities"],
    pattern: /university|institute of .*technology|kaist|korea tech|students residence/i,
  },
  { key: "restaurant", label: t("Restaurants"), where: ["in a restaurant", "in restaurants"], pattern: /restaurant|saladin|bombay\s?gril|ilpumdang/i },
  {
    key: "sight",
    label: t("Sights, visitor centres"),
    where: ["at a sight or visitor centre", "at sights and visitor centres"],
    pattern: /\bpark\b|museum|tourist|folk village|tamna|best hill|ilchul land|namisum|lotteworld|taekwondo/i,
  },
  { key: "other", label: t("Other places"), where: ["in another place", "in other places"], pattern: /(?:)/ },
].map(({ where, ...kind }) => (where ? { ...kind, one: `prayer room ${where[0]}`, many: `prayer rooms ${where[1]}` } : kind));

// OpenStreetMap only lists places built or kept for worship, so one without a
// telling name is still a mosque.
export const prayerKind = ({ name, isWorship }) => {
  const kind = PRAYER_KINDS.find(({ pattern }) => pattern.test(name));
  return kind.key === "other" && isWorship ? PRAYER_KINDS[0] : kind;
};

// Mosques first, then the most common kinds, with "Other places" at the end.
export const countPrayerKinds = (places) => {
  const counts = {};
  places.forEach((place) => {
    const { key } = prayerKind(place);
    counts[key] = (counts[key] || 0) + 1;
  });
  const rank = ({ key }) => (key === "mosque" ? 0 : key === "other" ? 2 : 1);
  return PRAYER_KINDS.filter(({ key }) => counts[key])
    .map((kind) => ({ ...kind, count: counts[kind.key] }))
    .sort((a, b) => rank(a) - rank(b) || b.count - a.count);
};
