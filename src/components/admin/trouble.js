const TEXTS = {
  signin: "Your sign-in has run out. Sign out, then sign in again.",
  account: "This account isn't allowed to change anything.",
  name: "It needs a name, and a new place needs an area too.",
  website: "The website has to start with http:// or https://.",
  hours: "The opening hours can't be right. Check each day.",
  coords: "The map position can't be right.",
};

export const describeTrouble = (reason) => TEXTS[reason] || "That didn't work. Check your internet connection, then try again.";

export const today = () => new Date().toISOString().slice(0, 10);

export const editPath = ({ type, country, id }) => `/admin?place=${type}/${country}/${id}`;
