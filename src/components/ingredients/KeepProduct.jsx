import React, { useState } from "react";
import { Link } from "react-router-dom";
import AddIcon from "@mui/icons-material/PlaylistAdd";
import DoneIcon from "@mui/icons-material/PlaylistAddCheck";
import { addToShopping, changeCheck, removeFromShopping, useShopping } from "../../lib/checks";

// Puts the label on the shopping list. A label without a name gets one first.
const KeepProduct = ({ check, answer, onKeep }) => {
  const shopping = useShopping();
  const [name, setName] = useState("");

  if (check && shopping.some(({ id }) => id === check.id)) {
    return (
      <div className="keep-product" role="status">
        <p>
          <DoneIcon aria-hidden="true" />
          On your shopping list
        </p>
        <Link to="/saved/shopping-list">Open the list</Link>
        <button type="button" className="text-button" onClick={() => removeFromShopping(check.id)}>
          Take it off
        </button>
      </div>
    );
  }

  const keep = (event) => {
    event.preventDefault();
    const given = name.trim();
    if (!check?.name && !given) return;
    const kept = onKeep(given);
    if (given) changeCheck(kept.id, { name: kept.name });
    addToShopping(kept, answer);
    setName("");
  };
  return (
    <form className="keep-product" onSubmit={keep}>
      {!check?.name && (
        <>
          <label htmlFor="product-name">What is it?</label>
          <input
            id="product-name"
            className="field"
            value={name}
            maxLength={80}
            required
            autoComplete="off"
            placeholder="Strawberry wafers"
            onChange={(event) => setName(event.target.value)}
          />
        </>
      )}
      <button type="submit" className="button">
        <AddIcon aria-hidden="true" />
        Add to shopping list
      </button>
    </form>
  );
};

export default KeepProduct;
