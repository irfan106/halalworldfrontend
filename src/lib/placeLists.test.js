import rows from "../data/places-japan.json";
import { fromOpenStreetMap } from "./placeExtras";
import { fromListRow, toListRow } from "./placeLists";

test("a place comes out of the list file as it went in", () => {
  ["restaurants", "mosques"].forEach((type) =>
    rows[type].forEach((raw) => {
      const place = { ...fromOpenStreetMap(raw, type, "jp"), sharesText: false };
      const file = JSON.parse(JSON.stringify(toListRow(place)));
      expect(fromListRow(file, type, "jp")).toEqual(place);
    })
  );
});
