// What to ask at a restaurant, in Japanese and Korean. Answers are for the staff
// to point at: [as written, meaning, what it means for you].
// A | in a sentence is where a narrow screen may start a new line.
const question = (id, phrase, meaning, why, answers) => ({ id, phrase, meaning, why, answers });

const JP_USE = [["はい、|使っています", "Yes, we do", "bad"], ["いいえ、|使っていません", "No, we don't", "good"], ["わかりません", "I don't know", "unknown"]];
const SK_USE = [["네, 써요", "Yes, we do", "bad"], ["아니요, 안 써요", "No, we don't", "good"], ["잘 모르겠어요", "I don't know", "unknown"]];

export const QUESTIONS = {
  jp: {
    name: "Japan",
    lang: "ja",
    language: "Japanese",
    start: question(
      "start",
      "私はイスラム教徒です。|豚肉と、|お酒を使った料理は|食べられません。|食べられるものは|ありますか？",
      "I'm Muslim. I can't eat pork, or food made with alcohol. Is there something I can eat?",
      "",
      [["はい、|あります", "Yes, there is", "good"], ["すみません、|ありません", "Sorry, there isn't", "bad"], ["確認します", "I'll check", "unknown"]]
    ),
    food: [
      question("pork", "豚肉は|入っていますか？", "Does this contain pork?", "Mince, dumplings and fried noodles can have it.", [
        ["はい、|入っています", "Yes, it does", "bad"], ["いいえ、|入っていません", "No, it doesn't", "good"], ["わかりません", "I don't know", "unknown"],
      ]),
      question("broth", "スープやだしに|豚を|使っていますか？", "Do you use pork in the soup or stock?", "Ramen broth can be made from pork bones, even under chicken.", JP_USE),
      question("lard", "ラードを|使っていますか？", "Do you cook with lard?", "Lard is pork fat. Fried rice and fried food can be cooked in it.", JP_USE),
      question("alcohol", "料理に|お酒やみりんを|使っていますか？", "Do you use sake or mirin in the food?", "Sauces such as teriyaki are often made with them.", JP_USE),
      question("pans", "豚肉と|同じ調理器具や油を|使っていますか？", "Do you use the same pans or oil as for pork?", "Worth asking where pork is also on the menu.", [
        ["はい、|同じです", "Yes, the same", "bad"], ["いいえ、|別々です", "No, separate ones", "good"], ["わかりません", "I don't know", "unknown"],
      ]),
      question("meat", "このお肉は|ハラールですか？", "Is this meat halal?", "A dish without pork can still have meat that isn't halal.", [
        ["はい、|ハラールです", "Yes, it's halal", "good"], ["いいえ、|ちがいます", "No, it isn't", "bad"], ["わかりません", "I don't know", "unknown"],
      ]),
    ],
    place: [
      question("certificate", "ハラール認証の|証明書を|見せていただけますか？", "May I see your halal certificate?", "Look for who issued it and the date it runs out.", [
        ["はい、|どうぞ", "Yes, here it is", "good"], ["ありません", "We don't have one", "bad"], ["確認します", "I'll check", "unknown"],
      ]),
      question("pray", "お祈りが|できる場所は|ありますか？", "Is there somewhere I can pray?", "Some places offer a quiet corner when asked.", [
        ["はい、|あります", "Yes, there is", "good"], ["いいえ、|ありません", "No, there isn't", "bad"], ["確認します", "I'll check", "unknown"],
      ]),
    ],
  },
  sk: {
    name: "South Korea",
    lang: "ko",
    language: "Korean",
    start: question(
      "start",
      "저는 무슬림이라서 돼지고기나 술이 들어간 음식은 못 먹어요. 제가 먹을 수 있는 음식이 있나요?",
      "I'm Muslim, so I can't eat food with pork or alcohol in it. Is there something I can eat?",
      "",
      [["네, 있어요", "Yes, there is", "good"], ["죄송하지만 없어요", "Sorry, there isn't", "bad"], ["확인해 볼게요", "I'll check", "unknown"]]
    ),
    food: [
      question("pork", "돼지고기가 들어 있나요?", "Does this contain pork?", "Kimchi stew, dumplings and fried rice can have it.", [
        ["네, 들어 있어요", "Yes, it does", "bad"], ["아니요, 안 들어 있어요", "No, it doesn't", "good"], ["잘 모르겠어요", "I don't know", "unknown"],
      ]),
      question("broth", "국물이나 육수에 돼지고기나 돼지뼈를 쓰시나요?", "Do you use pork or pork bones in the soup or stock?", "A soup can be made from pork bones with no pork in the bowl.", SK_USE),
      question("lard", "요리할 때 돼지기름을 쓰시나요?", "Do you cook with pork fat?", "Fried rice and pancakes can be cooked in it.", SK_USE),
      question("alcohol", "요리에 술이나 맛술을 쓰시나요?", "Do you use alcohol or cooking wine in the food?", "Meat marinades are often made with it.", SK_USE),
      question("pans", "돼지고기와 같은 조리 도구나 기름을 쓰시나요?", "Do you use the same pans or oil as for pork?", "Worth asking at a grill, where pork is often cooked too.", [
        ["네, 같이 써요", "Yes, the same", "bad"], ["아니요, 따로 써요", "No, separate ones", "good"], ["잘 모르겠어요", "I don't know", "unknown"],
      ]),
      question("meat", "이 고기는 할랄 고기인가요?", "Is this meat halal?", "A dish without pork can still have meat that isn't halal.", [
        ["네, 할랄이에요", "Yes, it's halal", "good"], ["아니요, 할랄이 아니에요", "No, it isn't", "bad"], ["잘 모르겠어요", "I don't know", "unknown"],
      ]),
    ],
    place: [
      question("certificate", "할랄 인증서를 볼 수 있을까요?", "May I see your halal certificate?", "Look for who issued it and the date it runs out.", [
        ["네, 여기 있어요", "Yes, here it is", "good"], ["아니요, 없어요", "We don't have one", "bad"], ["확인해 볼게요", "I'll check", "unknown"],
      ]),
      question("pray", "기도할 수 있는 곳이 있나요?", "Is there somewhere I can pray?", "Some places offer a quiet corner when asked.", [
        ["네, 있어요", "Yes, there is", "good"], ["아니요, 없어요", "No, there isn't", "bad"], ["확인해 볼게요", "I'll check", "unknown"],
      ]),
    ],
  },
};
