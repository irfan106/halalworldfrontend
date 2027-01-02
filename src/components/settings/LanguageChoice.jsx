import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LANGUAGE, LANGUAGES, pathIn, setLanguage, t } from "../../lib/i18n";
import { createStore } from "../../lib/createStore";
import Dropdown from "../controls/Dropdown";
import "./language.css";

const OPTIONS = LANGUAGES.map(({ code, name }) => ({ value: code, label: name }));
const OFFERS = {
  ms: ["Laman web ini ada dalam Bahasa Melayu.", "Guna Bahasa Melayu"],
  id: ["Situs ini tersedia dalam Bahasa Indonesia.", "Gunakan Bahasa Indonesia"],
  ar: ["هذا الموقع متاح باللغة العربية.", "استخدم العربية"],
  ur: ["یہ ویب سائٹ اردو میں بھی دستیاب ہے۔", "اردو استعمال کریں"],
  hi: ["यह वेबसाइट हिन्दी में भी उपलब्ध है।", "हिन्दी में देखें"],
};

const useSwitch = () => {
  const [failed, setFailed] = useState(false);
  const { pathname, search, hash } = useLocation();
  const change = (code) => {
    setFailed(false);
    setLanguage(code, pathname + search + hash).catch(() => setFailed(true));
  };
  return { failed, change, pathname };
};

// In the settings panel.
const LanguageChoice = ({ onLeave }) => {
  const { failed, change } = useSwitch();
  return (
    <div className="language-choice">
      <Dropdown label={LANGUAGE.code === "en" ? "Language" : `${t("Language")} (Language)`} options={OPTIONS} value={LANGUAGE.code} onChange={change} />
      <p role="status">{failed && t("Check your internet connection, then try again.")}</p>
      {LANGUAGE.code !== "en" && (
        <p>
          {t("A native speaker hasn't checked this translation yet.")}{" "}
          <Link to="/contact" onClick={onLeave}>{t("Tell us what reads wrong")}</Link>
        </p>
      )}
    </div>
  );
};

// In the footer, each language in its own words. Links, so search engines find
// the other languages too.
export const LanguageLinks = () => {
  const { failed, change, pathname } = useSwitch();
  return (
    <div className="language-links" role="group" aria-label={t("Language")}>
      {LANGUAGES.map(({ code, name, isRightToLeft }) => (
        <a
          key={code}
          href={pathIn(code, pathname)}
          hrefLang={code}
          lang={code}
          dir={isRightToLeft ? "rtl" : "ltr"}
          aria-current={code === LANGUAGE.code ? "true" : undefined}
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            if (code !== LANGUAGE.code) change(code);
          }}
        >
          {name}
        </a>
      ))}
      <span role="status">{failed && t("Check your internet connection, then try again.")}</span>
    </div>
  );
};

const answered = createStore("halalworld.languageOffer", false);

// Once, to someone whose device is set to one of these languages.
export const LanguageOffer = () => {
  const isAnswered = answered.useValue();
  const { change } = useSwitch();
  const code = (window.navigator.language || "").slice(0, 2).toLowerCase();
  const offer = OFFERS[code];
  if (!offer || isAnswered || LANGUAGE.code !== "en") return null;
  const { isRightToLeft } = LANGUAGES.find((language) => language.code === code);
  return (
    <aside className="language-offer" aria-label="Language">
      <div className="wrap">
        <p lang={code} dir={isRightToLeft ? "rtl" : "ltr"}>{offer[0]}</p>
        <button
          type="button"
          className="button button--primary"
          lang={code}
          onClick={() => {
            answered.set(true);
            change(code);
          }}
        >
          {offer[1]}
        </button>
        <button type="button" className="button" onClick={() => answered.set(true)}>Stay in English</button>
      </div>
    </aside>
  );
};

export default LanguageChoice;
