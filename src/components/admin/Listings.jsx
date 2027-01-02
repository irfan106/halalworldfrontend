import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import { getNewId } from "../../lib/adminSession";
import { COUNTRY_LIST } from "../../lib/countries";
import { filterPlaces } from "../../lib/places";
import { usePlaces } from "../../lib/usePlaces";
import Dropdown from "../controls/Dropdown";
import LoadingRows from "../explore/LoadingRows";
import ListingForm from "./ListingForm";
import { describeTrouble } from "./trouble";

const LISTS = [["restaurants", "Restaurants"], ["mosques", "Mosques and prayer rooms"]].flatMap(([type, title]) =>
  COUNTRY_LIST.map(({ code, name }) => ({ value: `${type}/${code}`, label: `${title} in ${name}` }))
);
const SHOWN = 20;

const emptyPlace = (type, country, id) => ({
  id, type, country, isNew: true, name: "", localName: "", area: "", address: "", localAddress: "", station: "", phone: "",
  website: "", description: "", coords: null, hours: null,
  facts: { certified: "unknown", pork: "unknown", alcohol: "unknown", prayerRoom: "unknown", muslimMenu: "unknown" },
});

const Listings = () => {
  const [params, setParams] = useSearchParams();
  const [type, country, id] = (params.get("place") || "restaurants/jp").split("/");
  const [query, setQuery] = useState("");
  const [added, setAdded] = useState(null);
  const [message, setMessage] = useState("");
  const { places, loading, error } = usePlaces(type, country);
  const areas = useMemo(() => [...new Set(places.map(({ area }) => area).filter(Boolean))].sort(), [places]);
  const found = useMemo(() => (query.trim() ? filterPlaces(places, { query }) : []), [places, query]);
  const open = (placeId, text = "") => {
    setMessage(text);
    setParams({ place: [type, country, placeId].filter(Boolean).join("/") }, { state: { keepScroll: true } });
  };

  if (loading) return <LoadingRows count={3} label="Loading listings" />;
  if (error) return <div className="notice"><p role="alert">The listings didn't load. Check your internet connection, then reload the page.</p></div>;

  const place = id && (places.find((item) => item.id === id) || (added?.id === id ? added : null));
  if (place) {
    return (
      <ListingForm
        key={place.id}
        place={place}
        areas={areas}
        onClose={(text) => open("", text)}
      />
    );
  }

  const add = async () => {
    try {
      const newId = await getNewId();
      setAdded(emptyPlace(type, country, newId));
      open(newId);
    } catch (problem) {
      setMessage(describeTrouble(problem.message));
    }
  };

  return (
    <section className="admin__part">
      <h2>Find a listing</h2>
      <div className="admin__find">
        <Dropdown label="List" options={LISTS} value={`${type}/${country}`} onChange={(value) => setParams({ place: value }, { state: { keepScroll: true } })} />
        <div>
          <label htmlFor="admin-search">Name, city or address</label>
          <div className="search-field">
            <SearchIcon aria-hidden="true" />
            <input id="admin-search" className="field" type="search" value={query} onChange={(event) => {
                setQuery(event.target.value);
                setMessage("");
              }}
            />
          </div>
        </div>
      </div>
      <p className="admin__message" role="status">
        {message || (id ? "That listing isn't in this list. It may be closed or hidden: look under Corrections." : "")}
        {!message && query.trim() && `${found.length} found${found.length > SHOWN ? `, the first ${SHOWN} shown` : ""}.`}
      </p>
      <ul className="admin-results">
        {found.slice(0, SHOWN).map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => open(item.id)}>
              <strong>{item.name}</strong>
              <span>{item.address || item.area}</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="button" onClick={add}>
        <AddIcon aria-hidden="true" />
        Add a new place to this list
      </button>
    </section>
  );
};

export default Listings;
