import { READ_LABEL_URL } from "./api";
import { shrinkPhoto, toBase64 } from "./photo";

const ASIAN = "\\u0e00-\\u0e7f\\u3000-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af\\uff00-\\uffef";

// Labels wrap in the middle of a word ("ゼラ" and "チン"). Japanese,
// Chinese, Korean and Thai lines join without a gap, others with a space.
export const joinLines = (text) =>
  text
    .replace(/\r/g, "")
    .replace(/([a-zà-ÿ])-\n\s*(?=[a-zà-ÿ])/g, "$1")
    .replace(new RegExp(`([${ASIAN}])[ \\t]*\\n[ \\t]*(?=[${ASIAN}])`, "g"), "$1")
    .replace(/\s*\n\s*/g, " ")
    .trim();

const LONGEST_SIDE = 2200;

// Gives { photo, text }. Throws an Error whose message is the reason.
export const readPhoto = async (file) => {
  const photo = await shrinkPhoto(file, { longestSide: LONGEST_SIDE });
  let response;
  try {
    response = await fetch(READ_LABEL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: toBase64(photo) }),
    });
  } catch {
    throw new Error("offline");
  }
  const { text, reason } = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(reason || "reader");
  return { photo, text: joinLines(text || "") };
};
