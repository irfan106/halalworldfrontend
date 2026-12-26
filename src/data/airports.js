// Only facts printed on the linked page. Add an airport when its own site, or
// another official one, says where the room is.
export const AIRPORTS_CHECKED = "26 December 2026";

// Where a room is: before security anyone can use it, after it you need a
// boarding pass. Leave it out when the page doesn't say.
const before = (where) => ({ where, security: "before" });
const after = (where) => ({ where, security: "after" });
const spot = (where) => ({ where });

// "Tokyo Narita" -> "/trip/airports/tokyo-narita"
export const airportPath = ({ name }) => `/trip/airports/${name.toLowerCase().replace(/ /g, "-")}`;

// rooms: [terminal, short name for the board, places in it]
export const AIRPORTS = [
  {
    code: "HND", name: "Tokyo Haneda", country: "jp", match: /haneda/i, coords: { lat: 35.549, lng: 139.784 },
    source: "https://tokyo-haneda.com/en/service/facilities/prayer_room.html", sourceName: "Haneda Airport",
    rooms: [
      ["Terminal 3", "T3", [before("Departure lobby, 3rd floor. 2 rooms.")]],
      ["Terminal 2", "T2", [before("International, 3rd floor. 2 rooms."), after("International, 2nd floor. 2 rooms.")]],
      ["Terminal 1", "T1", []],
    ],
    note: "The rooms have a place to wash.",
  },
  {
    code: "NRT", name: "Tokyo Narita", country: "jp", match: /narita (international )?airport/i, coords: { lat: 35.772, lng: 140.393 },
    source: "https://www.narita-airport.jp/en/service/other/prayer/", sourceName: "Narita Airport",
    rooms: [
      ["Terminal 1", "T1", [before("Central Building, 3rd floor."), after("Central Building, 2nd floor, international flights.")]],
      ["Terminal 2", "T2", [before("Main Building, 1st floor."), after("Main Building, 1st floor, international flights.")]],
      ["Terminal 3", "T3", [before("Main Building, 2nd floor."), after("Main Building, 3rd floor, international flights.")]],
    ],
  },
  {
    code: "KIX", name: "Osaka Kansai", country: "jp", match: /kansai ?(international|kokusai)? ?airport|kansaikokusaiairport|senshukuko/i, coords: { lat: 34.432, lng: 135.23 },
    source: "https://www.kansai-airport.or.jp/en/service/other/prayer-room", sourceName: "Kansai Airport",
    rooms: [["Terminal 1", "T1", [spot("3rd floor."), after("International gate area.")]]],
    note: "Prayer and washing areas are separate for men and women.",
  },
  {
    code: "NGO", name: "Nagoya Chubu", country: "jp", match: /centrair/i, coords: { lat: 34.858, lng: 136.805 },
    source: "https://www.centrair.jp/en/service/prayer-room.html", sourceName: "Centrair",
    rooms: [["Terminal 1", "T1", [before("Arrivals lobby, 2nd floor."), after("International departures, 3rd floor. Closed during late-night flights.")]]],
    note: "Men and women have separate sections. You don't need to book.",
  },
  {
    code: "FUK", name: "Fukuoka", country: "jp", match: /fukuoka (international )?airport(?! line)/i, coords: { lat: 33.585, lng: 130.451 },
    source: "https://www.fukuoka-airport.jp/en/service/place-of-worship01.html", sourceName: "Fukuoka Airport",
    rooms: [["International terminal", "Intl", [before("4th floor.")]]],
    note: "The place to wash is in front of the room.",
  },
  {
    code: "CTS", name: "Sapporo New Chitose", country: "jp", match: /chitose airport|chitse airport/i, coords: { lat: 42.775, lng: 141.692 },
    source: "https://www.hokkaido-airports.com/rd_newchitose/en/service/other/chapel/", sourceName: "New Chitose Airport",
    rooms: [["International terminal", "Intl", [spot("2nd floor.")]]],
    note: "Separate rooms for men and women, each with a small place to wash.",
  },
  {
    code: "SDJ", name: "Sendai", country: "jp", match: /sendai (international )?airport/i, coords: { lat: 38.14, lng: 140.917 },
    source: "https://www.sendai-airport.co.jp/global/faq/service.html", sourceName: "Sendai Airport",
    rooms: [["International departures", "Intl", [spot("Departure lobby, 2nd floor.")]]],
    note: "Open to people of any religion.",
  },
  {
    code: "ICN", name: "Seoul Incheon", country: "sk", match: /incheon international airport/i, coords: { lat: 37.449, lng: 126.451 },
    source: "https://www.airport.kr/ap_en/1546/subview.do", sourceName: "Incheon Airport",
    rooms: [
      ["Terminal 1", "T1", [after("3rd floor, near Gate 24."), after("4th floor, West Transfer lounge.")]],
      ["Terminal 2", "T2", [after("3rd floor, near Gate 231."), after("3rd floor, near Gate 268.")]],
      ["Concourse", "", [after("4th floor, east side.")]],
    ],
  },
  {
    code: "PUS", name: "Busan Gimhae", country: "sk", area: "Busan", match: /gimhae (international )?airport/i, coords: { lat: 35.179, lng: 128.938 },
    source: "https://vr.visitkorea.or.kr/enu/theme/alam/pdf/Status_of_Prayer_Room_in_Korea(2024.12).pdf", sourceName: "Korea Tourism Organization",
    rooms: [["Passenger terminal", "", [spot("3rd floor.")]]],
    note: "Has a Quran, prayer mats, a qibla sign and a place to wash.",
  },
  {
    code: "CJU", name: "Jeju", country: "sk", match: /jeju (international )?airport/i, coords: { lat: 33.507, lng: 126.493 },
    source: "https://vr.visitkorea.or.kr/enu/theme/alam/pdf/Status_of_Prayer_Room_in_Korea(2024.12).pdf", sourceName: "Korea Tourism Organization",
    rooms: [["Passenger terminal", "", [spot("Ask an information desk for the floor.")]]],
    note: "Has prayer mats and a qibla sign, but no place to wash.",
  },
  {
    code: "YYZ", name: "Toronto Pearson", country: "cand", area: "Ontario", match: /pearson (international )?airport/i, coords: { lat: 43.677, lng: -79.631 },
    source: "https://www.torontopearson.com/en/at-the-airport/toronto-airport-services/prayer-room-t1-before-arrivals", sourceName: "Toronto Pearson",
    rooms: [
      ["Terminal 1", "T1", [before("Chapel, Level 1 Arrivals.")]],
      ["Terminal 3", "T3", [before("Chapel, Level 1 Arrivals.")]],
    ],
    note: "The chapels are open to all faiths and also hold Christian services.",
  },
  {
    code: "YVR", name: "Vancouver", country: "cand", area: "British Columbia", match: /vancouver (international )?airport/i, coords: { lat: 49.195, lng: -123.179 },
    source: "https://www.yvr.ca/en/passengers/navigate-yvr/chapel", sourceName: "Vancouver Airport",
    rooms: [["International terminal", "Intl", [before("Chapel and prayer room, Level 2 Arrivals.")]]],
  },
  {
    code: "YUL", name: "Montreal Trudeau", country: "cand", area: "Quebec", match: /trudeau (international )?airport/i, coords: { lat: 45.458, lng: -73.75 },
    source: "https://yulsatisfaction.admtl.com/hc/en-ca/articles/360001356018-Is-there-a-place-of-prayer-or-meditation", sourceName: "Montreal Airport",
    rooms: [["Main terminal", "", [spot("Reflection room, level SS2, near the Biron Health Centre.")]]],
    note: "Open to everyone, whatever their faith.",
  },
];
