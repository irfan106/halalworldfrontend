import React from "react";

// Google's Material Icons (Apache License 2.0), one file each, so that a page
// loads only the ones it shows.
const makeIcon = (name, shape) => {
  const Icon = ({ className = "", ...props }) => (
    <svg className={`material-icon ${className}`.trim()} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      {shape}
    </svg>
  );
  Icon.displayName = `${name}Icon`;
  return Icon;
};

export default makeIcon;
