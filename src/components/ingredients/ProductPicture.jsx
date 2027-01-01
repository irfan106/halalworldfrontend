import React, { useState } from "react";
import { BarcodeIcon, CameraIcon, IngredientsIcon } from "../icons";
import "./checks.css";

const ICONS = { product: BarcodeIcon, photo: CameraIcon, typed: IngredientsIcon };

// The icon stays until the picture has loaded, and when it never does.
const ProductPicture = ({ check: { kind, image } }) => {
  const [loaded, setLoaded] = useState("");
  const Icon = ICONS[kind] || IngredientsIcon;
  const isShown = Boolean(image) && loaded === image;
  return (
    <span className="product-picture">
      {!isShown && <Icon />}
      {image && <img src={image} alt="" hidden={!isShown} onLoad={() => setLoaded(image)} />}
    </span>
  );
};

export default ProductPicture;
