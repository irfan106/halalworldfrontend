import React from "react";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import WebsiteIcon from "@mui/icons-material/Language";
import PhoneIcon from "@mui/icons-material/PhoneOutlined";
import { describeDistance } from "../../lib/geo";
import { describeOpening } from "../../lib/hours";
import { shopMapsUrl } from "../../lib/shops";
import ShopArt from "./ShopArt";
import { t } from "../../lib/i18n";

// "Supermarket in Tokyo"
export const describeShop = ({ kind, area }) =>
  kind && area ? t("{kind} in {area}", { kind: t(kind), area }) : (kind && t(kind)) || area;

const ShopCard = ({ shop, km }) => {
  const opening = describeOpening(shop);
  return (
    <li className="place-card shop-card">
      <ShopArt shop={shop} />
      <div className="shop-card__text">
        <h3>{shop.name}</h3>
        {shop.localName && <p>{shop.localName}</p>}
        <p>{describeShop(shop)}</p>
        {shop.address && <p>{shop.address}</p>}
        {(km !== undefined || opening) && (
          <p className="place-card__now">
            {km !== undefined && <strong>{describeDistance(km)}</strong>}
            {opening && <span className={opening.open ? "opening opening--open" : "opening"}>{opening.text}</span>}
          </p>
        )}
      </div>
      <div className="shop-card__links">
        <a href={shopMapsUrl(shop)} target="_blank" rel="noopener noreferrer" aria-label={t("Directions to {name}", { name: shop.name })}>
          <DirectionsIcon aria-hidden="true" />
          {t("Directions")}
        </a>
        {shop.phone && (
          <a href={`tel:${shop.phone.replace(/[^\d+]/g, "")}`} aria-label={t("Call {name}", { name: shop.name })}>
            <PhoneIcon aria-hidden="true" />
            {t("Call")}
          </a>
        )}
        {shop.website && (
          <a href={shop.website} target="_blank" rel="noopener noreferrer" aria-label={t("Website of {name}", { name: shop.name })}>
            <WebsiteIcon aria-hidden="true" />
            {t("Website")}
          </a>
        )}
      </div>
    </li>
  );
};

export default ShopCard;
