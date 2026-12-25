import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const LabelTeaser = () => {
  const navigate = useNavigate();
  const [text, setText] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    navigate("/numbers", { state: { label: text } });
  };

  return (
    <section className="label-teaser">
      <div className="wrap label-teaser__grid">
        <figure className="food-label">
          <figcaption>Strawberry wafers, 120 g</figcaption>
          <p>
            <strong>Ingredients:</strong> wheat flour, sugar, vegetable oil, strawberry powder,
            emulsifier (<mark className="mark mark--doubtful">E471</mark>), acid (
            <mark className="mark mark--halal">E330</mark>), colour (
            <mark className="mark mark--haram">E120</mark>), salt.
          </p>
          <dl>
            <div>
              <dt className="mark mark--haram">E120</dt>
              <dd>Cochineal, a red colour made from insects</dd>
            </div>
            <div>
              <dt className="mark mark--doubtful">E471</dt>
              <dd>Can come from plant fat or pork fat</dd>
            </div>
            <div>
              <dt className="mark mark--halal">E330</dt>
              <dd>Citric acid</dd>
            </div>
          </dl>
        </figure>

        <form className="label-teaser__form" onSubmit={handleSubmit}>
          <h2>Not sure about the snack in your hand?</h2>
          <p>
            Paste the ingredients and we'll highlight the additives to watch for. It also spots pork,
            lard, gelatin and alcohol on Japanese and Korean labels.
          </p>
          <label htmlFor="teaser-label">Ingredients</label>
          <textarea
            id="teaser-label"
            className="field"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="For example: sugar, gelatin, E471, 豚肉, 젤라틴"
          />
          <button type="submit" className="button button--primary">
            Check ingredients
          </button>
        </form>
      </div>
    </section>
  );
};

export default LabelTeaser;
