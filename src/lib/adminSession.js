// Signing in to the admin page with Google. The server decides who gets in
// (ADMIN_EMAILS in the backend), this only proves which account it is.
import { initializeApp } from "firebase/app";
import { browserPopupRedirectResolver, connectAuthEmulator, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { ADMIN_URL, API_URL } from "./api";
import { FIREBASE } from "./firebaseConfig";

const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)/.test(API_URL);
const config = isLocal ? { apiKey: "demo", authDomain: "localhost", projectId: "demo-halal-world" } : FIREBASE;

export const IS_SET_UP = Boolean(config.apiKey);

const auth = IS_SET_UP
  ? initializeAuth(initializeApp(config), { persistence: indexedDBLocalPersistence, popupRedirectResolver: browserPopupRedirectResolver })
  : null;
if (auth && isLocal) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

export const watchUser = (onChange) => (auth ? onAuthStateChanged(auth, onChange) : () => {});

export const signIn = () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(auth, provider);
};
export const leave = () => signOut(auth);

const ask = async (path, body) => {
  const token = await auth.currentUser.getIdToken();
  const response = await fetch(ADMIN_URL + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body),
  });
  if (response.ok) return response;
  const { reason } = await response.json().catch(() => ({}));
  throw new Error(reason || "server");
};

const askJson = async (path, body) => (await ask(path, body)).json();

export const getInbox = () => askJson("/inbox");
export const getPhoto = async (id) => URL.createObjectURL(await (await ask(`/photo/${id}`)).blob());
export const getNewId = async () => (await askJson("/new-id")).id;
export const saveChange = async (place, change) =>
  (await askJson("/change", { id: place.id, type: place.type, country: place.country, name: place.name, change })).change;
export const undoChange = async (id) => (await askJson("/undo-change", { id })).change;
export const finishReport = (key) => askJson("/report-done", { key });
export const answerPhoto = async (id, action) => (await askJson("/photo", { id, action })).change;
