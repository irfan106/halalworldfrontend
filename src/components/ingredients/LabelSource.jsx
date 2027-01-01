import React, { useEffect, useRef, useState } from "react";
import { addCheck, checkDate, checkName, makeCheck } from "../../lib/checks";
import { lookUpProduct, SOURCES } from "../../lib/products";
import { readPhoto } from "../../lib/labelText";
import { BarcodeIcon, CameraIcon } from "../icons";
import BarcodeScanner from "./BarcodeScanner";
import ProductPicture from "./ProductPicture";
import "./scanner.css";

const COPY_TIP = "You can still copy the text from the photo in your phone's gallery, then paste it here.";
const NO_INTERNET = "Looking up a product needs internet. Without it, type the words from the packet below.";

const PHOTO_PROBLEMS = {
  photo: "This photo didn't open. Try taking it again.",
  size: "This photo is too big. Try taking it again.",
  fast: "That's a lot of photos in a short time. Wait ten minutes, then try again.",
  limit: `Photo reading has reached today's limit. ${COPY_TIP}`,
  offline: "The photo couldn't be sent. Check your internet connection, or type the words from the packet below.",
  reader: `The photo couldn't be read just now. ${COPY_TIP}`,
};

const ProductCard = ({ product, isReopened }) => (
  <>
    {product.image && <ProductPicture check={{ ...product, kind: "product" }} />}
    <div>
      <h3>{checkName(product)}</h3>
      {product.brand && <p>{product.brand}</p>}
      <p>
        {!product.ingredients
          ? "Nobody has added its ingredients yet. Take a photo of them instead."
          : isReopened
          ? `You checked this on ${checkDate(product)}. Compare it with your packet: recipes change.`
          : "Compare this with your packet: recipes change."}
      </p>
      <p className="label-found__source">
        From{" "}
        <a href={product.link} target="_blank" rel="noopener noreferrer">
          {SOURCES[product.source] || SOURCES.off}
        </a>
        {product.updated && `, last changed ${product.updated}`}
      </p>
    </div>
  </>
);

const LabelCard = ({ source: { check, photo, isReopened } }) => (
  <>
    {photo ? <img src={photo} alt="Your label" /> : check.image && <ProductPicture check={check} />}
    <div>
      <h3>{check.kind === "photo" && !check.name ? "Text read from your photo" : checkName(check)}</h3>
      <p>
        {isReopened
          ? `You checked this on ${checkDate(check)}. Compare the text with your packet: recipes change.`
          : check.kind === "photo"
          ? "Compare it with the packet, and correct anything that's missing or wrong."
          : "Kept with the text you typed in."}
      </p>
    </div>
  </>
);

// Scan a barcode or photograph the ingredients. Either one fills the text box,
// so the answer always comes from words the visitor can see and correct.
const LabelSource = ({ source, onSource, onText }) => {
  const [isScanning, setIsScanning] = useState(false);
  const current = useRef(source);
  useEffect(() => {
    current.current = source;
  }, [source]);

  // An answer only counts if nothing else was chosen in the meantime.
  const run = async (message, work) => {
    const waiting = { kind: "wait", text: message };
    current.current = waiting;
    onText("");
    onSource(waiting);
    const [next, text] = await work();
    if (current.current !== waiting) return;
    if (next.check?.ingredients) addCheck(next.check);
    onSource(next);
    onText(text);
  };

  const scan = (code) => {
    setIsScanning(false);
    run("Looking up the product…", async () => {
      try {
        const product = await lookUpProduct(code);
        return product
          ? [{ kind: "product", check: makeCheck("product", product) }, product.ingredients]
          : [{ kind: "problem", text: `Nobody has added barcode ${code} yet. Take a photo of the ingredients instead.` }, ""];
      } catch {
        return [{ kind: "problem", text: navigator.onLine === false ? NO_INTERNET : "The product list didn't answer. Try again, or take a photo of the ingredients." }, ""];
      }
    });
  };

  const choosePhoto = (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    // The product was found without ingredients: this is a photo of them.
    const { check } = source || {};
    const product = check?.kind === "product" && !check.ingredients ? check : {};
    run("Reading the photo…", async () => {
      try {
        const { photo, text } = await readPhoto(file);
        return text
          ? [{ kind: "photo", photo, check: makeCheck("photo", { ...product, ingredients: text }) }, text]
          : [{ kind: "problem", text: "No text found in this photo. Move closer, in good light, and hold the packet flat." }, ""];
      } catch ({ message }) {
        return [{ kind: "problem", text: PHOTO_PROBLEMS[message] || PHOTO_PROBLEMS.reader }, ""];
      }
    });
  };

  return (
    <div className="label-source">
      <div className="label-source__ways">
        <button type="button" onClick={() => setIsScanning(true)}>
          <BarcodeIcon />
          <span>
            <strong>Scan the barcode</strong>
            <small>Quick, when the product is listed</small>
          </span>
        </button>
        <label>
          <input type="file" accept="image/*" onChange={choosePhoto} />
          <CameraIcon />
          <span>
            <strong>Photo the ingredients</strong>
            <small>Works on any packet, best up close</small>
          </span>
        </label>
      </div>
      <div role="status">
        {source && (
          <div className={`label-found label-found--${source.kind}`}>
            {source.kind === "product" ? (
              <ProductCard product={source.check} isReopened={source.isReopened} />
            ) : source.check ? (
              <LabelCard source={source} />
            ) : (
              <p>{source.text}</p>
            )}
          </div>
        )}
      </div>
      {isScanning && <BarcodeScanner onFound={scan} onClose={() => setIsScanning(false)} />}
    </div>
  );
};

export default LabelSource;
