import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createGroup } from "@/lib/group";
import { GroupList } from "./GroupList";

describe("GroupList", () => {
  it("links to each group's own page and shows who's in it", () => {
    const trip = createGroup("Trip", ["Ana", "Ben"]);
    const flat = createGroup("Flat", ["Cal"]);

    const html = renderToStaticMarkup(<GroupList groups={[trip, flat]} />);

    expect(html).toContain(`href="/groups/${trip.id}"`);
    expect(html).toContain(`href="/groups/${flat.id}"`);
    expect(html).toContain("Ana, Ben");
    expect(html).toContain("$0.00 spent");
  });
});
