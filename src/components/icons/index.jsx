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
        <path d="M4 4 20 20" stroke="var(--icon-gap, var(--card))" strokeWidth="5" />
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

export const RestaurantIcon = (props) => (
  <Icon {...props}>
    <path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3" />
    <path d="M17.5 21V3c-2.4 1.6-3.5 4.4-3.5 7.4 0 1.7 1 2.8 3.5 2.8" />
  </Icon>
);

// A dome beside its minaret.
export const MosqueIcon = (props) => (
  <Icon {...props}>
    <path d="M2.8 20.5h18.4M4 20.5V8l1.4-3L6.8 8v12.5M9.5 20.5v-7h10v7" />
    <path d="M9.5 13.5c0-3.4 3-4.2 5-6.7 2 2.5 5 3.3 5 6.7M14.5 6.8V4M13 20.5v-2.2a1.5 1.5 0 0 1 3 0v2.2" />
  </Icon>
);

export const ShopIcon = (props) => (
  <Icon {...props}>
    <path d="M5 8h14l1 12.5H4Z" />
    <path d="M8.5 11V6.5a3.5 3.5 0 0 1 7 0V11" />
  </Icon>
);

export const TripIcon = (props) => (
  <Icon {...props}>
    <circle cx="5.5" cy="19" r="2" />
    <path d="M18 11.5c2-2.4 3-4.2 3-5.6a3 3 0 0 0-6 0c0 1.4 1 3.2 3 5.6Z" />
    <path d="M7.5 19h7.8c3 0 3-4.4 0-4.4H8.6c-3 0-3-4.6 0-4.6H12" />
  </Icon>
);

// The back of a packet under a magnifying glass.
export const IngredientsIcon = (props) => (
  <Icon {...props}>
    <path d="M18 8.5v-5H4.5v17H10M8 8h6M8 12h2.5" />
    <circle cx="15.5" cy="15.5" r="3.7" />
    <path d="m18.2 18.2 2.8 2.8" />
  </Icon>
);

export const RamadanIcon = (props) => (
  <Icon {...props}>
    <path d="M20 14.4A8.4 8.4 0 1 1 9.8 4 6.7 6.7 0 0 0 20 14.4Z" />
    <path d="M17 3.5v4M15 5.5h4" />
  </Icon>
);

export const QiblaIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.8 8.2-2.1 5.5-5.5 2.1 2.1-5.5Z" />
  </Icon>
);

// A suitcase with a crescent.
export const TravelPrayerIcon = (props) => (
  <Icon {...props}>
    <path d="M5 7.500h14a1.5 1.5 0 0 1 1.5 1.500v10a1.5 1.5 0 0 1-1.5 1.500H5A1.5 1.5 0 0 1 3.5 19V9A1.5 1.5 0 0 1 5 7.500ZM8.5 7.500V5A1.5 1.5 0 0 1 10 3.500h4A1.5 1.5 0 0 1 15.5 5v2.5" />
    <path d="M13.6 11a3.2 3.2 0 1 0 1.4 4.6 2.7 2.7 0 1 1-1.4-4.600Z" />
  </Icon>
);

export const CalendarIcon = (props) => (
  <Icon {...props}>
    <path d="M4 5.500h16v15H4ZM4 9.800h16M8 3.200v4M16 3.200v4" />
    <path d="M12 12.600v3l2 1.2" />
  </Icon>
);

export const AirportIcon = (props) => (
  <Icon {...props}>
    <path d="M20.4 3.6c-1.1-1.1-2.7-.7-3.6.2l-3.3 3.3-8.6-2-1.4 1.4 7 3.8-3.2 3.3-2.6-.4-1.2 1.2 3.9 2.1 2.1 3.9 1.2-1.2-.4-2.6 3.3-3.2 3.8 7 1.4-1.4-2-8.6 3.3-3.3c1-.8 1.4-2.4.3-3.5Z" />
  </Icon>
);

export const CityIcon = (props) => (
  <Icon {...props}>
    <path d="M2.8 20.5h18.4M4.5 20.5v-9H10v9M10 20.5v-17h6v17M16 9h3.5v11.5" />
    <path d="M13 7v.2M13 10.5v.2M13 14v.2M7.2 15v.2" />
  </Icon>
);

export const BarcodeIcon = (props) => (
  <Icon {...props}>
    <path d="M3 8V6a2 2 0 0 1 2-2h2M17 4h2a2 2 0 0 1 2 2v2M21 16v2a2 2 0 0 1-2 2h-2M7 20H5a2 2 0 0 1-2-2v-2" />
    <path d="M7.5 8.5v7M10.5 8.5v7M13.5 8.5v7M16.5 8.5v7" />
  </Icon>
);

export const CameraIcon = (props) => (
  <Icon {...props}>
    <path d="M5 7.5h2.2l1.3-2A1.2 1.2 0 0 1 9.5 5h5a1.2 1.2 0 0 1 1 .5l1.3 2H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2Z" />
    <circle cx="12" cy="13" r="3.4" />
  </Icon>
);

export const StoreIcon = (props) => (
  <Icon {...props}>
    <path d="M5 3.5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z" />
    <path d="M4.5 11.3v9.2h15v-9.2M10 20.5V15h4v5.5" />
  </Icon>
);

// A question in a speech bubble.
export const AskIcon = (props) => (
  <Icon {...props}>
    <path d="M6 4h12a3 3 0 0 1 3 3v7.500a3 3 0 0 1-3 3h-6L7.500 21v-3.500H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" />
    <path d="M10 9.200a2 2 0 1 1 2.900 1.800c-.6.3-.9.700-.9 1.300M12 14.400v.1" />
  </Icon>
);

// Days on a list, the first one ticked.
export const PlanIcon = (props) => (
  <Icon {...props}>
    <path d="M6 3.500h12A1.500 1.500 0 0 1 19.500 5v14a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 19V5A1.500 1.500 0 0 1 6 3.500Z" />
    <path d="m7.500 8.600 1.200 1.200 2-2.300M13.500 8.700h3M8 13h8.500M8 16.800h8.500" />
  </Icon>
);

export const PhoneAppIcon = (props) => (
  <Icon {...props}>
    <path d="M8 2.500h8A1.500 1.500 0 0 1 17.500 4v16a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 20V4A1.500 1.500 0 0 1 8 2.500Z" />
    <path d="M12 7v6.500M9.300 11l2.700 2.700 2.700-2.700M10.500 18h3" />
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
