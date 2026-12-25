// Details the API doesn't hold yet, keyed by place id. Add a source for every
// entry. Leave a field out when you don't know it: the site then hides it.
//
// Restaurants: certificate: { by, date, url, source }
//              hours (same shape as in lib/hours.js) and hoursSource
// Mosques:     friday: { time, women, wudu, parking, source, sourceName, checked }
export const PLACE_DETAILS = {
  // The U-don, Kansai Airport
  "66093f53f0ba9b88a9b69425": {
    certificate: { by: "Malaysia Halal Consultation & Training Agency", date: "July 2013", source: "the restaurant's description" },
  },
  // Kappou Yama
  "66093f53f0ba9b88a9b694d6": {
    certificate: { by: "Japan Halal Foundation", source: "the restaurant's description" },
  },
  // Satoyu Mukashibanashi Yuzanso
  "66093f53f0ba9b88a9b69540": {
    certificate: { by: "Kyoto Halal Council", date: "April 2014", source: "the restaurant's description" },
  },
  // Komakishokudo, closed on Mondays
  "66093f53f0ba9b88a9b69355": {
    hours: [[[660, 1170]], [], [[660, 1170]], [[660, 1170]], [[660, 1170]], [[660, 1170]], [[660, 1170]]],
    hoursSource: "the restaurant's description",
  },
  // Tokyo Camii
  "6609713b7876d7722c80355c": {
    friday: { time: "13:00, call to prayer 12:30", source: "https://tokyocamii.org/", sourceName: "Tokyo Camii", checked: "25 December 2026" },
  },
  // Seoul Central Masjid
  "660971467876d7722c80361c": {
    friday: {
      time: "Around 13:00",
      women: "Separate area on the ground floor",
      parking: "On site, often full before 13:00",
      source: "https://www.koreajoongangdaily.com/lifestyle/first-we-pray-after-that-we-hang-out-a-stroll-along-itaewons-islamic-street-where-seouls-muslim-community-gathers/12873121",
      sourceName: "Korea JoongAng Daily",
      checked: "25 December 2026",
    },
  },
};
