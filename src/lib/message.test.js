import { EMAIL, formBody, messageText, toMailto } from "./message";

const person = { name: "Aisha", email: "aisha@example.com" };
const mistake = {
  errorType: "Restaurant",
  location: "Sakura Halal, Tokyo",
  subject: "It closed",
  correctInfo: "Permanently closed",
  url: "https://example.com/place",
};

test("a report keeps every field that was typed", () => {
  expect(messageText("correction", [mistake], "Thanks")).toBe(
    "Restaurant: Sakura Halal, Tokyo\nWrong: It closed\nShould say: Permanently closed\nPage: https://example.com/place\n\nThanks"
  );
});

test("several suggestions all reach the form", () => {
  const entries = [
    { errorType: "Mosque", location: "Kobe", details: "Near the station" },
    { errorType: "Enumber", location: "E471", details: "Plant based" },
  ];
  const values = [...formBody({ subject: "New Listing", type: "addition", entries, message: "", person }).values()];
  expect(values).toEqual([
    "New Listing",
    "Mosque: Kobe\nEnumber: E471",
    "Mosque: Kobe\nNear the station\n\nEnumber: E471\nPlant based",
    "Aisha",
    "aisha@example.com",
  ]);
});

test("a general message leaves out places typed on another tab", () => {
  const details = { subject: "General Inquiry", type: "general", entries: [mistake], message: "Salam & hello", person };
  expect([...formBody(details).values()]).toEqual(["General Inquiry", "", "Salam & hello", "Aisha", "aisha@example.com"]);
  expect(toMailto(details)).toBe(`mailto:${EMAIL}?subject=General%20Inquiry&body=Salam%20%26%20hello%0A%0AAisha`);
});
