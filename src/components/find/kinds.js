import { MosqueIcon, RestaurantIcon, ShopIcon } from "../icons";

// The three kinds of place, with the same colours on the map and in the lists.
export const KINDS = [
  { key: "restaurants", title: "Eat", label: "Restaurants", one: "restaurant", Icon: RestaurantIcon, color: "#f3b61f", ink: "#1c2b23" },
  { key: "mosques", title: "Pray", label: "Places to pray", one: "place to pray", Icon: MosqueIcon, color: "#17633a", ink: "#ffffff" },
  { key: "shops", title: "Shop", label: "Halal shops", one: "halal shop", Icon: ShopIcon, color: "#25627d", ink: "#ffffff" },
];

export const kindOf = (key) => KINDS.find((kind) => kind.key === key);
