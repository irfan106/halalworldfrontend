import React from "react";
import { Link } from "react-router-dom";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import LanguageIcon from "@mui/icons-material/Language";
import PhoneIcon from "@mui/icons-material/PhoneOutlined";
import SeatsIcon from "@mui/icons-material/EventSeatOutlined";
import { QUESTIONS } from "../../data/questions";
import { DAY_NAMES, describeDay, describeOpening } from "../../lib/hours";
import { describeFact, directionsUrl, FACTS, mapEmbedUrl, placePath } from "../../lib/places";
import { describeBranch, needsBranchText } from "../../lib/pageMeta";
import ShareButton from "../controls/ShareButton";
import { AskIcon, FactIcon } from "../icons";
import AddressCard from "../place/AddressCard";
import FridayPrayer from "../place/FridayPrayer";
import NearbyPlaces from "../place/NearbyPlaces";
import StillCorrect from "../place/StillCorrect";
import VisitorPhotos from "../place/VisitorPhotos";
import PlaceArt from "./PlaceArt";
import { describeKind } from "./PlaceCard";
import SaveButton from "./SaveButton";
import { LANGUAGE, t, tx } from "../../lib/i18n";

const OpeningHours = ({ place }) => {
  const opening = describeOpening(place);
  if (!opening) return null;
  // Monday first, as printed on most shop doors.
  const days = [1, 2, 3, 4, 5, 6, 0];
  return (
    <details className="hours">
      <summary>
        <span className={opening.open ? "opening opening--open" : "opening"}>{opening.text}</span>
        <span className="hours__more">{t("All hours")}</span>
      </summary>
      <dl>
        {days.map((day) => (
          <div key={day}>
            <dt>{t(DAY_NAMES[day])}</dt>
            <dd>{describeDay(place.hours[day])}</dd>
          </div>
        ))}
      </dl>
      <p>
        {place.hoursUrl
          ? tx("From <a>the restaurant's website</a>. Holidays can differ.", {
              a: (words) => (
                <a key="a" href={place.hoursUrl} target="_blank" rel="noopener noreferrer">{words}</a>
              ),
            })
          : t("From {source}. Holidays can differ.", { source: place.hoursSource ? t(place.hoursSource) : "OpenStreetMap" })}
      </p>
    </details>
  );
};

// Written in English by the person who listed it, except for our own notes.
const DescriptionText = ({ text }) => {
  const isOurs = t(text) !== text;
  return (
    <p className="place-detail__description" lang={isOurs ? undefined : "en"} dir={isOurs || LANGUAGE.code === "en" ? undefined : "ltr"}>
      {t(text)}
    </p>
  );
};

const Certificate = ({ place }) => {
  const { certificate } = place;
  if (!certificate) return null;
  return (
    <section className="certificate">
      <h3>{t("Who certified it?")}</h3>
      <p>
        <strong>{certificate.by}</strong>
        {certificate.date && `, ${certificate.date}`}
      </p>
      <p className="certificate__source">
        {certificate.url ? (
          tx("From <a>{source}</a>.", {
            a: (words) => (
              <a key="a" href={certificate.url} target="_blank" rel="noopener noreferrer">{words}</a>
            ),
          }, { source: certificate.source })
        ) : (
          t("According to {source}.", { source: certificate.source })
        )}{" "}{t("Ask to see the current certificate.")}
      </p>
    </section>
  );
};

const FactTiles = ({ place }) => (
  <dl className="fact-tiles">
    {FACTS.map((fact) => {
      const [text, tone] = describeFact(place, fact);
      // The label already names these, so they only need a yes or no.
      const isPlain = tone === "unknown" || fact.key === "pork" || fact.key === "alcohol";
      return (
        <div key={fact.key} className={`is-${tone}`}>
          <FactIcon fact={fact.key} value={place.facts[fact.key]} />
          <dt>{fact.label}</dt>
          <dd>{isPlain ? text : place.facts[fact.key] === "yes" ? t("Yes") : t("No")}</dd>
        </div>
      );
    })}
    {place.seats && (
      <div>
        <SeatsIcon aria-hidden="true" />
        <dt>{t("Seats")}</dt>
        <dd>{place.seats}</dd>
      </div>
    )}
  </dl>
);

