import { t } from "./i18n";

export const COUNTRIES = {
  jp: {
    code: "jp",
    name: t("Japan"),
    englishName: "Japan",
    areaLabel: t("Prefecture"),
  },
  sk: {
    code: "sk",
    name: t("South Korea"),
    englishName: "South Korea",
    areaLabel: t("Province or city"),
  },
  cand: {
    code: "cand",
    name: t("Canada"),
    englishName: "Canada",
    areaLabel: t("Province"),
  },
};

export const COUNTRY_LIST = Object.values(COUNTRIES);
