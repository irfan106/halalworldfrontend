// How to put the site on a phone, and what it can do there without internet.
// Each step: [what to do, a note for when it looks different].
export const PHONE_STEPS = [
  {
    id: "iphone",
    title: "iPhone and iPad",
    steps: [
      ["Open halal-world.co.in in Safari.", ""],
      ["Tap Share.", "On newer iPhones it's in the menu beside the address."],
      ["Choose “Add to Home Screen”.", "It's further down the list."],
      ["Leave “Open as Web App” on, then tap Add.", ""],
    ],
    source: ["Apple's steps", "https://support.apple.com/guide/iphone/iphea86e5236/ios"],
  },
  {
    id: "android",
    title: "Android",
    steps: [
      ["Open halal-world.co.in in Chrome.", ""],
      ["Tap the three dots beside the address.", ""],
      ["Choose “Install and create shortcut”.", "Older phones say “Add to Home screen”."],
      ["Tap Install.", ""],
    ],
    source: ["Google's steps", "https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid"],
  },
  {
    id: "computer",
    title: "Computer",
    steps: [
      ["Open halal-world.co.in in Chrome.", ""],
      ["Select the three dots, top right.", ""],
      ["Choose “Cast, save, and share”.", ""],
      ["Select “Install page as app”.", ""],
    ],
    source: ["Google's steps", "https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DDesktop"],
  },
];

export const OFFLINE = {
  works: [
    ["Saved places", "With addresses, halal details and your trip plan."],
    ["Prayer times", "For every city, along with Ramadan times and the Qibla."],
    ["E-numbers", "Look one up, or type the words from a label."],
    ["Store words and questions", "In Japanese and Korean, to show on your screen."],
    ["Lists you've opened", "Restaurants and mosques in a country you looked at before."],
  ],
  needs: [
    ["Photos of labels", "A computer reads the photo for you."],
    ["Barcodes", "The product is looked up each time."],
    ["Maps and directions", "They open in Google Maps."],
    ["Lists you haven't opened", "Open your country's list once before you fly."],
  ],
};
