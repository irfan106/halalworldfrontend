// Not additives, but words a halal shopper needs to notice, including how they
// appear on Japanese, Korean and French packaging, and the main ones in Spanish
// and German.
const BEEF = "Beef, not marked halal";
const CHICKEN = "Chicken, not marked halal";
const MEAT = "Meat, kind not given";
const GELATIN = "Gelatin, source not given";
const EMULSIFIER = "Emulsifier, source not given";
const SHORTENING = "Shortening, source not given";
const FAT = "Animal fat, kind not given";
const LARD = "Lard (pork fat)";
const SAKE = "Sake (rice wine)";
const VINEGAR = "Vinegar made from alcohol";
const MIRIN = "Mirin (rice wine)";

export const WARNING_WORDS = [
  // English
  ["pork", "Pork"], ["lard", LARD], ["bacon", "Bacon"], ["ham", "Ham"],
  ["wine", "Wine"], ["beer", "Beer"], ["rum", "Rum"], ["brandy", "Brandy"],
  ["alcohol", "Alcohol"], ["alcohol vinegar", VINEGAR], ["ethanol", "Alcohol"], ["mirin", MIRIN], ["sake", SAKE],
  ["beef", BEEF], ["tallow", BEEF], ["chicken", CHICKEN], ["chicken meat", CHICKEN], ["turkey", "Turkey, not marked halal"],
  ["meat", MEAT], ["shortening", SHORTENING], ["animal fat", FAT], ["sausage", MEAT], ["pepperoni", MEAT], ["salami", MEAT],
  // French
  ["porc", "Pork"], ["saindoux", LARD], ["lardons", "Bacon"], ["jambon", "Ham"],
  ["vin", "Wine"], ["bière", "Beer"], ["rhum", "Rum"], ["alcool", "Alcohol"], ["vinaigre d'alcool", VINEGAR], ["éthanol", "Alcohol"],
  ["boeuf", BEEF], ["bœuf", BEEF], ["poulet", CHICKEN], ["volaille", "Poultry, not marked halal"],
  ["graisse animale", FAT], ["viande", MEAT], ["saucisse", MEAT],
  // Spanish and German
  ["cerdo", "Pork"], ["tocino", "Bacon"], ["jamón", "Ham"], ["carne", MEAT], ["pollo", CHICKEN],
  ["vino", "Wine"], ["cerveza", "Beer"], ["gelatina", GELATIN],
  ["schweinefleisch", "Pork"], ["schwein", "Pork"], ["schweineschmalz", LARD], ["speck", "Bacon"],
  ["rindfleisch", BEEF], ["fleisch", MEAT], ["wein", "Wine"], ["bier", "Beer"], ["alkohol", "Alcohol"],
  // Japanese
  ["豚肉", "Pork"], ["豚脂", LARD], ["豚", "Pork"], ["ポーク", "Pork"], ["とんこつ", "Pork"],
  ["ラード", LARD], ["ベーコン", "Bacon"], ["ハム", "Ham"], ["ゼラチン", GELATIN],
  ["みりん", MIRIN], ["日本酒", SAKE], ["清酒", SAKE], ["料理酒", "Cooking alcohol"],
  ["ワイン", "Wine"], ["ビール", "Beer"], ["ラム酒", "Rum"], ["ブランデー", "Brandy"],
  ["洋酒", "Liquor"], ["アルコール", "Alcohol"], ["エタノール", "Alcohol"], ["酒精", "Alcohol"],
  ["乳化剤", EMULSIFIER], ["ショートニング", SHORTENING],
  ["牛肉", BEEF], ["牛脂", BEEF], ["ビーフ", BEEF], ["鶏肉", CHICKEN], ["鶏", CHICKEN], ["とり肉", CHICKEN], ["チキン", CHICKEN],
  ["ソーセージ", MEAT], ["肉", MEAT],
  // Korean
  ["돼지고기", "Pork"], ["돼지", "Pork"], ["돈육", "Pork"], ["돈지", LARD], ["라드", LARD],
  ["베이컨", "Bacon"], ["햄", "Ham"], ["젤라틴", GELATIN], ["와인", "Wine"], ["맥주", "Beer"],
  ["주정", "Alcohol"], ["알코올", "Alcohol"], ["알콜", "Alcohol"], ["에탄올", "Alcohol"],
  ["미림", MIRIN], ["맛술", "Cooking alcohol"], ["유화제", EMULSIFIER], ["쇼트닝", SHORTENING],
  ["소고기", BEEF], ["쇠고기", BEEF], ["우육", BEEF], ["우지", BEEF], ["비프", BEEF], ["사골", BEEF],
  ["닭고기", CHICKEN], ["계육", CHICKEN], ["치킨", CHICKEN], ["소시지", MEAT], ["고기", MEAT],
  // Also the Korean word for a fork, which cup noodles mention.
  ["포크", "Possibly pork"],
];

