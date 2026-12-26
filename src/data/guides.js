// Sights are fixed. Meals and prayer stops are picked from our own listings
// near each sight, so they follow the visitor's halal rules.
const sight = (name, lat, lng, note, more) => ({ name, note, coords: { lat, lng }, ...more });

export const GUIDES = [
  {
    id: "tokyo",
    title: "One day in Tokyo",
    summary: "Old Tokyo in the morning, then across to Shibuya for the evening.",
    sights: [
      sight("Senso-ji, Asakusa", 35.7148, 139.7967, "Tokyo's oldest temple. Go before 9:00, when the shopping street is still quiet."),
      sight("Ueno Park", 35.7156, 139.7731, "Museums, a large pond and plenty of shade."),
      sight("Shibuya Crossing", 35.6595, 139.7005, "Busiest after dark, when every screen is lit."),
    ],
  },
  {
    id: "kyoto",
    title: "One day in Kyoto",
    summary: "Shrine gates early, temples in the afternoon.",
    sights: [
      sight("Fushimi Inari", 34.9671, 135.7727, "Thousands of red gates up a wooded hill. The crowds thin out as you climb."),
      sight("Kiyomizu-dera", 34.9949, 135.785, "A wooden terrace above the city, with old lanes on the walk down."),
      sight("Kinkaku-ji", 35.0394, 135.7292, "The Golden Pavilion. Late afternoon light suits it best.", { beforeDark: true }),
    ],
  },
  {
    id: "osaka",
    title: "One day in Osaka",
    summary: "The castle first, then the bright streets of the south.",
    sights: [
      sight("Osaka Castle", 34.6873, 135.5262, "Walk the moat and park, then go up the main tower."),
      sight("Shinsekai", 34.6525, 135.5063, "Retro streets around Tsutenkaku Tower."),
      sight("Dotonbori", 34.6687, 135.5013, "Canal, neon and street food stalls. Many stalls cook with pork, so check first."),
    ],
  },
  {
    id: "seoul",
    title: "One day in Seoul",
    summary: "Palaces in the morning, Itaewon for food and prayer, the tower at sunset.",
    sights: [
      sight("Gyeongbokgung Palace", 37.5796, 126.977, "The largest of Seoul's royal palaces. It closes on Tuesdays."),
      sight("Itaewon", 37.5345, 126.9946, "The lanes around Seoul Central Masjid have the city's widest choice of halal food."),
      sight("N Seoul Tower", 37.5512, 126.9882, "City views from Namsan hill. Take the cable car or a bus up."),
    ],
  },
  {
    id: "busan",
    title: "One day in Busan",
    summary: "Painted lanes, the fish market and a beach evening.",
    sights: [
      sight("Gamcheon Culture Village", 35.0975, 129.0106, "Bright houses stacked up a hillside. Wear good shoes."),
      sight("Jagalchi Market", 35.0967, 129.0305, "Korea's best known seafood market."),
      sight("Haeundae Beach", 35.1587, 129.1604, "A long city beach, good for an evening walk."),
    ],
  },
  {
    id: "toronto",
    title: "One day in Toronto",
    summary: "Museum, market and lakefront.",
    sights: [
      sight("Royal Ontario Museum", 43.6677, -79.3948, "Natural history and world cultures under one roof."),
      sight("St. Lawrence Market", 43.6487, -79.3716, "Food hall and farmers' stalls. It usually closes on Mondays."),
      sight("CN Tower", 43.6426, -79.3871, "Go up just before sunset to see the city by day and by night."),
    ],
  },
];
