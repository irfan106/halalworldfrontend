// The languages we know enough words in to trust an answer.
export const LANGUAGES_READ = "English, French, Japanese, Korean, Chinese, Thai, Malay and Indonesian";

// Not additives, but words a halal shopper needs to notice, in those languages,
// and the main ones in Spanish and German.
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
const TURKEY = "Turkey, not marked halal";
const DUCK = "Duck, not marked halal";
const LAMB = "Lamb or goat, not marked halal";
const LIQUOR = "Liquor";
const COOKING_ALCOHOL = "Cooking alcohol";
const COLLAGEN = "Collagen, source not given";

export const WARNING_WORDS = [
  // English
  ["pork", "Pork"], ["lard", LARD], ["bacon", "Bacon"], ["ham", "Ham"],
  ["wine", "Wine"], ["beer", "Beer"], ["rum", "Rum"], ["brandy", "Brandy"],
  ["alcohol", "Alcohol"], ["alcohol vinegar", VINEGAR], ["ethanol", "Alcohol"], ["mirin", MIRIN], ["sake", SAKE],
  ["beef", BEEF], ["tallow", BEEF], ["chicken", CHICKEN], ["chicken meat", CHICKEN], ["turkey", TURKEY],
  ["meat", MEAT], ["shortening", SHORTENING], ["animal fat", FAT], ["sausage", MEAT], ["pepperoni", MEAT], ["salami", MEAT],
  ["collagen", COLLAGEN], ["beef bacon", BEEF], ["beef ham", BEEF],
  ["turkey bacon", TURKEY], ["turkey ham", TURKEY], ["chicken ham", CHICKEN],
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
  ["ソーセージ", MEAT], ["肉", MEAT], ["コラーゲン", COLLAGEN], ["ビーフベーコン", BEEF],
  // Korean
  ["돼지고기", "Pork"], ["돼지", "Pork"], ["돈육", "Pork"], ["돈지", LARD], ["라드", LARD],
  ["베이컨", "Bacon"], ["햄", "Ham"], ["젤라틴", GELATIN], ["와인", "Wine"], ["맥주", "Beer"],
  ["주정", "Alcohol"], ["알코올", "Alcohol"], ["알콜", "Alcohol"], ["에탄올", "Alcohol"],
  ["미림", MIRIN], ["맛술", "Cooking alcohol"], ["유화제", EMULSIFIER], ["쇼트닝", SHORTENING],
  ["소고기", BEEF], ["쇠고기", BEEF], ["우육", BEEF], ["우지", BEEF], ["비프", BEEF], ["사골", BEEF],
  ["닭고기", CHICKEN], ["계육", CHICKEN], ["치킨", CHICKEN], ["소시지", MEAT], ["고기", MEAT], ["콜라겐", COLLAGEN],
  // Also the Korean word for a fork, which cup noodles mention.
  ["포크", "Possibly pork"],
  // Chinese, simplified and traditional
  ["猪肉", "Pork"], ["豬肉", "Pork"], ["猪", "Pork"], ["豬", "Pork"], ["猪油", LARD], ["豬油", LARD],
  ["培根", "Bacon"], ["烟肉", "Bacon"], ["煙肉", "Bacon"], ["火腿", "Ham"],
  ["腊肉", "Cured meat, usually pork"], ["臘肉", "Cured meat, usually pork"],
  ["明胶", GELATIN], ["明膠", GELATIN], ["吉利丁", GELATIN], ["动物胶", GELATIN], ["動物膠", GELATIN], ["魚膠", GELATIN],
  ["乙醇", "Alcohol"], ["料酒", COOKING_ALCOHOL], ["黄酒", "Rice wine"], ["黃酒", "Rice wine"], ["米酒", "Rice wine"],
  ["绍兴酒", "Rice wine"], ["紹興酒", "Rice wine"], ["白酒", LIQUOR], ["啤酒", "Beer"],
  ["葡萄酒", "Wine"], ["红酒", "Wine"], ["紅酒", "Wine"], ["朗姆酒", "Rum"], ["兰姆酒", "Rum"], ["蘭姆酒", "Rum"],
  ["白兰地", "Brandy"], ["白蘭地", "Brandy"], ["味醂", MIRIN], ["味淋", MIRIN], ["味霖", MIRIN],
  ["酒精醋", VINEGAR], ["葡萄酒醋", VINEGAR], ["红酒醋", VINEGAR], ["紅酒醋", VINEGAR], ["白酒醋", VINEGAR],
  // Also how Japanese labels write sake, and the end of most names of drinks.
  ["酒", "Alcohol"],
  ["起酥油", SHORTENING], ["酥油", SHORTENING], ["动物油", FAT], ["動物油", FAT], ["动物脂肪", FAT], ["動物脂肪", FAT],
  ["牛油", "Beef fat, or butter in Hong Kong"],
  ["鸡", CHICKEN], ["雞", CHICKEN], ["鸡肉", CHICKEN], ["雞肉", CHICKEN],
  ["鸭", DUCK], ["鴨", DUCK], ["鸭肉", DUCK], ["鴨肉", DUCK], ["火鸡肉", TURKEY], ["火雞肉", TURKEY], ["羊肉", LAMB], ["火鸡", TURKEY], ["火雞", TURKEY],
  ["香肠", MEAT], ["香腸", MEAT], ["胶原蛋白", COLLAGEN], ["膠原蛋白", COLLAGEN],
  // Thai
  ["หมู", "Pork"], ["สุกร", "Pork"], ["น้ำมันหมู", LARD], ["มันหมู", LARD], ["น้ำมันสุกร", LARD], ["กุนเชียง", "Chinese sausage, usually pork"],
  ["เบคอน", "Bacon"], ["แฮม", "Ham"], ["เจลาติน", GELATIN], ["เจลาทิน", GELATIN], ["เยลาติน", GELATIN],
  ["แอลกอฮอล์", "Alcohol"], ["เอทานอล", "Alcohol"], ["ไวน์", "Wine"], ["เบียร์", "Beer"], ["สุรา", LIQUOR],
  ["เหล้ารัม", "Rum"], ["เหล้า", LIQUOR], ["บรั่นดี", "Brandy"], ["มิริน", MIRIN], ["มิริง", MIRIN], ["สาเก", SAKE],
  ["เนื้อวัว", BEEF], ["เนื้อโค", BEEF], ["ไขมันวัว", BEEF], ["ไก่", CHICKEN], ["ไก่งวง", TURKEY], ["เป็ด", DUCK], ["เนื้อแกะ", LAMB], ["เนื้อแพะ", LAMB],
  ["เนื้อสัตว์", MEAT], ["ไส้กรอก", MEAT], ["ไขมันสัตว์", FAT], ["น้ำมันสัตว์", FAT],
  ["เนยขาว", SHORTENING], ["ชอร์ตเทนนิ่ง", SHORTENING], ["ชอร์ตเทนนิง", SHORTENING], ["คอลลาเจน", COLLAGEN],
  // Malay and Indonesian
  ["babi", "Pork"], ["khinzir", "Pork"], ["lemak babi", LARD], ["minyak babi", LARD], ["bakon", "Bacon"],
  ["bakon lembu", BEEF], ["bakon sapi", BEEF], ["bakon ayam", CHICKEN], ["ham ayam", CHICKEN],
  ["etanol", "Alcohol"], ["arak", LIQUOR], ["wain", "Wine"], ["anggur merah", "Red wine or red grape"], ["bir", "Beer"],
  ["brendi", "Brandy"], ["brandi", "Brandy"], ["ang ciu", COOKING_ALCOHOL], ["angciu", COOKING_ALCOHOL], ["tuak", LIQUOR],
  ["daging", MEAT], ["sosis", MEAT], ["sosej", MEAT], ["sapi", BEEF], ["daging sapi", BEEF], ["lembu", BEEF], ["daging lembu", BEEF],
  ["lemak sapi", BEEF], ["lemak lembu", BEEF], ["ayam", CHICKEN], ["daging ayam", CHICKEN], ["lemak ayam", CHICKEN],
  ["kalkun", TURKEY], ["bebek", DUCK], ["itik", DUCK], ["kambing", LAMB], ["domba", LAMB],
  ["lemak hewan", FAT], ["lemak hewani", FAT], ["lemak haiwan", FAT], ["mentega putih", SHORTENING], ["lelemak", SHORTENING],
  ["kolagen", COLLAGEN],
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
  "fish collagen", "marine collagen", "フィッシュコラーゲン", "魚コラーゲン", "魚由来コラーゲン", "피쉬콜라겐", "피쉬 콜라겐", "어류콜라겐",
  // Chinese: fruit and seafood flesh, eggs, cinnamon, nutmeg, mushrooms, chickpeas,
  // tartaric acid, hops, triglycerides, hotels and two towns.
  "椰肉", "橙肉", "枣肉", "棗肉", "桂圆肉", "龙眼肉", "龍眼肉", "鱼肉", "虾肉", "蝦肉", "蟹肉", "贝肉", "貝肉", "素肉", "植物肉",
  "鸡全蛋", "雞全蛋", "啤酒花", "人造牛油", "植物牛油", "鸭屎香", "鴨屎香",
  "肉桂", "肉豆蔻", "肉荳蔻", "肉蔻", "肉苁蓉", "肉蓯蓉", "鸡蛋", "雞蛋", "鸭蛋", "鴨蛋", "鸡枞", "雞樅", "鸡腿菇", "雞腿菇",
  "鸡心豆", "雞心豆", "雞豆", "猪苓", "豬苓", "酒石", "酒花", "酒店", "酒泉", "酒田", "酒井", "甘油三酯", "甘油二酯", "三酸甘油",
  "鱼明胶", "魚明膠", "鱼胶原蛋白", "魚膠原蛋白", "不含猪肉", "不含豬肉", "不含酒精", "无酒精", "無酒精",
  // Thai: a word for "group" that is in most addresses, eggs, and "without".
  "หมู่", "ไข่ไก่", "ไข่เป็ด", "เจลาตินปลา", "เจลาตินจากปลา", "คอลลาเจนจากปลา", "คอลลาเจนปลา",
  "น้ำตาลแอลกอฮอล์", "ไม่มีแอลกอฮอล์", "ปราศจากแอลกอฮอล์", "ไม่มีหมู", "ปราศจากหมู",
  // Malay and Indonesian: milk, eggs, fish and fruit flesh, plant fats, "without".
  "susu sapi", "susu lembu", "susu kambing", "telur ayam", "telur itik", "telur bebek", "daging ikan", "daging buah", "daging kelapa",
  "gelatin ikan", "kolagen ikan", "lelemak sayur", "lelemak sayuran", "lelemak tumbuhan", "lelemak sawit",
  "tanpa alkohol", "bebas alkohol", "tanpa babi", "bebas babi", "tidak mengandungi babi", "tidak mengandung babi",
];

