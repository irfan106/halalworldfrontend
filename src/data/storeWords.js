// Words to look for on food labels. Each word: [as printed, meaning, drawing].
// The example label is made up. Its parts: [as printed, meaning, status].
// A | in a sentence is where a narrow screen may start a new line.
export const STORE_WORDS = {
  jp: {
    name: "Japan",
    lang: "ja",
    heading: "原材料名",
    where: "Allergens such as pork and gelatin often sit at the end, in brackets.",
    example: [
      ["小麦粉、", "wheat flour"], ["砂糖、", "sugar"], ["ショートニング、", "shortening", "warning"], ["食塩／", "salt"],
      ["乳化剤、", "emulsifier", "warning"], ["香料、", "flavouring"], ["（一部に小麦・", "partly wheat"], ["豚肉・", "pork", "haram"],
      ["ゼラチン", "gelatin", "warning"], ["を含む）", "contained"],
    ],
    avoid: [
      ["豚肉", "Pork", "pork"], ["ポーク", "Pork", "bun"], ["豚脂 / ラード", "Lard", "lard"], ["ベーコン", "Bacon", "bacon"], ["ハム", "Ham", "ham"],
    ],
    check: [
      ["ゼラチン", "Gelatin, often from pork", "gummies"], ["酒 / 酒精", "Alcohol", "alcohol"], ["みりん", "Sweet rice wine", "wine"],
      ["乳化剤", "Emulsifier, source not given", "chocolate"], ["ショートニング", "Shortening, source not given", "biscuits"],
      ["ポークエキス / 肉エキス", "Pork or meat extract", "noodles"],
    ],
    ask: [["豚肉は|入っていますか？", "Does this contain pork?"], ["アルコールは|入っていますか？", "Does this contain alcohol?"]],
    answers: [["はい、|入っています", "Yes, it does", "bad"], ["いいえ、|入っていません", "No, it doesn't", "good"], ["わかりません", "I don't know", "unknown"]],
  },
  sk: {
    name: "South Korea",
    lang: "ko",
    heading: "원재료명",
    where: "Look for the line that ends in 함유, which lists what it contains, pork included.",
    example: [
      ["밀가루,", "wheat flour"], ["설탕,", "sugar"], ["쇼트닝,", "shortening", "warning"], ["정제소금,", "salt"],
      ["유화제,", "emulsifier", "warning"], ["젤라틴,", "gelatin", "warning"], ["향료", "flavouring"], ["밀,", "wheat"],
      ["돼지고기", "pork", "haram"], ["함유", "contained"],
    ],
    avoid: [
      ["돼지고기", "Pork", "pork"], ["돈지 / 라드", "Lard", "lard"], ["베이컨", "Bacon", "bacon"], ["햄", "Ham", "ham"],
      ["돼지고기 함유", "Contains pork", "tin"],
    ],
    check: [
      ["젤라틴", "Gelatin, often from pork", "gummies"], ["주정", "Food alcohol", "alcohol"], ["미림 / 맛술", "Cooking wine", "wine"],
      ["유화제", "Emulsifier, source not given", "chocolate"], ["쇼트닝", "Shortening, source not given", "biscuits"],
      ["소고기 / 닭고기", "Beef or chicken, rarely halal slaughtered", "chicken"],
    ],
    ask: [["돼지고기가 들어 있나요?", "Does this contain pork?"], ["알코올이 들어 있나요?", "Does this contain alcohol?"]],
    answers: [["네, 들어 있어요", "Yes, it does", "bad"], ["아니요, 안 들어 있어요", "No, it doesn't", "good"], ["잘 모르겠어요", "I don't know", "unknown"]],
  },
};
