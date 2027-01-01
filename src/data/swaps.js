// What to cook with instead. Every swap and amount comes from the page linked
// beside it; "watch" says what can still go wrong.
const MUIS = ["Muslim.Sg (MUIS, Singapore)", "https://muslim.sg/articles/is-mirin-halal"];
const MIRIN_COOK = ["Bite My Bun", "https://www.bitemybun.com/mirin-substitute/"];
const SAKE_COOK = ["Bite My Bun", "https://www.bitemybun.com/best-sake-substitute/"];
const WINE_COOK = ["America's Test Kitchen", "https://www.americastestkitchen.com/how-tos/5530-how-to-substitute-for-wine"];
const WINE_JUICE = ["Healthline", "https://www.healthline.com/nutrition/wine-substitutes"];
const BAKING = ["My Halal Kitchen", "https://myhalalkitchen.com/halal-substitutes-for-alcohol-in-baking/"];
const PORK = ["My Halal Kitchen", "https://myhalalkitchen.com/halal-substitutes-for-pork/"];
const VANILLA = ["Darul Ifta Birmingham", "https://daruliftabirmingham.co.uk/is-vanilla-extract-permitted-in-islam/"];
const AGAR = ["Cape Crystal Brands", "https://www.capecrystalbrands.com/pages/faq-how-do-i-substitute-agar-powder-for-gelatin-ratio-usage-guide"];
const AGAR_TEST = ["America's Test Kitchen", "https://www.americastestkitchen.com/how-tos/6164-substituting-agar-agar-for-gelatin"];
const LARD = ["Healthline", "https://www.healthline.com/nutrition/lard-substitute"];
const LARD_TOO = ["Chef's Pencil", "https://www.chefspencil.com/substitutes-for-lard/"];
const SOY = ["Halal MUI (LPPOM, Indonesia)", "https://halalmui.org/en/potentially-contains-alcohol-is-shoyu-halal/"];

export const SWAP_GROUPS = [
  { key: "alcohol", title: "Cooking alcohol" },
  { key: "baking", title: "Baking and desserts" },
  { key: "pork", title: "Pork" },
];

const HALAL_MEAT = "Turkey, beef and lamb need to be halal too. Look for a certification mark.";

