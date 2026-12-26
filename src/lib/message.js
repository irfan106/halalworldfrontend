export const EMAIL = "ir.irfan106@gmail.com";

// Messages go to the "Halal World messages" Google Form. The numbers are the
// form's own ids for its five questions, so replacing the form means replacing these.
const FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdWufXub6RkvvB_HPqg2gPCBKTkX2kcoWBKqtuYytiK9CdXNg/formResponse";
const FIELDS = {
  about: "entry.1331703821",
  place: "entry.1558419263",
  message: "entry.986140390",
  name: "entry.923043603",
  email: "entry.1781888045",
};

const placeOf = ({ errorType, location }) => [errorType, location].filter(Boolean).join(": ");

const detailsOf = ({ subject, correctInfo, url, details }, type) =>
  type === "correction"
    ? [`Wrong: ${subject || ""}`, `Should say: ${correctInfo || ""}`, url && `Page: ${url}`]
    : [details];

// Everything typed, as plain text. With several places, each one's details sit under its name.
export const messageText = (type, entries, message) => {
  const blocks = type === "general" ? [] : entries.map((entry) => [placeOf(entry), ...detailsOf(entry, type)]);
  return [...blocks, [message]]
    .map((lines) => lines.filter(Boolean).join("\n"))
    .filter(Boolean)
    .join("\n\n");
};

export const formBody = ({ subject, type, entries, message, person }) =>
  new URLSearchParams({
    [FIELDS.about]: subject,
    [FIELDS.place]: type === "general" ? "" : entries.map(placeOf).join("\n"),
    [FIELDS.message]: messageText(type, entries, message),
    [FIELDS.name]: person.name,
    [FIELDS.email]: person.email,
  });

// Google doesn't let other sites read its reply, so this only fails when the
// message can't leave the browser, for example offline.
export const sendMessage = (details) =>
  fetch(FORM_URL, { method: "POST", mode: "no-cors", body: formBody(details) });

// The same message for an email app, so nothing typed is lost if it can't be sent.
export const toMailto = ({ subject, type, entries, message, person }) => {
  const body = [messageText(type, entries, message), person.name].filter(Boolean).join("\n\n");
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
