import React from "react";
import { Link } from "react-router-dom";
import { areaLabel, listPath } from "../../lib/areas";
import { describeWait } from "../../lib/localDay";
import { useIsDark } from "../../lib/preferences";
import HeroScene from "./HeroScene";
import HomeSearch from "./HomeSearch";
import { t } from "../../lib/i18n";

const POPULAR = {
  jp: ["Tokyo", "Osaka", "Kyoto"],
  sk: ["Seoul", "Busan", "Jeju-do"],
  cand: ["Ontario", "Quebec", "Alberta"],
};

const STARS = [
  [5, 5], [19, 7], [34, 4], [47, 8], [60, 5], [69, 44], [73, 12], [79, 33], [83, 8], [86, 48],
  [90, 22], [93, 41], [95, 9], [98, 28],
];

// The sky shows the real time of day in the chosen country.
const Hero = ({ country, city, day }) => {
  const { progress, clock, next } = day;
  // In dark colours it is always night here, so the sky doesn't glare.
  const isNightMode = useIsDark();
  const phase = isNightMode ? "night" : day.phase;
  const isDark = isNightMode || day.isDark;
  const orbit = {
    left: `${77 + progress * 17}%`,
    top: `${56 - Math.sin(Math.PI * progress) * 42}%`,
  };

  return (
    <section className={`hero hero--${phase}`}>
      <div className="hero__sky" aria-hidden="true">
        {STARS.map(([left, top]) => (
          <i key={left} className="hero__star" style={{ left: `${left}%`, top: `${top}%` }} />
        ))}
        <i className={isDark ? "hero__orb hero__orb--moon" : "hero__orb"} style={orbit} />
      </div>
      <HeroScene />

      <div className="wrap hero__content">
        <h1>{t("Halal food and a place to pray, wherever you land")}</h1>
        <p className="hero__lead">
          {t("Restaurants, mosques and prayer rooms in Japan, South Korea and Canada, with what's certified and what's served.")}
        </p>
        <HomeSearch />
      </div>

      <div className="hero__ground">
        <div className="wrap">
          <p className="hero__popular">
            <span>{t("Popular:")}</span>
            {POPULAR[country].map((area) => (
              <Link key={area} to={listPath("restaurants", country, area)}>
                {areaLabel(area)}
              </Link>
            ))}
          </p>
          <p>
            <strong>
              {t("{clock} in {name}", { clock, name: city.name })}
            </strong>{" "}
            {t("{name} is in {wait}", { name: next.name, wait: describeWait(next.minutes) })}
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
