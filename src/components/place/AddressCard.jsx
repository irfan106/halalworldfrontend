import React, { useRef, useState } from "react";
import CopyIcon from "@mui/icons-material/ContentCopyOutlined";
import TaxiIcon from "@mui/icons-material/LocalTaxiOutlined";
import CloseIcon from "@mui/icons-material/Close";

const PHRASES = {
  jp: { language: "Japanese", lang: "ja", request: "この住所までお願いします。", meaning: "Please take me to this address." },
  sk: { language: "Korean", lang: "ko", request: "이 주소로 가 주세요.", meaning: "Please take me to this address." },
};

// A full-screen card to hand to a taxi driver.
const AddressCard = ({ place }) => {
  const dialog = useRef(null);
  const [message, setMessage] = useState("");
  const phrase = PHRASES[place.country];
  if (!phrase) return null;
  const address = place.localAddress || place.address;
  if (!address) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setMessage("Address copied");
    } catch {
      setMessage("Couldn't copy. Press and hold the address instead.");
    }
  };

  return (
    <>
      <div className="address-actions">
        <button type="button" className="text-button" onClick={() => dialog.current.showModal()}>
          <TaxiIcon aria-hidden="true" />
          Show address to a driver
        </button>
        <button type="button" className="text-button" onClick={copy}>
          <CopyIcon aria-hidden="true" />
          {place.localAddress ? `Copy ${phrase.language} address` : "Copy address"}
        </button>
        <span role="status">{message}</span>
      </div>
      <dialog ref={dialog} className="driver-card" aria-label="Address for a driver">
        <button type="button" className="menu-button driver-card__close" aria-label="Close" onClick={() => dialog.current.close()}>
          <CloseIcon />
        </button>
        <p className="driver-card__request" lang={phrase.lang}>{phrase.request}</p>
        <p className="driver-card__name" lang={place.localName ? phrase.lang : undefined}>{place.localName || place.name}</p>
        <p className="driver-card__address" lang={place.localAddress ? phrase.lang : undefined}>{address}</p>
        {place.phone && <p className="driver-card__phone">☎ {place.phone}</p>}
        <p className="driver-card__meaning">
          “{phrase.meaning}”
          {place.localAddress
            ? " The address was matched from OpenStreetMap, so compare it with the map first."
            : ` We don't have this address in ${phrase.language} yet.`}
        </p>
      </dialog>
    </>
  );
};

export default AddressCard;
