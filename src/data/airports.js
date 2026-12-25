// Only facts printed on the linked page. Add an airport when its own site, or
// another official one, says where the room is.
export const AIRPORTS_CHECKED = "25 December 2026";

export const AIRPORTS = [
  {
    code: "HND", name: "Tokyo Haneda", country: "jp", match: /haneda/i, coords: { lat: 35.549, lng: 139.784 },
    source: "https://tokyo-haneda.com/en/service/facilities/prayer_room.html", sourceName: "Haneda Airport",
    rooms: [
      ["Terminal 3", "3rd floor, before security. 2 rooms."],
      ["Terminal 2", "International area: 3rd floor before security, 2nd floor after security. 2 rooms each."],
      ["Terminal 1", "No prayer room."],
    ],
    note: "Rooms have washing facilities.",
  },
  {
    code: "NRT", name: "Tokyo Narita", country: "jp", match: /narita (international )?airport/i, coords: { lat: 35.772, lng: 140.393 },
    source: "https://www.narita-airport.jp/en/service/other/", sourceName: "Narita Airport",
    rooms: [["Terminals 1, 2 and 3", "Prayer rooms in every terminal. Check the airport map for the floor."]],
  },
  {
    code: "KIX", name: "Osaka Kansai", country: "jp", match: /kansai ?(international|kokusai)? ?airport|kansaikokusaiairport|senshukuko/i, coords: { lat: 34.432, lng: 135.23 },
    source: "https://www.kansai-airport.or.jp/en/service/other/prayer-room", sourceName: "Kansai Airport",
    rooms: [["Terminal 1", "3rd floor, and in the international gate area."]],
    note: "Prayer and washing areas are separate for men and women.",
  },
  {
    code: "ICN", name: "Seoul Incheon", country: "sk", match: /incheon international airport/i, coords: { lat: 37.449, lng: 126.451 },
    source: "https://eng-itour.incheon.go.kr/cmn/board/BBSMSTR_000000000080/3034bbsDetail.do", sourceName: "Incheon city tourism",
    rooms: [
      ["Terminal 1", "3rd floor duty-free area, and 4th floor on the east side of the boarding area."],
      ["Terminal 2", "2 prayer rooms. Ask an information desk for the location."],
    ],
  },
  {
    code: "YYZ", name: "Toronto Pearson", country: "cand", match: /pearson (international )?airport/i, coords: { lat: 43.677, lng: -79.631 },
    source: "https://www.torontopearson.com/en/at-the-airport/toronto-airport-services/prayer-room-t1-before-arrivals", sourceName: "Toronto Pearson",
    rooms: [
      ["Terminal 1", "Chapel open to all faiths. Level 1 Arrivals, before security."],
      ["Terminal 3", "Chapel open to all faiths. Level 1 Arrivals, before security."],
    ],
  },
];
