import fixes from "../data/listing-fixes.json";

// Some restaurants are in the database twice, under slightly different names.
export const copyOf = (id) => fixes.copies[id];
