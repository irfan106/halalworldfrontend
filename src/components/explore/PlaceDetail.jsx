import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import LanguageIcon from "@mui/icons-material/Language";
import PhoneIcon from "@mui/icons-material/PhoneOutlined";
import ShareIcon from "@mui/icons-material/IosShare";
import { DAY_NAMES, describeDay, describeOpening } from "../../lib/hours";
import { describeFact, directionsUrl, FACTS, mapEmbedUrl, placePath } from "../../lib/places";
import { FACT_ICONS, FactIcon } from "../icons";
import AddressCard from "../place/AddressCard";
import FridayPrayer from "../place/FridayPrayer";
import NearbyPlaces from "../place/NearbyPlaces";
import SaveButton from "./SaveButton";

const ShareButton = ({ place }) => {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  const share = async () => {
    const url = window.location.origin + placePath(place);
    try {
      if (navigator.share) {
        await navigator.share({ title: place.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied");
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error.name !== "AbortError") setMessage("Couldn't copy link");
    }
  };

  return (
    <button type="button" className="button" onClick={share}>
      <ShareIcon aria-hidden="true" />
      <span aria-live="polite">{message || "Share"}</span>
    </button>
  );
};

const OpeningHours = ({ place }) => {
  const opening = describeOpening(place);
  if (!opening) return null;
  // Monday first, as printed on most shop doors.
  const days = [1, 2, 3, 4, 5, 6, 0];
  return (
    <details className="hours">
      <summary>
        <span className={opening.open ? "opening opening--open" : "opening"}>{opening.text}</span>
        <span className="hours__more">All hours</span>
      </summary>
      <dl>
        {days.map((day) => (
          <div key={day}>
            <dt>{DAY_NAMES[day]}</dt>
            <dd>{describeDay(place.hours[day])}</dd>
          </div>
        ))}
      </dl>
      <p>
        From{" "}
        {place.hoursUrl ? (
          <a href={place.hoursUrl} target="_blank" rel="noopener noreferrer">the restaurant's website</a>
        ) : (
          place.hoursSource || "OpenStreetMap"
        )}
        . Holidays can differ.
      </p>
    </details>
  );
};

const Certificate = ({ place }) => {
  const { certificate } = place;
  if (!certificate) return null;
  return (
    <section className="certificate">
      <h3>Who certified it?</h3>
      <p>
        <strong>{certificate.by}</strong>
        {certificate.date && `, ${certificate.date}`}
      </p>
      <p className="certificate__source">
        {certificate.url ? (
          <>
            From{" "}
            <a href={certificate.url} target="_blank" rel="noopener noreferrer">
              {certificate.source}
            </a>
            .
          </>
        ) : (
          `According to ${certificate.source}.`
        )}{" "}
        Ask to see the current certificate.
      </p>
    </section>
  );
};

const PlaceDetail = ({ place, isPage }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const isRestaurant = place.type === "restaurants";
  const Heading = isPage ? "h1" : "h2";
  const reportParams = new URLSearchParams({
    type: "correction",
    kind: isRestaurant ? "Restaurant" : "Mosque",
    name: [place.name, place.area].filter(Boolean).join(", "),
    url: window.location.origin + placePath(place),
  });
  const reportUrl = `/contact?${reportParams}`;

  return (
    <article className="place-detail">
      <div className="place-detail__main">
        {place.image && !imageFailed && (
          <img
            className="place-detail__image"
            src={place.image}
            alt={place.name}
            onError={() => setImageFailed(true)}
          />
        )}
        <Heading>{place.name}</Heading>
        {place.localName && <p className="place-detail__local">{place.localName}</p>}
        <p className="place-detail__address">{place.address || place.area}</p>
        {place.localAddress && (
          <p className="place-detail__local" lang={place.country === "jp" ? "ja" : "ko"}>{place.localAddress}</p>
        )}
        {place.station && <p className="place-detail__station">{place.station}</p>}
        <OpeningHours place={place} />

        <div className="place-detail__actions">
          <a className="button button--primary" href={directionsUrl(place)} target="_blank" rel="noopener noreferrer">
            <DirectionsIcon aria-hidden="true" />
            Directions
          </a>
          <SaveButton place={place} />
          <ShareButton place={place} />
        </div>
        <AddressCard key={place.id} place={place} />

        {isRestaurant && (
          <dl className="fact-table">
            {FACTS.map((fact) => {
              const [label, tone] = describeFact(place, fact);
              const Icon = FACT_ICONS[fact.key];
              return (
                <div key={fact.key}>
                  <dt>
                    <Icon />
                    {fact.label}
                  </dt>
                  <dd className={`fact fact--${tone}`}>
                    {tone !== "unknown" && <FactIcon fact={fact.key} value={place.facts[fact.key]} />}
                    {fact.key === "pork" || fact.key === "alcohol" || tone === "unknown"
                      ? label
                      : place.facts[fact.key] === "yes"
                      ? "Yes"
                      : "No"}
                  </dd>
                </div>
              );
            })}
            {place.seats && (
              <div>
                <dt>Seats</dt>
                <dd>{place.seats}</dd>
              </div>
            )}
          </dl>
        )}

        {isRestaurant && <Certificate place={place} />}
        {place.type === "mosques" && <FridayPrayer place={place} />}

        {place.description && <p className="place-detail__description">{place.description}</p>}
      </div>

      <div className="place-detail__side">
        {(place.website || place.phone) && (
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
                  Visit website
                </a>
              </li>
            )}
          </ul>
        )}

        <NearbyPlaces place={place} />

        <iframe
          className="place-detail__map"
          title={`Map showing ${place.name}`}
          src={mapEmbedUrl(place)}
          loading="lazy"
          referrerPolicy="no-referrer"
        />

        <p className="place-detail__caution">
          {isRestaurant
            ? "Menus and certificates change. Check with the restaurant before you order. "
            : "Opening times and access can change. Call ahead if you can. "}
          <Link to={reportUrl}>Report a mistake</Link>
        </p>
      </div>
    </article>
  );
};

export default PlaceDetail;
