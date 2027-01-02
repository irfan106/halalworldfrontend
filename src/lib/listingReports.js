import { LISTINGS_URL } from "./api";
import { createStore } from "./createStore";
import { shrinkPhoto, toBase64 } from "./photo";
import { confirmHere } from "./useUpdates";
import { t } from "./i18n";

// What was answered on this device, so a place isn't asked about twice.
const answers = createStore("halalworld.answers", {});
export const useAnswer = (id) => answers.useValue()[id];

const send = async (path, body) => {
  let response;
  try {
    response = await fetch(LISTINGS_URL + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("offline");
  }
  if (response.ok) return;
  const { reason } = await response.json().catch(() => ({}));
  throw new Error(reason || "server");
};

const about = ({ id, type, country, name }) => ({ id, type, country, name });

export const sendAnswer = async (place, answer) => {
  await send("/report", { ...about(place), answer });
  answers.set((current) => ({ ...current, [place.id]: answer }));
  if (answer === "right") confirmHere(place.id);
};

export const preparePhoto = (file) => shrinkPhoto(file, { longestSide: 1400, quality: 0.78, maxLength: 760 * 1024 });

export const sendPhoto = (place, kind, photo) => send("/photo", { ...about(place), kind, image: toBase64(photo) });

export const photoUrl = (id) => `${LISTINGS_URL}/photo/${id}`;

export const PHOTO_KINDS = [
  ["menu", t("Menu")],
  ["certificate", t("Halal certificate")],
  ["place", t("The place")],
];

const PROBLEMS = {
  offline: t("That didn't send. Check your internet connection, then try again."),
  fast: t("That's a lot in a short time. Try again in a few minutes."),
  limit: t("We've had as many as we can take today. Try again tomorrow."),
  photo: t("That file isn't a photo we can open. Try a JPEG or PNG."),
  size: t("That photo is too large. Try another one."),
};
export const describeProblem = ({ message }) => PROBLEMS[message] || t("That didn't send. Try again in a moment.");