// Longer words that contain one of the above and mean something harmless: fruit
// pulp, fish, eggs, soy meat, sugar alcohols.
export const HARMLESS_WORDS = [
  "sugar alcohol", "sugar alcohols", "alcohol-free", "alcohol free", "non-alcoholic", "pork-free", "pork free",
  "vegetable shortening", "coconut meat", "fish meat", "crab meat", "sans alcool", "sans porc",
  // Gelatin from fish is halal: see the note on E441.
  "fish gelatin", "fish gelatine", "フィッシュゼラチン", "魚ゼラチン", "魚由来ゼラチン", "피쉬젤라틴", "피쉬 젤라틴", "어류젤라틴", "생선젤라틴",
  // Emulsifiers that name a plant.
  "乳化剤(大豆由来", "乳化剤（大豆由来", "乳化剤(植物由来", "乳化剤（植物由来", "유화제(대두",
  "果肉", "梅肉", "魚肉", "鶏卵", "河豚", "大豆ミート", "ノンアルコール", "콩고기", "무알코올", "무알콜", "햄버거",
];

// "Emulsifier" with nothing after it. When the label goes on to name one, such
// as "emulsifier (soy lecithin)", that name is what counts.
export const UNNAMED_EMULSIFIER = [
  /(^|[^\p{L}])(emulsifiers?|émulsifiants?|emulsifiants?)(?=\s*(?:[,.;)\]}、]|$))/giu,
  EMULSIFIER,
];

// Additives that need a second look, by the names Japanese and Korean packets
// use instead of a number.
export const LOCAL_ADDITIVES = [
  ["コチニール", "120"], ["カルミン", "120"], ["코치닐", "120"], ["카민", "120"],
  ["レシチン", "322"], ["레시틴", "322"],
  ["グリセリン脂肪酸エステル", "471"], ["글리세린지방산에스테르", "471"], ["글리세린지방산에스터", "471"],
  ["グリセリンエステル", "471"], ["グリセリン", "422"], ["글리세린", "422"],
  ["ショ糖脂肪酸エステル", "473"], ["자당지방산에스테르", "473"],
  ["ステアリン酸マグネシウム", "470b"], ["스테아린산마그네슘", "470b"],
  ["シェラック", "904"], ["セラック", "904"], ["쉘락", "904"], ["셀락", "904"],
  ["システイン", "920"], ["시스테인", "920"],
  ["イノシン酸ナトリウム", "631"], ["イノシン酸二ナトリウム", "631"], ["이노신산이나트륨", "631"],
  ["リボヌクレオチド二ナトリウム", "635"], ["리보뉴클레오티드이나트륨", "635"],
  ["プロピレングリコール", "1520"], ["프로필렌글리콜", "1520"], ["프로필렌글라이콜", "1520"],
];

// "Made in a factory that also handles pork" is not an ingredient. These only
// match the whole sentence, so pork in the ingredients stays haram.
export const SHARED_FACTORY = new RegExp(
  [
    // 이 제품은 돼지고기, 우유를 사용한 제품과 같은 제조시설에서 제조하고 있습니다
    "(?:이|본)\\s?제품은(?:(?!함유하|함유되|제품은)[^.。]){2,220}?제품과\\s*같은",
    "[가-힣]+\\s*혼입\\s?(?:가능|될|우려)",
    // 本品製造工場では豚肉を含む製品を生産しています
    "(?:本(?:品|製品|商品)?の?(?:製造|生産)?|(?:同じ|同一の?)(?:製造|生産)?)(?:工場|ライン|設備|施設)(?:では|は|で|にて)[^。]{0,160}?(?:製造|生産|使用|扱)",
    "本(?:品|製品|商品)は[^。]{0,120}?(?:製品|商品)と(?:共通|同じ|同一)",
    "may (?:also )?contain traces? of[^.;\\n]{0,160}",
    "(?:made|produced|manufactured|processed|packed|packaged) (?:in|on) (?:an? |the )?(?:same |shared )?(?:facility|factory|plant|site|line|equipment)[^.;\\n]{0,160}",
    "peut contenir des traces? d[^.;\\n]{0,160}",
    "(?:fabriqué|produit|élaboré)e?s? dans (?:un|une) (?:atelier|usine|établissement)[^.;\\n]{0,160}",
  ].join("|"),
  "giu"
);

const OTHER_SCRIPTS = /[\u0370-\u052f\u0590-\u06ff\u0900-\u0dff\u0e00-\u0e7f]/g;
const OTHER_LANGUAGES =
  /(^|[^\p{L}])(zucker|salz|mehl|wasser|weizenmehl|azúcar|aceite|harina|agua|zucchero|farina|acqua|olio|açúcar|farinha|água|suiker|zout|bloem|socker|vatten|vetemjöl|cukier|sól|mąka|şeker|tuz|garam|gula|đường)(?![\p{L}])/giu;

// True when most of a label may be in a language we have few words for, so
// finding nothing says nothing.
export const isOtherLanguage = (text) => {
  if ((text.match(OTHER_SCRIPTS) || []).length > 9) return true;
  // Chinese: many characters, and none that only Japanese or Korean use.
  if (!/[\u3040-\u30ff\uac00-\ud7af]/.test(text) && (text.match(/[\u4e00-\u9fff]/g) || []).length > 14) return true;
  return new Set((text.match(OTHER_LANGUAGES) || []).map((word) => word.toLowerCase())).size > 1;
};
