// Cities, and districts of the biggest ones, with pages of their own:
// /restaurants/jp/nagoya. The API only knows the prefecture or province, so the
// town is read from the address. Listed are towns with at least three
// restaurants or three places to pray.
// Each town: "Name", or "Name=words to look for in the address".
const TOWNS_BY_AREA = {
  jp: {
    Aichi: ["Nagoya"],
    Chiba: ["Makuhari=Mihama|Makuhari", "Matsudo", "Narita"],
    Gifu: ["Takayama", "Hida=Hida-shi|Hida City|Furukawa"],
    Gunma: ["Isesaki", "Maebashi"],
    Hiroshima: ["Miyajima", "Hatsukaichi"],
    Hokkaido: ["Sapporo", "Obihiro", "Asahikawa", "Niseko=Niseko|Kutchan|Abuta"],
    Hyogo: ["Kobe", "Himeji", "Awaji"],
    Ibaraki: ["Mito", "Tsuchiura"],
    Ishikawa: ["Komatsu"],
    Kanagawa: ["Yokohama", "Kamakura", "Kawasaki", "Odawara", "Ebina"],
    Kyoto: ["Arashiyama=Arashiyama|Saga\\w*", "Higashiyama"],
    Miyagi: ["Sendai"],
    Oita: ["Beppu"],
    Okinawa: ["Naha", "Nago"],
    Osaka: ["Umeda", "Namba=Namba|Nanba|D[oō]tonbori|Dotombori", "Shinsaibashi=Shinsaibashi|Higashishinsaibashi", "Izumisano"],
    Saitama: ["Kawagoe", "Yashio"],
    Shizuoka: ["Hamamatsu"],
    Tochigi: ["Nikko", "Utsunomiya", "Sano"],
    Tokyo: [
      "Shin-Okubo=\\w*Okubo|Hyakunin\\w*",
      "Asakusa=Asakusa|Kaminarimon",
      "Ueno",
      "Akihabara=Akihabara|Sotokanda",
      "Harajuku=Harajuku|Jingumae",
      "Odaiba=Odaiba|Daiba|Aomi",
      "Ikebukuro=\\w*Ikebukuro",
      "Ginza",
      "Roppongi",
      "Akasaka",
      "Nihonbashi=Nihonbashi|Nihombashi",
      "Marunouchi",
      "Takadanobaba",
      "Kichijoji",
      "Shinjuku=\\w*Shinjuku",
      "Shibuya",
      "Shinagawa",
      "Setagaya",
      "Kanda=\\w*-?Kanda",
      "Aoyama=\\w*-?Aoyama",
      "Hiroo=\\w*-?Hiroo",
      "Jiyugaoka",
      "Meguro",
      "Nakano",
      "Suginami",
      "Sumida",
    ],
    Yamanashi: ["Fujikawaguchiko=Fujikawaguchiko|Kawaguchiko", "Fujiyoshida"],
  },
  sk: {
    Busan: ["Haeundae", "Gwangalli=Gwangan\\w*|Suyeong"],
    Daegu: ["Dalseong", "Suseong"],
    "Gangwon-do": ["Chuncheon", "Gangneung", "Wonju", "Jeongseon"],
    "Gyeonggi-do": ["Suwon", "Ansan", "Seongnam", "Gapyeong", "Gimpo", "Hwaseong"],
    "Gyeongsangbuk-do": ["Andong", "Gyeongju", "Gyeongsan"],
    "Gyeongsangnam-do": ["Changwon", "Gimhae"],
    Incheon: ["Yeonsu"],
    "Jeju-do": ["Jeju City=Jeju-si", "Seogwipo"],
    "Jeollabuk-do": ["Jeonju", "Namwon", "Gunsan"],
    "Jeollanam-do": ["Suncheon", "Yeosu"],
    Seoul: [
      "Itaewon=Itaewon\\w*|Usadan|Bogwang\\w*",
      "Myeongdong=Myeong-?dong\\w*",
      "Yongsan",
      "Jongno",
      "Gangnam",
      "Mapo",
      "Songpa",
      "Seodaemun",
      "Yeongdeungpo",
      "Gangseo",
    ],
  },
  cand: {
    Alberta: ["Calgary", "Edmonton"],
    "British Columbia": ["Burnaby", "Richmond", "Surrey", "Vancouver"],
    Manitoba: ["Winnipeg"],
    "Nova Scotia": ["Halifax"],
    Ontario: [
      "East York",
      "Etobicoke",
      "North York",
      "Scarborough",
      "Toronto=Toronto|East York|Etobicoke|North York|Scarborough",
      "Ajax",
      "Brampton",
      "Cambridge",
      "Chatham",
      "Cornwall",
      "Guelph",
      "Hamilton=Hamilton|Stoney Creek|Waterdown",
      "Kitchener",
      "London",
      "Markham",
      "Milton",
      "Mississauga",
      "Niagara Falls",
      "Oshawa",
      "Ottawa=Ottawa|Orleans",
      "Vaughan=Vaughan|Woodbridge",
      "Waterloo",
      "Windsor",
    ],
    Quebec: ["Laval", "Montreal=Montr[eé]al|Saint-Laurent"],
    Saskatchewan: ["Regina", "Saskatoon"],
  },
};

// Districts are named with their city: "Asakusa, Tokyo".
const CITIES_WITH_DISTRICTS = ["Tokyo", "Osaka", "Kyoto", "Seoul", "Busan", "Incheon", "Daegu"];
// These are towns of their own, although their area is named like a city.
const NOT_DISTRICTS = ["Izumisano"];

export const TOWNS = Object.fromEntries(
  Object.entries(TOWNS_BY_AREA).map(([country, areas]) => [
    country,
    Object.entries(areas).flatMap(([area, towns]) =>
      towns.map((town) => {
        const [name, words = name] = town.split("=");
        return {
          name,
          area,
          isDistrict: CITIES_WITH_DISTRICTS.includes(area) && !NOT_DISTRICTS.includes(name),
          // Canadian streets are named after towns too ("12 London Road, Sarnia"),
          // so there the town has to stand between commas. Lookbehind would be
          // simpler, but Safari before 16.4 can't read it.
          pattern:
            country === "cand"
              ? new RegExp(`(^|, *)(${words})(?=,)`, "iu")
              : new RegExp(`(^|[^\\p{L}])(${words})(?!\\p{L})`, "iu"),
        };
      })
    ),
  ])
);
