import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { requestPosition } from "../../lib/geo";
import { t } from "../../lib/i18n";

// One box for everything, and a shortcut for people who are already there.
const HomeSearch = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const text = query.trim();
    navigate(`/search${text ? `?q=${encodeURIComponent(text)}` : ""}`);
  };

  return (
    <form className="home-search" role="search" onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor="home-query">
        {t("Search restaurants, mosques, shops, cities and E-numbers")}
      </label>
      <input
        id="home-query"
        className="field"
        type="search"
        placeholder={t("Place, dish, city or E-number")}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <Link to="/near" className="button home-search__near" onClick={requestPosition}>
        <NearMeIcon aria-hidden="true" />
        {t("Near me")}
      </Link>
      <button type="submit" className="button button--search">
        <SearchIcon aria-hidden="true" />
        {t("Search")}
      </button>
    </form>
  );
};

export default HomeSearch;
