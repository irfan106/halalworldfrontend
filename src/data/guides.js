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
    id: "hiroshima",
    title: "One day in Hiroshima",
    summary: "The Peace Memorial Park first, then the castle and the covered streets.",
    sights: [
      sight("Peace Memorial Park", 34.3927, 132.4523, "The museum, the cenotaph and the A-Bomb Dome, all within a short walk."),
      sight("Hiroshima Castle", 34.4026, 132.4592, "Walk the moat and walls. The inside of the main tower is closed."),
      sight("Hondori", 34.3934, 132.461, "A covered shopping street. Okonomiyaki, the local dish, is often made with pork, so ask first."),
    ],
  },
  {
    id: "fukuoka",
    title: "One day in Fukuoka",
    summary: "Old Hakata in the morning, the lake after lunch, the sea at night.",
    sights: [
      sight("Kushida Shrine", 33.593, 130.4106, "Hakata's old shrine, in the middle of the city."),
      sight("Ohori Park", 33.586, 130.3764, "A flat 2 km path around a lake, with islands joined by bridges."),
      sight("Fukuoka Tower", 33.5933, 130.3515, "A tall glass tower beside the beach. The viewing deck stays open into the evening."),
    ],
  },
  {
    id: "sapporo",
    title: "One day in Sapporo",
    summary: "A leafy campus, the old clock tower, then the city lights from a mountain.",
    sights: [
      sight("Hokkaido University", 43.0706, 141.3436, "A wide green campus to walk through. The ginkgo trees turn gold around the end of October."),
      sight("Sapporo Clock Tower", 43.0626, 141.3536, "The city's old wooden clock tower. Odori Park is a short walk away."),
      sight("Mount Moiwa", 43.032, 141.3247, "A ropeway up to a view of the city lights. It stops in bad weather, and for maintenance in spring."),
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
    id: "jeju",
    title: "One day in Jeju",
    summary: "The crater in the east early, then back to Jeju City by the sea.",
    sights: [
      sight("Seongsan Ilchulbong", 33.4581, 126.9425, "A volcanic crater beside the sea, known for its sunrise. It usually closes on the first Monday of the month."),
      sight("Yongduam Rock", 33.5162, 126.5119, "Black lava in the shape of a dragon's head, with waves all around it."),
      sight("Dongmun Market", 33.5115, 126.526, "Fruit by day and food stalls at night. Black pork is common here, so ask first."),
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
  {
    id: "vancouver",
    title: "One day in Vancouver",
    summary: "The sea wall, a market on the water and old brick streets.",
    sights: [
      sight("Stanley Park", 49.3017, -123.1417, "Walk or cycle the sea wall, with mountains across the water."),
      sight("Granville Island", 49.2712, -123.134, "A public market and workshops by the water. In January the market closes on Mondays."),
      sight("Gastown", 49.2844, -123.1089, "Brick streets around a clock that whistles with steam."),
    ],
  },
  {
    id: "montreal",
    title: "One day in Montreal",
    summary: "Old Montreal, a market lunch and the view from the mountain.",
    sights: [
      sight("Notre-Dame Basilica", 45.5045, -73.5561, "A carved and painted church in Old Montreal. On Sundays, visits start in the afternoon."),
      sight("Jean-Talon Market", 45.5363, -73.6146, "Fruit, vegetables and cheese under one long roof, all year round."),
      sight("Mount Royal", 45.5039, -73.5874, "The Kondiaronk lookout has the whole city centre below it. Go up in time for sunset.", { beforeDark: true }),
    ],
  },
];