const Contact = ({ place }) =>
  place.website || place.phone ? (
    <ul className="place-detail__contact">
      {place.phone && (
        <li>
          <PhoneIcon aria-hidden="true" />
          <a href={`tel:${place.phone.replace(/[^\d+]/g, "")}`}>{place.phone}</a>
        </li>
      )}
      {place.website && (
        <li>
          <LanguageIcon aria-hidden="true" />
          <a href={place.website} target="_blank" rel="noopener noreferrer">
            {t("Visit website")}
          </a>
        </li>
      )}
    </ul>
  ) : null;

const PlaceDetail = ({ place, isPage }) => {
  const isRestaurant = place.type === "restaurants";
  const Heading = isPage ? "h1" : "h2";
  const Subheading = isPage ? "h2" : "h3";
  const reportParams = new URLSearchParams({
    type: "correction",
    kind: isRestaurant ? t("Restaurant") : t("Mosque"),
    name: [place.name, place.area].filter(Boolean).join(", "),
    url: window.location.origin + placePath(place),
  });
  const reportUrl = `/contact?${reportParams}`;

  return (
    <article className="place-detail">
      <div className="place-detail__main">
        {(isRestaurant || place.image) && <PlaceArt place={place} alt={place.name} isMain />}
        <Heading>{place.name}</Heading>
        {place.localName && <p className="place-detail__local">{place.localName}</p>}
        <p className="place-detail__kind">{describeKind(place)}</p>
        <OpeningHours place={place} />

        <div className="place-detail__actions">
          <a className="button button--primary" href={directionsUrl(place)} target="_blank" rel="noopener noreferrer">
            <DirectionsIcon aria-hidden="true" />
            {t("Directions")}
          </a>
          <SaveButton place={place} />
          <ShareButton title={place.name} path={placePath(place)} />
        </div>

        {isRestaurant && (
          <section>
            <Subheading>{t("Halal details")}</Subheading>
            <FactTiles place={place} />
            {QUESTIONS[place.country] && (
              <Link className="icon-link place-detail__ask" to={`/trip/questions?country=${place.country}`}>
                <AskIcon />
                {t("Ask the staff in {language}", { language: t(QUESTIONS[place.country].language) })}
              </Link>
            )}
          </section>
        )}
        {isRestaurant && <Certificate place={place} />}
        {!isRestaurant && <FridayPrayer place={place} Heading={Subheading} />}

        {(place.description || needsBranchText(place)) && (
          <section>
            <Subheading>{t("About this place")}</Subheading>
            {needsBranchText(place) && <p className="place-detail__description">{describeBranch(place)}</p>}
            {place.description && <DescriptionText text={place.description} />}
          </section>
        )}
        <VisitorPhotos place={place} Heading={Subheading} />
        <StillCorrect place={place} reportUrl={reportUrl} Heading={Subheading} />
      </div>

      <div className="place-detail__side">
        <section>
          <Subheading>{t("Getting there")}</Subheading>
          <p><bdi>{place.address || place.area}</bdi></p>
          {place.localAddress && (
            <p className="place-detail__local" lang={place.country === "jp" ? "ja" : "ko"}>{place.localAddress}</p>
          )}
          {place.station && <p className="place-detail__station"><bdi>{place.station}</bdi></p>}
          <AddressCard key={place.id} place={place} />
          <Contact place={place} />
        </section>
        <iframe
          className="place-detail__map"
          title={t("Map showing {name}", { name: place.name })}
          src={mapEmbedUrl(place)}
          loading="lazy"
          referrerPolicy="no-referrer"
        />

        <NearbyPlaces place={place} />

        <p className="place-detail__caution">
          {isRestaurant
            ? t("Menus and certificates change. Check with the restaurant before you order.")
            : t("Opening times and access can change. Call ahead if you can.")}
        </p>
      </div>
    </article>
  );
};

export default PlaceDetail;
