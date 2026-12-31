import React, { useEffect, useRef, useState } from "react";
import { lookUpProduct } from "../../lib/products";
import { readPhoto } from "../../lib/labelText";
import { BarcodeIcon, CameraIcon } from "../icons";
import BarcodeScanner from "./BarcodeScanner";
import "./scanner.css";

const COPY_TIP = "You can still copy the text from the photo in your phone's gallery, then paste it here.";
const PHOTO_PROBLEMS = {
  photo: "This photo didn't open. Try taking it again.",
  size: "This photo is too big. Try taking it again.",
  fast: "That's a lot of photos in a short time. Wait ten minutes, then try again.",
  limit: `Photo reading has reached today's limit. ${COPY_TIP}`,
  offline: "The photo couldn't be sent. Check your internet connection, then try again.",
  reader: `The photo couldn't be read just now. ${COPY_TIP}`,
};

// The picture only shows once it has loaded: their picture server can be slow.
const ProductCard = ({ product }) => (
  <>
    {product.image && (
      <img key={product.image} src={product.image} alt="" hidden onLoad={(event) => { event.target.hidden = false; }} />
    )}
    <div>
      <h3>{product.name || `Barcode ${product.code}`}</h3>
      {product.brand && <p>{product.brand}</p>}
      <p>
        {product.ingredients
          ? "Compare this with your packet: recipes change."
          : "Nobody has added its ingredients yet. Take a photo of them instead."}
      </p>
      <p className="label-found__source">
        From{" "}
        <a href={product.link} target="_blank" rel="noopener noreferrer">
          Open Food Facts
        </a>
        {product.updated && `, last changed ${product.updated}`}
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
    onSource(next);
    onText(text);
  };

  const scan = (code) => {
    setIsScanning(false);
    run("Looking up the product…", async () => {
      try {
        const product = await lookUpProduct(code);
        return product
          ? [{ kind: "product", product }, product.ingredients]
          : [{ kind: "problem", text: `Nobody has added barcode ${code} yet. Take a photo of the ingredients instead.` }, ""];
      } catch {
        return [{ kind: "problem", text: "The product list didn't answer. Try again, or take a photo of the ingredients." }, ""];
      }
    });
  };

  const choosePhoto = (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    run("Reading the photo…", async () => {
      try {
        const { photo, text } = await readPhoto(file);
        return text
          ? [{ kind: "photo", photo }, text]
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
              <ProductCard product={source.product} />
            ) : source.kind === "photo" ? (
              <>
                <img src={source.photo} alt="Your label" />
                <div>
                  <h3>Text read from your photo</h3>
                  <p>Compare it with the packet, and correct anything that's missing or wrong.</p>
                </div>
              </>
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
