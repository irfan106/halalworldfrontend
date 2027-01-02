import React from "react";
import BookmarkIcon from "@mui/icons-material/BookmarkBorder";
import ListIcon from "@mui/icons-material/PlaylistAddCheck";
import HistoryIcon from "@mui/icons-material/History";
import LocationIcon from "@mui/icons-material/MyLocation";
import RulesIcon from "@mui/icons-material/Tune";
import { PAGES } from "../../lib/pageMeta";
import { VERDICTS } from "../../lib/additives";
import usePageTitle from "../../lib/usePageTitle";
import { COUNTS_VISITS } from "../../lib/visits";
import Contribute from "../home/Contribute";
import { BarcodeIcon, FactIcon, MuslimMenuIcon, PhoneAppIcon, PlanIcon } from "../icons";
import VerdictIcon from "../ingredients/VerdictIcon";
import PassportScene from "./PassportScene";
import SourceArt from "./SourceArt";
import "../explore/explore.css";
import "./about.css";

const TERMS = [
  {
    tone: "good",
    icon: <FactIcon fact="certified" value="yes" />,
    term: "Halal certified",
    meaning: "The listing says the place holds a halal certificate. Ask to see it if that matters to you.",
  },
  {
    tone: "good",
    icon: <MuslimMenuIcon />,
    term: "Muslim menu",
    meaning: "Some dishes are prepared for Muslim guests, though other dishes may not be halal.",
  },
  {
    tone: "neutral",
    icon: <FactIcon fact="certified" value="no" />,
    term: "Not certified",
    meaning: "No certificate is listed. The food may still be suitable, so ask what they serve.",
  },
  {
    tone: "warn",
    icon: <FactIcon fact="alcohol" value="yes" />,
    term: "Serves pork or alcohol",
    meaning: "It's sold on the premises. Ask about separate kitchens and utensils.",
  },
  {
    tone: "unknown",
    icon: <VerdictIcon status="depends" />,
    term: "Not stated",
    meaning: "We don't know. We'd rather say so than guess.",
  },
];

const ADDITIVES = [
  ["halal", "good", "Accepted as halal by the lists we checked. If one of them has a doubt, the note says so."],
  ["depends", "warn", "Usually halal, but not when it's made with alcohol, pork or another source the note describes."],
  ["doubtful", "warn", "Can come from halal or haram sources, and the label won't tell you which."],
  ["differ", "warn", "Recognised scholars disagree, such as on colours made from insects. The note says who holds which view."],
  ["haram", "bad", "Not permitted, such as pork and lard on a label."],
  ["unrated", "unknown", "None of the lists we checked covers it. We'd rather say so than guess."],
].map(([status, tone, meaning]) => ({
  tone,
  icon: <VerdictIcon status={status} />,
  term: VERDICTS[status],
  meaning,
}));

const KEPT = [
  [LocationIcon, "Your location", "Used only while the page is open, and never stored. On the map, the area around it loads from OpenFreeMap."],
  [BookmarkIcon, "Saved places", "Kept in your browser until you clear its data."],
  [RulesIcon, "Your halal rules", "Kept in your browser, along with your language, colours and text size."],
  [HistoryIcon, "Recently viewed", "Only the last six, kept in your browser."],
  [BarcodeIcon, "Products you checked", "The text of the last twelve labels, kept in your browser. Your photos aren't kept."],
  [ListIcon, "Shopping list", "Kept in your browser until you take things off."],
  [PlanIcon, "Your trip plan", "Kept in your browser. A link you share holds the plan itself, so we never see it, but anyone with the link can read it."],
  [PhoneAppIcon, "Without internet", "Our own pages and the lists you opened stay on your device, so the site works offline."],
];

// Each word wears the colour it has on the site.
const Terms = ({ items, className }) => (
  <dl className={`terms ${className}`}>
    {items.map(({ tone, icon, term, meaning }) => (
      <div key={term} className={`term term--${tone}`}>
        <dt>
          {icon}
          {term}
        </dt>
        <dd>{meaning}</dd>
      </div>
    ))}
  </dl>
);

const Source = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

