import React from "react";
import { Link } from "react-router-dom";
import HomeIcon from "@mui/icons-material/HomeOutlined";
import usePageTitle from "../../lib/usePageTitle";
import { t } from "../../lib/i18n";

const NotFound = () => {
  usePageTitle("Page not found");
  return (
    <div className="wrap notice">
      <h1>{t("This page doesn't exist")}</h1>
      <p>{t("The link may be old or mistyped. You can start again from the home page.")}</p>
      <Link className="button button--primary" to="/">
        <HomeIcon aria-hidden="true" />
        {t("Go to the home page")}
      </Link>
    </div>
  );
};

export default NotFound;
