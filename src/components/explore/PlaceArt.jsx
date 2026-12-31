import React, { useState } from "react";
import { useIsNear } from "../../lib/useIsNear";
import DishArt, { dishBackdrop } from "./DishArt";

// Turns each drawing a little, so two of the same dish don't look copied.
const turnFor = (id) => [...String(id)].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 8 * 45;

// The restaurant's own photo, or a drawing of its kind of food. Some photos are
// 2 MB, so in a list each one waits until it is nearly on screen: browsers
// start on "lazy" photos several screens early. `isMain` is the photo at the
// top of a page, which can't wait.
const PlaceArt = ({ place, alt = "", isMain }) => {
  const [box, isNear] = useIsNear();
  const [hasFailed, setHasFailed] = useState(false);
  const food = place.foods?.[0]?.key;
  if (place.image && !hasFailed) {
    return (
      <div ref={box} className="place-art">
        {(isMain || isNear) && (
          <img src={place.image} alt={alt} decoding="async" onError={() => setHasFailed(true)} />
        )}
      </div>
    );
  }
  return (
    <div ref={box} className="place-art place-art--drawn" style={{ background: dishBackdrop(food) }}>
      <DishArt food={food} turn={food ? turnFor(place.id) : 0} />
    </div>
  );
};

export default PlaceArt;
