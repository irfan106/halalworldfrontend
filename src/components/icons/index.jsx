import React from "react";

// Halal World's own icons. One line weight, round ends, a 24 unit grid. A
// slash means the place doesn't have or serve it.
const Icon = ({ children, slash, className = "", ...props }) => (
  <svg
    className={`hw-icon ${className}`}
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    {children}
    {slash && (
      <>
        <path d="M4 4 20 20" stroke="var(--icon-gap, #fff)" strokeWidth="5" />
        <path d="M4 4 20 20" />
      </>
    )}
  </svg>
);

// An eight-pointed seal with a tick.
export const CertifiedIcon = (props) => (
  <Icon {...props}>
    <path d="M12 2.5 14.8 5.3H18.7V9.2L21.5 12 18.7 14.8V18.7H14.8L12 21.5 9.2 18.7H5.3V14.8L2.5 12 5.3 9.2V5.3H9.2Z" />
    <path d="m8.7 12.2 2.3 2.3 4.4-4.8" />
  </Icon>
);

export const PorkIcon = (props) => (
  <Icon {...props}>
    <path d="M5.2 9.2 4 4.6 8.4 6.2a9 9 0 0 1 7.2 0L20 4.6l-1.2 4.6a7.6 7.6 0 0 1 1.2 4c0 4-3.6 6.8-8 6.8s-8-2.8-8-6.8a7.6 7.6 0 0 1 1.2-4Z" />
    <ellipse cx="12" cy="14.4" rx="3.7" ry="2.5" />
    <path d="M10.8 14.3v.2M13.2 14.3v.2M8.6 10.4v.1M15.4 10.4v.1" />
  </Icon>
);

export const AlcoholIcon = (props) => (
  <Icon {...props}>
    <path d="M7 3h10l-.6 5.6a4.4 4.4 0 0 1-8.8 0Z" />
    <path d="M7.4 7.2h9.2M12 13v7.5M8.5 20.5h7" />
  </Icon>
);

// A mihrab arch over a prayer mat.
export const PrayerRoomIcon = (props) => (
  <Icon {...props}>
    <path d="M4.5 20.5V11c0-3.6 3.6-5 7.5-8.5C15.9 6 19.5 7.4 19.5 11v9.5Z" />
    <path d="M9 20.5v-6.8c0-1.7 1.4-2.4 3-3.9 1.6 1.5 3 2.2 3 3.9v6.8" />
  </Icon>
);

export const MuslimMenuIcon = (props) => (
  <Icon {...props}>
    <path d="M5 3.5h14v17H5Z" />
    <path d="M13.9 6.9a3 3 0 1 0 1.3 4.3 2.5 2.5 0 1 1-1.3-4.3ZM8.5 17h7" />
  </Icon>
);

export const WomenIcon = (props) => (
  <Icon {...props}>
    <path d="M12 3c-3.2 0-5.2 2.4-5.2 5.6 0 3.4-1.3 4.7-2.3 5.9 1.8 1.3 4.3 2 7.5 2s5.7-.7 7.5-2c-1-1.2-2.3-2.5-2.3-5.9C17.2 5.4 15.2 3 12 3Z" />
    <circle cx="12" cy="9" r="2.6" />
    <path d="M7 16v4.5M17 16v4.5" />
  </Icon>
);

export const WuduIcon = (props) => (
  <Icon {...props}>
    <path d="M4 5.5h9a4 4 0 0 1 4 4V11h-4V9.5H4M8 5.5V3M5.8 3h4.4" />
    <path d="M15 14.2c1.3 1.6 2 2.7 2 3.7a2 2 0 0 1-4 0c0-1 .7-2.1 2-3.7Z" />
  </Icon>
);

export const ParkingIcon = (props) => (
  <Icon {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
    <path d="M9.5 17V7.5h3.3a2.9 2.9 0 0 1 0 5.8H9.5" />
  </Icon>
);

export const FridayIcon = (props) => (
  <Icon {...props}>
    <path d="M3.5 20.5h17M5.5 20.5v-6.5h13v6.5M7 14c0-3.2 2.7-4 5-6.3 2.3 2.3 5 3.1 5 6.3M12 7.7V5.5" />
    <path d="M12.7 2.3a1.7 1.7 0 1 0 .9 2.6" />
  </Icon>
);

export const ClockIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.2V12l3.2 2" />
  </Icon>
);

export const FACT_ICONS = {
  certified: CertifiedIcon,
  pork: PorkIcon,
  alcohol: AlcoholIcon,
  prayerRoom: PrayerRoomIcon,
  muslimMenu: MuslimMenuIcon,
};

export const FactIcon = ({ fact, value }) => {
  const Shape = FACT_ICONS[fact];
  return <Shape slash={value === "no"} />;
};
