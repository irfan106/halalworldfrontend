import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import { COUNTRY_LIST } from "../../lib/countries";
import Dropdown from "../controls/Dropdown";
import { MosqueIcon, RestaurantIcon } from "../icons";

const HomeSearch = ({ country, onCountry }) => {
  const navigate = useNavigate();
  const [type, setType] = useState("restaurants");
  const [query, setQuery] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const text = query.trim();
    navigate(`/${type}/${country}${text ? `?q=${encodeURIComponent(text)}` : ""}`);
  };

  return (
    <form className="home-search" role="search" onSubmit={handleSubmit}>
      <fieldset className="home-search__types">
        <legend className="visually-hidden">What are you looking for?</legend>
        {[
          ["restaurants", "Restaurants", RestaurantIcon],
          ["mosques", "Mosques", MosqueIcon],
        ].map(([value, label, Icon]) => (
          <label key={value}>
            <input
              type="radio"
              name="type"
              value={value}
              checked={type === value}
              onChange={() => setType(value)}
            />
            <span>
              <Icon />
              {label}
            </span>
          </label>
        ))}
      </fieldset>
      <div className="home-search__fields">
        <Dropdown
          label="Country"
          hideLabel
          options={COUNTRY_LIST.map(({ code, name }) => ({ value: code, label: name }))}
          value={country}
          onChange={onCountry}
        />
        <label className="visually-hidden" htmlFor="home-query">
          City, station or name
        </label>
        <input
          id="home-query"
          className="field"
          type="search"
          placeholder="City, station or name"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit" className="button button--search">
          <SearchIcon aria-hidden="true" />
          Search
        </button>
      </div>
    </form>
  );
};

export default HomeSearch;
