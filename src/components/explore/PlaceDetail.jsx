import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import LanguageIcon from "@mui/icons-material/Language";
import PhoneIcon from "@mui/icons-material/PhoneOutlined";
import ShareIcon from "@mui/icons-material/IosShare";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { describeFact, directionsUrl, FACTS, mapEmbedUrl, placePath } from "../../lib/places";
import { FACT_ICONS } from "./PlaceRow";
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

const PlaceDetail = ({ place }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const isRestaurant = place.type === "restaurants";
  const reportParams = new URLSearchParams({
    type: "correction",
    kind: isRestaurant ? "Restaurant" : "Mosque",
    name: [place.name, place.area].filter(Boolean).join(", "),
    url: window.location.origin + placePath(place),
  });

  return (
    <article className="place-detail">
      {place.image && !imageFailed && (
        <img
          className="place-detail__image"
          src={place.image}
          alt={place.name}
          onError={() => setImageFailed(true)}
        />
      )}
      <h2>{place.name}</h2>
      {place.localName && <p className="place-detail__local">{place.localName}</p>}
      <p className="place-detail__address">{place.address || place.area}</p>
      {place.station && <p className="place-detail__station">{place.station}</p>}

      <div className="place-detail__actions">
        <a className="button button--primary" href={directionsUrl(place)} target="_blank" rel="noopener noreferrer">
          <DirectionsIcon aria-hidden="true" />
          Directions
        </a>
        <SaveButton place={place} />
        <ShareButton place={place} />
      </div>

      {isRestaurant && (
        <dl className="fact-table">
          {FACTS.map((fact) => {
            const [label, tone] = describeFact(place, fact);
            const Icon = FACT_ICONS[tone] || HelpOutlineIcon;
            return (
              <div key={fact.key}>
                <dt>{fact.label}</dt>
                <dd className={`fact fact--${tone}`}>
                  <Icon aria-hidden="true" />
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

      {place.description && <p className="place-detail__description">{place.description}</p>}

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
        <Link to={`/contact?${reportParams}`}>Report a mistake</Link>
      </p>
    </article>
  );
};

export default PlaceDetail;
