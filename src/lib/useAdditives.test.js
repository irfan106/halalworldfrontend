import { render, screen } from "@testing-library/react";
import { useAdditives } from "./useAdditives";

const Probe = ({ skip }) => {
  const { loading, additives } = useAdditives({ skip });
  return <p>{loading ? "loading" : `${additives.length} numbers`}</p>;
};

beforeEach(() => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve([{ code: "E471", number: "471", name: "Mono- and Diglycerides of Fatty Acids" }]) }));
});

test("a list that isn't asked for yet counts as loading, so no number is called unknown", async () => {
  const { rerender } = render(<Probe skip />);
  expect(screen.getByText("loading")).toBeTruthy();
  expect(global.fetch).not.toHaveBeenCalled();
  rerender(<Probe skip={false} />);
  expect(await screen.findByText("1 numbers")).toBeTruthy();
});
