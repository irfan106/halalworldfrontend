import React, { useCallback, useState } from "react";
import { CITIES } from "../../data/cities";
import { COUNTRIES } from "../../lib/countries";
import { localDay } from "../../lib/localDay";
import { readJson } from "../../lib/storage";
import { useIsNear } from "../../lib/useIsNear";
import useNow from "../../lib/useNow";
import usePageTitle from "../../lib/usePageTitle";
import Contribute from "./Contribute";
import EatSection from "./EatSection";
import Hero from "./Hero";
import InstallApp from "./InstallApp";
import LabelTeaser from "./LabelTeaser";
import PraySection from "./PraySection";
import RecentPlaces from "./RecentPlaces";
import TravelSection from "./TravelSection";
import "./home.css";

// The first city listed for a country stands for it.
const mainCity = (country) => CITIES.find((city) => city.country === country);

const firstCity = () => {
  const last = readJson("halalworld.country", "");
  return mainCity(COUNTRIES[last] ? last : "jp");
};

const Home = () => {
  usePageTitle("");
  // One choice of city sets the sky, the restaurants and the prayer times.
  const [city, setCity] = useState(firstCity);
  // The place lists are large, so they wait until someone scrolls towards them.
  const [lists, listsReady] = useIsNear();
  const day = localDay(city, useNow());
  const setCountry = useCallback(
    (country) => setCity((current) => (country === current.country ? current : mainCity(country))),
    []
  );

  return (
    <>
      <Hero country={city.country} city={city} day={day} />
      <RecentPlaces />
      <div ref={lists}>
        <EatSection country={city.country} onCountry={setCountry} ready={listsReady} />
        <PraySection
          city={city}
          onCity={(id) => setCity(CITIES.find((item) => item.id === id))}
          day={day}
          ready={listsReady}
        />
      </div>
      <TravelSection />
      <InstallApp />
      <LabelTeaser />
      <Contribute />
    </>
  );
};

export default Home;