const About = () => {
  usePageTitle(PAGES["/about"].title);
  return (
    <>
      <header className="explore-head explore-head--page">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>About Halal World</h1>
            <p>
              Eating and praying away from home shouldn't take an evening of research. Here are halal restaurants,
              mosques and prayer rooms in Japan, South Korea and Canada, with the details that help you decide.
            </p>
          </div>
          <PassportScene />
        </div>
      </header>

      <div className="wrap about">
        <section aria-labelledby="terms-title">
          <h2 id="terms-title">What the restaurant labels mean</h2>
          <Terms items={TERMS} className="terms--five" />
        </section>

        <section aria-labelledby="additives-title">
          <h2 id="additives-title">What the ingredient labels mean</h2>
          <Terms items={ADDITIVES} className="terms--six" />
        </section>

        <section className="no-certificate" aria-labelledby="certify-title">
          <div>
            <h2 id="certify-title">We don't certify anything ourselves</h2>
            <p>
              The stamp in our logo says halal because that's our name. It isn't a halal certificate, and it doesn't
              vouch for any place listed here.
              Restaurants close, menus change and certificates expire, so confirm with the place itself.
            </p>
          </div>
          <img className="no-certificate__stamp" src="/stamp-light.svg" alt="" />
        </section>

        <section aria-labelledby="sources-title">
          <h2 id="sources-title">Where the information comes from</h2>
          <ul className="sources">
            <li>
              <SourceArt source="listings" />
              <h3>Our own listings</h3>
              <p>Restaurant and mosque details.</p>
            </li>
            <li>
              <SourceArt source="map" />
              <h3>
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                  OpenStreetMap contributors
                </a>
              </h3>
              <p>
                Map positions, shops, most opening hours, most places in Canada and some in Japan and South Korea. Volunteers add these, so a pin can be a
                street away and halal food there has no certificate behind it.
              </p>
            </li>
            <li>
              <SourceArt source="website" />
              <h3>Restaurants' own websites</h3>
              <p>Other opening hours, and most phone numbers in Japan.</p>
            </li>
          </ul>
          <p className="about__note">
            We show hours, Friday prayer times and certifiers only where we have a source.
          </p>
          <p className="about__note">
            When you scan a barcode, the product and its ingredients come from{" "}
            <Source href="https://world.openfoodfacts.org">Open Food Facts</Source>, which volunteers fill in, under the{" "}
            <Source href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License</Source>. For Korean products it
            lacks, we can look in the open data of{" "}
            <Source href="https://www.foodsafetykorea.go.kr">Korea's Ministry of Food and Drug Safety</Source>. Recipes change,
            so compare it with your packet.
          </p>
          <p className="about__note">
            E-number names follow the{" "}
            <Source href="https://www.gov.uk/government/publications/approved-additives-and-e-numbers/approved-additives-and-e-numbers">
              UK's list of approved additives
            </Source>
            . The answers were compared in December 2026 with the lists of{" "}
            <Source href="https://www.muis.gov.sg/halal/Religious-Guidelines/Food-Additives-Listing">MUIS in Singapore</Source>,{" "}
            <Source href="https://international-halal.com/ecodes/">International Halal Certification</Source>,{" "}
            <Source href="https://halalmoz.com/wp-content/uploads/2020/10/N%C3%BAmeros-E-Halal.pdf">Halal Mozambique</Source>,{" "}
            <Source href="https://halalcc.org/knowledge/e-numbers">HCC</Source> and{" "}
            <Source href="https://sanha.org.za/e-numbers/">SANHA in South Africa</Source>. Where one of them has a doubt, the note gives it.
          </p>
          <p className="about__note">
            For alcohol, gelatin and insects we also read the rulings themselves: the International Islamic Fiqh Academy on{" "}
            <Source href="https://iifa-aifi.org/en/33099.html">alcohol and pork in additives</Source> and{" "}
            <Source href="https://iifa-aifi.org/en/6233.html">gelatin and rennet</Source>, Egypt's Dar al-Ifta on{" "}
            <Source href="https://www.dar-alifta.org/ar/fatwa/details/11964">colours made from insects</Source>, Saudi Arabia's
            Permanent Committee on <Source href="https://shamela.ws/book/8381/16900">gelatin</Source>, Indonesia's MUI on{" "}
            <Source href="https://mui.or.id/baca/mui/ini-bunyi-fatwa-mui-nomor-33-tahun-2011-terkait-pewarna-makanan-karmin">cochineal</Source> and{" "}
            <Source href="https://mui.or.id/baca/fatwa/penggunaan-shellac-sebagai-bahan-pangan-obat-obatan-dan-kosmetika">shellac</Source>,{" "}
            <Source href="https://fiqh.um.edu.my/article/download/18185/10196">Malaysia's fatwa committee</Source> and{" "}
            <Source href="https://aliftaa.jo/research-fatwa-english/3240/rss.aspx">Jordan's Iftaa' Department</Source>. The{" "}
            <Source href="https://fiqh.islamonline.net/en/food-containing-e-number-additives">European Council for Fatwa and Research</Source>{" "}
            goes further and says E-numbers don't make food haram. We keep the more careful answer.
          </p>
        </section>

        <section aria-labelledby="privacy-title">
          <h2 id="privacy-title">What stays on your device</h2>
          <ul className="kept">
            {KEPT.map(([Icon, title, text]) => (
              <li key={title}>
                <Icon aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          <p className="about__note">
            Some things do leave your device, only when you use them. A barcode number goes to Open Food Facts to find the
            product, and a Korean one can also go to our server to look in the Korean food ministry's data. A photo of ingredients goes to{" "}
            <Source href="https://cloud.google.com/vision/docs/data-usage">Google's text reader</Source>, which doesn't save
            it, and neither do we. The map loads the area you look at from{" "}
            <Source href="https://openfreemap.org/privacy/">OpenFreeMap</Source>, which uses no cookies.
          </p>
          <p className="about__note">
            When you tell us a listing is right or wrong, we get your answer and the day, and nothing about you. A photo of a
            menu, certificate or entrance goes to our server, without the place and time your phone may have stored in it.
            We look at each photo before it appears on the site.
          </p>
          {COUNTS_VISITS && (
            <p className="about__note">
              We count visits with{" "}
              <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener noreferrer">
                GoatCounter
              </a>
              , without cookies. It counts the page, the site you came from, your country, language, browser and screen
              size, and doesn't store your IP address. What you type in search isn't sent.
            </p>
          )}
        </section>
      </div>
      <Contribute className="wrap about__contribute" />
    </>
  );
};

export default About;
