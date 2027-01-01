import { COUNTRY_LIST } from "../../lib/countries";
import {
  AirportIcon,
  AskIcon,
  CalendarIcon,
  IngredientsIcon,
  MosqueIcon,
  PhoneAppIcon,
  PlanIcon,
  QiblaIcon,
  RamadanIcon,
  RestaurantIcon,
  ShopIcon,
  StoreIcon,
  TravelPrayerIcon,
  TripIcon,
  CityIcon,
} from "../icons";

const inEachCountry = (section) =>
  COUNTRY_LIST.map(({ code, name }) => [name, `/${section}/${code}`]);

// What a traveller comes for. Every item has the same parts, a
// line of text and a row of up to three links, so the panels stay even.
export const NAV_GROUPS = [
  {
    id: "eat",
    label: "Eat",
    items: [
      {
        title: "Restaurants",
        text: "What's certified and what's served.",
        to: "/restaurants",
        Icon: RestaurantIcon,
        links: inEachCountry("restaurants"),
      },
      {
        title: "Halal shops",
        text: "Groceries, butchers, supermarkets.",
        to: "/shops",
        Icon: ShopIcon,
        links: inEachCountry("shops"),
      },
      {
        title: "Ingredient checker",
        text: "Is it halal? Check the packet.",
        to: "/numbers",
        Icon: IngredientsIcon,
        links: [
          ["Labels", "/numbers#label"],
          ["E-numbers", "/numbers#additives"],
          ["Halal swaps", "/swaps"],
        ],
      },
    ],
  },
  {
    id: "pray",
    label: "Pray",
    items: [
      {
        title: "Mosques and prayer rooms",
        text: "Addresses and Friday prayer.",
        to: "/mosques",
        Icon: MosqueIcon,
        links: inEachCountry("mosques"),
      },
      {
        title: "Airport prayer rooms",
        text: "Which terminal, which floor.",
        to: "/trip/airports",
        Icon: AirportIcon,
        links: [
          ["Tokyo", "/trip/airports/tokyo-haneda"],
          ["Seoul", "/trip/airports/seoul-incheon"],
          ["Toronto", "/trip/airports/toronto-pearson"],
        ],
      },
      {
        title: "Ramadan times",
        text: "Suhoor and iftar, city by city.",
        to: "/trip/ramadan",
        Icon: RamadanIcon,
        links: [
          ["Tokyo", "/trip/ramadan?city=tokyo"],
          ["Seoul", "/trip/ramadan?city=seoul"],
          ["Toronto", "/trip/ramadan?city=toronto"],
        ],
      },
      {
        title: "Qibla compass",
        text: "Which way to face.",
        to: "/qibla",
        Icon: QiblaIcon,
        links: [
          ["Tokyo", "/qibla?city=tokyo"],
          ["Seoul", "/qibla?city=seoul"],
          ["Toronto", "/qibla?city=toronto"],
        ],
      },
      {
        title: "Praying while you travel",
        text: "Shortening and combining, by school.",
        to: "/travel-prayers",
        Icon: TravelPrayerIcon,
        links: [
          ["Hanafi", "/travel-prayers?school=hanafi"],
          ["Shafi'i", "/travel-prayers?school=shafii"],
          ["Maliki", "/travel-prayers?school=maliki"],
        ],
      },
      {
        title: "Prayer times for your calendar",
        text: "A file for your trip, no account.",
        to: "/prayer-calendar",
        Icon: CalendarIcon,
        links: [
          ["Five prayers", "/prayer-calendar?show=prayers"],
          ["Ramadan", "/prayer-calendar?show=ramadan"],
        ],
      },
    ],
  },
  {
    id: "travel",
    label: "Travel",
    items: [
      {
        title: "Food along your route",
        text: "Eat and pray at each stop.",
        to: "/trip/route",
        Icon: TripIcon,
        links: [
          ["Tokyo to Kyoto", "/trip/route?country=jp"],
          ["Seoul to Busan", "/trip/route?country=sk"],
        ],
      },
      {
        title: "City guides",
        text: "One day, meals and prayers planned.",
        to: "/trip",
        Icon: CityIcon,
        links: [
          ["Tokyo", "/trip/guides/tokyo"],
          ["Seoul", "/trip/guides/seoul"],
          ["Toronto", "/trip/guides/toronto"],
        ],
      },
      {
        title: "Convenience store guide",
        text: "What to look for on the label.",
        to: "/trip/convenience-stores",
        Icon: StoreIcon,
        links: [
          ["Japan", "/trip/convenience-stores?country=jp"],
          ["South Korea", "/trip/convenience-stores?country=sk"],
        ],
      },
      {
        title: "Questions for a restaurant",
        text: "Ask about pork, alcohol and broth.",
        to: "/trip/questions",
        Icon: AskIcon,
        links: [
          ["Japanese", "/trip/questions?country=jp"],
          ["Korean", "/trip/questions?country=sk"],
        ],
      },
      {
        title: "My trip plan",
        text: "Saved places in days, to share.",
        to: "/saved/trip-plan",
        Icon: PlanIcon,
        links: [
          ["Saved places", "/saved"],
          ["Shopping list", "/saved/shopping-list"],
        ],
      },
      {
        title: "On your phone",
        text: "From your home screen, without internet.",
        to: "/app",
        Icon: PhoneAppIcon,
        links: [
          ["iPhone", "/app#iphone"],
          ["Android", "/app#android"],
          ["Without internet", "/app#offline"],
        ],
      },
    ],
  },
];

const GROUP_BY_SECTION = { restaurants: "eat", shops: "eat", numbers: "eat", swaps: "eat", mosques: "pray", qibla: "pray", trip: "travel", app: "travel" };

export const groupForPath = (pathname) => {
  if (/^\/(trip\/(airports|ramadan)|travel-prayers|prayer-calendar)/.test(pathname)) return "pray";
  if (pathname.startsWith("/saved/trip-plan")) return "travel";
  return GROUP_BY_SECTION[pathname.split("/")[1]];
};
