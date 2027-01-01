import React, { useState } from "react";
import { Link } from "react-router-dom";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import UndoIcon from "@mui/icons-material/Undo";
import { listFindings, scanLabel, summarise } from "../../lib/additives";
import { checkDate, checkName, getShopping, removeFromShopping, restoreShopping, setInBasket, useShopping } from "../../lib/checks";
import { PAGES } from "../../lib/pageMeta";
import { useAdditives } from "../../lib/useAdditives";
import usePageTitle from "../../lib/usePageTitle";
import { IngredientsIcon, ShopIcon } from "../icons";
import ProductPicture from "../ingredients/ProductPicture";
import "../ingredients/packet.css";
import SavedHead from "./SavedHead";

const ShoppingListPage = () => {
  usePageTitle(PAGES["/saved/shopping-list"].title);
  const items = useShopping();
  const { index, loading, error } = useAdditives({ skip: items.length === 0 });
  const [removed, setRemoved] = useState(null);

  // Worked out again when we can. Without a connection, the answer from that day.
  const answerOf = (item) => {
    if (loading || error) return item.answer;
    const result = scanLabel(item.ingredients, index);
    return summarise(listFindings(result), result);
  };
  const remove = (item) => {
    setRemoved({ text: checkName(item), list: getShopping() });
    removeFromShopping(item.id);
  };
  const removeBought = () => {
    const bought = items.filter(({ isInBasket }) => isInBasket);
    setRemoved({ text: bought.length === 1 ? checkName(bought[0]) : `${bought.length} products`, list: getShopping() });
    restoreShopping(items.filter(({ isInBasket }) => !isInBasket));
  };
  const hasBought = items.some(({ isInBasket }) => isInBasket);

  return (
    <>
      <SavedHead title={items.length === 0 ? "Your shopping list is empty" : "Shopping list"}>
        <p>
          {items.length === 0
            ? "Check a product first, then add it here with its answer. No account needed."
            : "Products you checked, with what we found. Kept on this device until you clear your browser data."}
        </p>
      </SavedHead>
      <div className="wrap saved">
        {items.length > 0 && (
          <ul className="shopping">
            {items.map((item) => {
              const [tone, headline] = answerOf(item);
              const name = checkName(item);
              return (
                <li key={item.id} className={`packet--${tone}${item.isInBasket ? " is-bought" : ""}`}>
                  <ProductPicture check={item} />
                  <div className="shopping__text">
                    <h2>{name}</h2>
                    {item.brand && <p>{item.brand}</p>}
                    <p className="shopping__answer">{headline}</p>
                    <small>Checked {checkDate(item)}</small>
                  </div>
                  <div className="shopping__actions">
                    <label className="basket-tick">
                      <input
                        type="checkbox"
                        checked={item.isInBasket}
                        onChange={(event) => setInBasket(item.id, event.target.checked)}
                        aria-label={`${name} is in the basket`}
                      />
                      <span>
                        <ShopIcon />
                        {item.isInBasket ? "In the basket" : "Put in basket"}
                      </span>
                    </label>
                    <Link className="icon-link" to="/numbers#label" state={{ check: item }} aria-label={`See the label of ${name}`}>
                      <IngredientsIcon />
                      See the label
                    </Link>
                    <button type="button" className="text-button" aria-label={`Remove ${name}`} onClick={() => remove(item)}>
                      <DeleteIcon aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="shopping-end">
          <Link className="button button--primary" to="/numbers#label">
            <IngredientsIcon />
            {items.length === 0 ? "Check a product" : "Check another product"}
          </Link>
          {hasBought && (
            <button type="button" className="button" onClick={removeBought}>
              Remove what's in the basket
            </button>
          )}
          {items.length > 0 && <p>Recipes change. Compare the packet in the shop with the label you checked.</p>}
        </div>
      </div>
      {removed && (
        <div className="saved-undo" role="status">
          <p>
            Removed <strong>{removed.text}</strong>
          </p>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              restoreShopping(removed.list);
              setRemoved(null);
            }}
          >
            <UndoIcon aria-hidden="true" />
            Put it back
          </button>
          <button type="button" className="menu-button" aria-label="Dismiss" onClick={() => setRemoved(null)}>
            <CloseIcon />
          </button>
        </div>
      )}
    </>
  );
};

export default ShoppingListPage;
