// Uses the live backend unless REACT_APP_API_URL is set
// (for example in .env.development.local, to use the local backend)
export const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://us-central1-halal-world-dc9dd.cloudfunctions.net/api/api-graph";

export const READ_LABEL_URL = API_URL.replace(/\/api-graph$/, "/read-label");
export const LISTINGS_URL = API_URL.replace(/\/api-graph$/, "/listings");
export const ADMIN_URL = API_URL.replace(/\/api-graph$/, "/admin");
export const KOREA_PRODUCT_URL = API_URL.replace(/\/api-graph$/, "/korea-product");
