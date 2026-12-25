import { gql } from "@apollo/client";

// Every place in a country is loaded once and then searched in the browser.
// The API reads the whole country from the database for each request anyway,
// so this uses fewer reads than asking for one page at a time.
export const GET_RESTAURANTS = gql`
  query GetRestaurants($country: String!) {
    places: restaurants(country: $country, limit: 10000, offset: 0) {
      _id
      name
      description
      prefecture
      location
      access
      halalCertification
      pork
      alcohol
      prayerRoom
      muslimMenu
      officialPage
      imgUrl
      totalSeats
    }
  }
`;

export const GET_MOSQUES = gql`
  query GetMosques($country: String!) {
    places: mosques(country: $country, limit: 10000, offset: 0) {
      _id
      name
      location
      prefecture
      contact
      officialPageLink
    }
  }
`;
