import React, { useRef, useState } from "react";
import CopyIcon from "@mui/icons-material/ContentCopyOutlined";
import TaxiIcon from "@mui/icons-material/LocalTaxiOutlined";
import CloseIcon from "@mui/icons-material/Close";
import { t } from "../../lib/i18n";

const PHRASES = {
  jp: { language: t("Japanese"), lang: "ja", request: "この住所までお願いします。", meaning: t("Please take me to this address.") },
  sk: { language: t("Korean"), lang: "ko", request: "이 주소로 가 주세요.", meaning: t("Please take me to this address.") },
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
      setMessage(t("Address copied"));
    } catch {
      setMessage(t("Couldn't copy. Press and hold the address instead."));
    }
  };

  return (
    <>
      <div className="address-actions">
        <button type="button" className="text-button" onClick={() => dialog.current.showModal()}>
          <TaxiIcon aria-hidden="true" />
          {t("Show address to a driver")}
        </button>
        <button type="button" className="text-button" onClick={copy}>
          <CopyIcon aria-hidden="true" />
          {place.localAddress ? t("Copy {language} address", { language: phrase.language }) : t("Copy address")}
        </button>
        <span role="status">{message}</span>
      </div>
      <dialog ref={dialog} className="driver-card" aria-label={t("Address for a driver")}>
        <button type="button" className="menu-button driver-card__close" aria-label={t("Close")} onClick={() => dialog.current.close()}>
          <CloseIcon />
        </button>
        <p className="driver-card__request" lang={phrase.lang}>{phrase.request}</p>
        <p className="driver-card__name" lang={place.localName ? phrase.lang : undefined}>{place.localName || place.name}</p>
        <p className="driver-card__address" lang={place.localAddress ? phrase.lang : undefined}>{address}</p>
        {place.phone && <p className="driver-card__phone">☎ {place.phone}</p>}
        <p className="driver-card__meaning">
          “{phrase.meaning}”
          {place.localAddress
            ? " " + t("The address was matched from OpenStreetMap, so compare it with the map first.")
            : " " + t("We don't have this address in {language} yet.", { language: phrase.language })}
        </p>
      </dialog>
    </>
  );
};

export default AddressCard;