// "Emulsifier" with nothing after it. When the label goes on to name one, such
// as "emulsifier (soy lecithin)", that name is what counts.
export const UNNAMED_EMULSIFIER = [
  /(^|[^\p{L}])(emulsifiers?|émulsifiants?|emulsifiants?|pengemulsi)(?=\s*(?:[,.;)\]}、]|$))/giu,
  /()(乳化剂|乳化劑|อิมัลซิไฟเออร์)(?=\s*(?:[,.;)\]}、，。；）】]|$))/gu,
];
export const UNNAMED_EMULSIFIER_MEANING = EMULSIFIER;

// Additives that need a second look, by the names packets use instead of a
// number. Longer names come first where one is part of another.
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
  // Chinese, in the mainland and in Taiwan. 胭脂红 isn't here: it's E124.
  ["胭脂虫", "120"], ["胭脂蟲", "120"], ["卵磷脂", "322"], ["大豆磷脂", "322"], ["磷脂", "322"],
  ["甘油", "422"], ["聚甘油脂肪酸酯", "475"], ["聚甘油蓖麻醇酸酯", "476"],
  ["单，双甘油脂肪酸酯", "471"], ["单,双甘油脂肪酸酯", "471"], ["单、双甘油脂肪酸酯", "471"], ["单双甘油脂肪酸酯", "471"],
  ["双甘油脂肪酸酯", "471"], ["单硬脂酸甘油酯", "471"], ["單硬脂酸甘油酯", "471"], ["脂肪酸甘油酯", "471"], ["脂肪酸甘油脂", "471"],
  ["双乙酰酒石酸单双甘油酯", "472"], ["蔗糖脂肪酸酯", "473"], ["脂肪酸蔗糖酯", "473"], ["丙二醇脂肪酸酯", "477"], ["脂肪酸丙二醇酯", "477"],
  ["硬脂酰乳酸钠", "481"], ["硬脂酰乳酸钙", "482"], ["硬脂酸镁", "470b"], ["硬脂酸鎂", "470b"],
  ["紫胶", "904"], ["虫胶", "904"], ["紫膠", "904"], ["蟲膠", "904"], ["半胱氨酸", "920"], ["半胱胺酸", "920"],
  ["肌苷酸二钠", "631"], ["肌苷酸二鈉", "631"], ["次黃嘌呤核苷磷酸二鈉", "631"], ["次黃嘌呤核苷酸二鈉", "631"],
  ["呈味核苷酸二钠", "635"], ["呈味核苷酸二鈉", "635"], ["丙二醇", "1520"],
  // Thai
  ["โคชินีล", "120"], ["คอชินีล", "120"], ["คาร์มีน", "120"], ["เลซิติน", "322"], ["เลซิทิน", "322"], ["เลซิธิน", "322"],
  ["กลีเซอรีน", "422"], ["กลีเซอรอล", "422"], ["กลีเซอริน", "422"],
  ["โมโนและไดกลีเซอไรด์", "471"], ["โมโน- และไดกลีเซอไรด์", "471"], ["โมโน-และไดกลีเซอไรด์", "471"], ["โมโนกลีเซอไรด์", "471"],
  ["เชลแล็ก", "904"], ["เชลแลค", "904"], ["ซิสเตอีน", "920"],
  ["ไดโซเดียมอิโนซิเนต", "631"], ["ไดโซเดียม อิโนซิเนต", "631"], ["ไดโซเดียม 5'-อิโนซิเนต", "631"], ["ไดโซเดียม 5'-ไรโบนิวคลีโอไทด์", "635"],
  ["โพรพิลีนไกลคอล", "1520"],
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
    // 本产品生产线也加工含有猪肉的产品
    "(?:本|此|该|該)(?:产品|產品|品)?的?(?:生产线|生產線|生产设备|生產設備|工厂|工廠|生产厂房|生產廠房)(?:也|亦|同时|同時|还|還)?(?:会|會)?(?:加工|处理|處理|生产|生產)[^。；;\\n]{0,80}",
    "(?:本|此|该|該)(?:产品|產品)(?:与|與|和)[^。；;\\n]{0,60}?(?:共用|同一|相同)[^。；;\\n]{0,8}?(?:生产线|生產線|设备|設備|工厂|工廠|厂房|廠房)",
    "可能含有?微量[^。；;\\n]{0,60}",
    "ผลิตใน(?:โรงงาน|สายการผลิต)(?:เดียวกัน|เดียวกับ|ที่)[^.\\n]{0,80}",
    // BPOM's wording in Indonesia, then how Malaysian packets put it.
    "bersinggungan[^.;\\n]{0,160}",
    "(?:diproduksi|diproses|dibuat|dikilangkan|dihasilkan|dibungkus)[^.;,\\n]{0,40}?(?:fasilitas|peralatan|kilang|pabrik|premis|mesin)[^.;\\n]{0,120}",
    "mungkin mengandungi? (?:sedikit|kesan|jejak)[^.;\\n]{0,120}",
    "(?:fabriqué|produit|élaboré)e?s? dans (?:un|une) (?:atelier|usine|établissement)[^.;\\n]{0,160}",
  ].join("|"),
  "giu"
);

// Greek, Cyrillic, Hebrew, Arabic, the scripts of India, Lao to Burmese, Khmer.
const OTHER_SCRIPTS = /[\u0370-\u052f\u0590-\u06ff\u0900-\u0dff\u0e80-\u109f\u1780-\u17ff]/g;
const OTHER_LANGUAGES =
  /(^|[^\p{L}])(zucker|salz|mehl|wasser|weizenmehl|azúcar|aceite|harina|agua|zucchero|farina|acqua|olio|açúcar|farinha|água|suiker|zout|bloem|socker|vatten|vetemjöl|cukier|sól|mąka|şeker|tuz|đường|muối|nước)(?![\p{L}])/giu;

// True when most of a label may be in a language we have few words for, so
// finding nothing says nothing.
export const isOtherLanguage = (text) => {
  if ((text.match(OTHER_SCRIPTS) || []).length > 9) return true;
  return new Set((text.match(OTHER_LANGUAGES) || []).map((word) => word.toLowerCase())).size > 1;
};
