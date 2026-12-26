import React, { useState } from "react";
import DishArt, { dishBackdrop } from "./DishArt";

// Turns each drawing a little, so two of the same dish don't look copied.
const turnFor = (id) => [...String(id)].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 8 * 45;

// The restaurant's own photo, or a drawing of its kind of food.
const PlaceArt = ({ place, alt = "" }) => {
  const [hasFailed, setHasFailed] = useState(false);
  const food = place.foods?.[0]?.key;
  if (place.image && !hasFailed) {
    return (
      <div className="place-art">
        <img src={place.image} alt={alt} loading="lazy" decoding="async" onError={() => setHasFailed(true)} />
      </div>
    );
  }
  return (
    <div className="place-art place-art--drawn" style={{ background: dishBackdrop(food) }}>
      <DishArt food={food} turn={food ? turnFor(place.id) : 0} />
    </div>
  );
};

export default PlaceArt;