export const SWAPS = [
  {
    id: "mirin",
    group: "alcohol",
    name: "Mirin",
    why: "Real mirin is about 14% alcohol.",
    uses: [
      ["Something sweet and rice vinegar", "For 1 tablespoon: 1 tablespoon of brown sugar, honey or maple syrup, and 1 tablespoon of alcohol-free rice vinegar."],
      ["White grape or apple juice", "Sweet and mild, for sauces and glazes."],
      ["Halal-certified mirin-style seasoning", "Seasoning sold for the same dishes, with a halal mark."],
    ],
    watch: "Some bottles sold as aji-mirin still hold a little alcohol.",
    sources: [MUIS, MIRIN_COOK],
  },
  {
    id: "sake",
    group: "alcohol",
    name: "Cooking sake",
    why: "Sake is rice wine, also when it's sold for cooking.",
    uses: [
      ["Rice vinegar and water", "1 tablespoon of rice vinegar in 3 tablespoons of water. It's sharper than sake, so start with less."],
      ["White grape juice", "About as much as the recipe has sake. It's sweeter and plainer."],
    ],
    watch: "Kombucha is often suggested, but it has a little alcohol.",
    sources: [SAKE_COOK],
  },
  {
    id: "wine",
    group: "alcohol",
    name: "Wine in sauces and soups",
    why: "Red, white and Marsala are all wine.",
    uses: [
      ["Broth and lemon juice", "For half a cup: half a cup of halal broth and 1 teaspoon of lemon juice. Stir it in just before serving."],
      ["Grape juice", "The same amount as the wine. It makes the dish sweeter."],
    ],
    watch: "Stock cubes and broth can hold pork, chicken or wine themselves.",
    sources: [WINE_COOK, WINE_JUICE],
  },
  {
    id: "soy-sauce",
    group: "alcohol",
    name: "Soy sauce with alcohol",
    why: "A little alcohol forms while soy sauce ferments. Indonesia's halal body accepts that, as long as nothing haram is added.",
    uses: [["Halal-certified soy sauce", "The mark covers what was added as well."]],
    watch: "A dish with halal soy sauce isn't halal once mirin or sake goes in.",
    sources: [SOY],
  },
  {
    id: "gelatin",
    group: "baking",
    name: "Gelatin",
    why: "Often from pork, and packets rarely say so.",
    uses: [
      ["Agar powder", "Start with about 1 teaspoon for 1 cup (240 ml), and boil it for a minute. It sets without a fridge."],
      ["Halal beef gelatin", "The same kind of gelatin, from halal beef."],
    ],
    watch: "Agar may not set with cream or milk, and brands differ in strength. Try a small cup first.",
    sources: [AGAR, AGAR_TEST, PORK],
  },
  {
    id: "vanilla",
    group: "baking",
    name: "Vanilla extract",
    why: "Vanilla beans soaked in alcohol, usually about 35%. Scholars differ on it.",
    uses: [
      ["Alcohol-free vanilla flavouring", "Use it like the extract."],
      ["Vanilla powder or a vanilla bean", "No alcohol at all."],
    ],
    watch: "Almond, lemon and orange extracts are often made with alcohol too.",
    sources: [VANILLA, BAKING],
  },
  {
    id: "rum",
    group: "baking",
    name: "Rum in cakes and desserts",
    why: "Also in rum raisin, tiramisu and many fruit cakes.",
    uses: [
      ["Blackstrap molasses", "Dark and a little bitter."],
      ["Coconut bakery emulsion", "A baking flavouring that isn't dissolved in alcohol."],
      ["Sugar syrup with vanilla", "To soak a cake. Use alcohol-free vanilla."],
    ],
    watch: "Rum flavouring can be made with alcohol. Read its label.",
    sources: [BAKING],
  },
  {
    id: "lard",
    group: "baking",
    name: "Lard",
    why: "Lard is pork fat.",
    uses: [
      ["Butter", "1¼ cups for every cup of lard."],
      ["Vegetable shortening", "The same amount as the lard."],
    ],
    watch: "Shortening can be made from animal fat. Look for \"vegetable\" on the packet.",
    sources: [LARD, LARD_TOO],
  },
  {
    id: "bacon",
    group: "pork",
    name: "Bacon",
    why: "Also lardons and pancetta.",
    uses: [
      ["Beef strips", "Also in place of lardons and pancetta."],
      ["Smoked turkey bacon", "Also in place of lardons."],
    ],
    watch: HALAL_MEAT,
    sources: [PORK],
  },
  {
    id: "ham",
    group: "pork",
    name: "Ham",
    why: "Also prosciutto.",
    uses: [
      ["Smoked turkey breast", "Slice it thin in place of prosciutto."],
      ["Turkey bacon", "Smoky and salty, for cooking."],
    ],
    watch: HALAL_MEAT,
    sources: [PORK],
  },
  {
    id: "sausage",
    group: "pork",
    name: "Sausage, chorizo and salami",
    why: "Usually pork, unless the packet says otherwise.",
    uses: [
      ["Sujuk or merguez", "Turkish and Moroccan sausages, with their own spices."],
      ["Beef sausage or beef salami", "Beef salami in place of pork salami, beef links in place of sausages."],
    ],
    watch: "Sausage skins can come from pork, also around beef. Look for a certification mark.",
    sources: [PORK],
  },
  {
    id: "pulled-pork",
    group: "pork",
    name: "Pulled pork and carnitas",
    why: "Slow-cooked pork, pulled apart.",
    uses: [["Lamb, beef or duck", "Cook it slowly with its fat, then pull it apart."]],
    watch: "Lamb, beef and duck need to be halal too. Look for a certification mark.",
    sources: [PORK],
  },
];

// The swap for something found on a label, by what the checker calls it.
const FINDINGS = [
  [/^mirin/i, "mirin"],
  [/^(sake|rice wine|cooking alcohol)/i, "sake"],
  [/\bwine$/i, "wine"],
  [/^rum\b/i, "rum"],
  [/^gelatin/i, "gelatin"],
  [/^lard/i, "lard"],
  [/^bacon/i, "bacon"],
  [/^ham\b/i, "ham"],
];
export const findSwap = (code, name = "") => {
  const [, id] = FINDINGS.find(([pattern]) => pattern.test(name)) || [];
  return SWAPS.find((swap) => swap.id === id);
};
