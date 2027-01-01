import { READ_LABEL_URL } from "./api";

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

const openPhoto = (file) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const address = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(address);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(address);
      reject(new Error("photo"));
    };
    image.src = address;
  });

// Smaller to send, and drawing it again leaves out where the photo was taken.
const shrink = async (file) => {
  const image = await openPhoto(file);
  const scale = Math.min(1, LONGEST_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
};

// Gives { photo, text }. Throws an Error whose message is the reason.
export const readPhoto = async (file) => {
  const photo = await shrink(file);
  let response;
  try {
    response = await fetch(READ_LABEL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: photo.split(",")[1] }),
    });
  } catch {
    throw new Error("offline");
  }
  const { text, reason } = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(reason || "reader");
  return { photo, text: joinLines(text || "") };
};
