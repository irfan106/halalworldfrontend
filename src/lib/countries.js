import japan from "../assets/japan.jpg";
import southKorea from "../assets/south-korea.jpg";
import canada from "../assets/canada.jpg";

export const COUNTRIES = {
  jp: {
    code: "jp",
    name: "Japan",
    areaLabel: "Prefecture",
    photo: japan,
    photoAlt: "Chureito Pagoda and Mount Fuji in cherry blossom season",
    restaurants: "Over 900 restaurants",
    prayer: "100 mosques",
  },
  sk: {
    code: "sk",
    name: "South Korea",
    areaLabel: "Province or city",
    photo: southKorea,
    photoAlt: "Seoul at night with Lotte World Tower",
    restaurants: "Over 350 restaurants",
    prayer: "120 mosques and prayer rooms",
  },
  cand: {
    code: "cand",
    name: "Canada",
    areaLabel: "Province",
    photo: canada,
    photoAlt: "Toronto waterfront and the CN Tower",
    restaurants: "30 restaurants",
    prayer: "30 mosques",
  },
};

export const COUNTRY_LIST = Object.values(COUNTRIES);
