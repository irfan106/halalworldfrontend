import React from "react";
import { MockedProvider } from "@apollo/client/testing";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SearchPage from "./SearchPage";

test("what someone searched for stays out of the title, which the visit counter sends", async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error("No network in tests"));
  render(
    <MockedProvider>
      <MemoryRouter initialEntries={["/search?q=private+words"]}>
        <SearchPage />
      </MemoryRouter>
    </MockedProvider>
  );
  expect(await screen.findByDisplayValue("private words")).toBeInTheDocument();
  expect(document.title).toBe("Search | Halal World");
});
