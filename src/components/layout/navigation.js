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
import { t } from "../../lib/i18n";

const inEachCountry = (section) =>
  COUNTRY_LIST.map(({ code, name }) => [name, `/${section}/${code}`]);

// What a traveller comes for. Every item has the same parts, a
// line of text and a row of up to three links, so the panels stay even.
export const NAV_GROUPS = [
  {
    id: "eat",
    label: t("Eat"),
    items: [
      {
        title: t("Restaurants"),
        text: t("What's certified and what's served."),
        to: "/restaurants",
        Icon: RestaurantIcon,
        links: inEachCountry("restaurants"),
      },
      {
        title: t("Halal shops"),
        text: t("Groceries, butchers, supermarkets."),
        to: "/shops",
        Icon: ShopIcon,
        links: inEachCountry("shops"),
      },
      {
        title: t("Ingredient checker"),
        text: t("Is it halal? Check the packet."),
        to: "/numbers",
        Icon: IngredientsIcon,
        links: [
          [t("Labels"), "/numbers#label"],
          ["E-numbers", "/numbers#additives"],
          [t("Halal swaps"), "/swaps"],
        ],
      },
    ],
  },
  {
    id: "pray",
    label: t("Pray"),
    items: [
      {
        title: t("Mosques and prayer rooms"),
        text: t("Addresses and Friday prayer."),
        to: "/mosques",
        Icon: MosqueIcon,
        links: inEachCountry("mosques"),
      },
      {
        title: t("Airport prayer rooms"),
        text: t("Which terminal, which floor."),
        to: "/trip/airports",
        Icon: AirportIcon,
        links: [
          ["Tokyo", "/trip/airports/tokyo-haneda"],
          ["Seoul", "/trip/airports/seoul-incheon"],
          ["Toronto", "/trip/airports/toronto-pearson"],
        ],
      },
      {
        title: t("Ramadan times"),
        text: t("Suhoor and iftar, city by city."),
        to: "/trip/ramadan",
        Icon: RamadanIcon,
        links: [
          ["Tokyo", "/trip/ramadan?city=tokyo"],
          ["Seoul", "/trip/ramadan?city=seoul"],
          ["Toronto", "/trip/ramadan?city=toronto"],
        ],
      },
      {
        title: t("Qibla compass"),
        text: t("Which way to face."),
        to: "/qibla",
        Icon: QiblaIcon,
        links: [
          ["Tokyo", "/qibla?city=tokyo"],
          ["Seoul", "/qibla?city=seoul"],
          ["Toronto", "/qibla?city=toronto"],
        ],
      },
      {
        title: t("Praying while you travel"),
        text: t("Shortening and combining, by school."),
        to: "/travel-prayers",
        Icon: TravelPrayerIcon,
        links: [
          [t("Hanafi"), "/travel-prayers?school=hanafi"],
          [t("Shafi'i"), "/travel-prayers?school=shafii"],
          [t("Maliki"), "/travel-prayers?school=maliki"],
        ],
      },
      {
        title: t("Prayer times for your calendar"),
        text: t("A file for your trip, no account."),
        to: "/prayer-calendar",
        Icon: CalendarIcon,
        links: [
          [t("Five prayers"), "/prayer-calendar?show=prayers"],
          [t("Ramadan"), "/prayer-calendar?show=ramadan"],
        ],
      },
    ],
  },
  {
    id: "travel",
    label: t("Travel"),
    items: [
      {
        title: t("Food along your route"),
        text: t("Eat and pray at each stop."),
        to: "/trip/route",
        Icon: TripIcon,
        links: [
          [t("Tokyo to Kyoto"), "/trip/route?country=jp"],
          [t("Seoul to Busan"), "/trip/route?country=sk"],
        ],
      },
      {
        title: t("City guides"),
        text: t("One day, meals and prayers planned."),
        to: "/trip",
        Icon: CityIcon,
        links: [
          ["Tokyo", "/trip/guides/tokyo"],
          ["Seoul", "/trip/guides/seoul"],
          ["Toronto", "/trip/guides/toronto"],
        ],
      },
      {
        title: t("Convenience store guide"),
        text: t("What to look for on the label."),
        to: "/trip/convenience-stores",
        Icon: StoreIcon,
        links: [
          [t("Japan"), "/trip/convenience-stores?country=jp"],
          [t("South Korea"), "/trip/convenience-stores?country=sk"],
        ],
      },
      {
        title: t("Questions for a restaurant"),
        text: t("Ask about pork, alcohol and broth."),
        to: "/trip/questions",
        Icon: AskIcon,
        links: [
          [t("Japanese"), "/trip/questions?country=jp"],
          [t("Korean"), "/trip/questions?country=sk"],
        ],
      },
      {
        title: t("My trip plan"),
        text: t("Saved places in days, to share."),
        to: "/saved/trip-plan",
        Icon: PlanIcon,
        links: [
          [t("Saved places"), "/saved"],
          [t("Shopping list"), "/saved/shopping-list"],
        ],
      },
      {
        title: t("On your phone"),
        text: t("From your home screen, without internet."),
        to: "/app",
        Icon: PhoneAppIcon,
        links: [
          ["iPhone", "/app#iphone"],
          ["Android", "/app#android"],
          [t("Without internet"), "/app#offline"],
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
