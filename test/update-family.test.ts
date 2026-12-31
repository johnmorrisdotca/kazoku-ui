import { describe, expect, it } from "vitest";
import { compareVersions, verdict, withMarkers, withPins, withVersion } from "../scripts/update-family.mjs";

const [S, E] = ["<!-- family:start -->", "<!-- family:end -->"];
const line = (range: string) => `{ "@johnmorrisdotca/kazoku-ui": "${range}", "three": "1.0.0" }`;

describe("update-family", () => {
  it("compares versions as numbers", () => {
    expect(compareVersions("^2.9.0", "2.10.0")).toBeLessThan(0);
    expect(compareVersions("2.9.0", "^2.9.0")).toBe(0);
  });
  it("raises an older range and leaves a newer one or a file alone", () => {
    expect(withVersion(line("^2.1.3"), "2.9.0")).toBe(line("^2.9.0"));
    expect(withVersion(line("^3.0.0"), "2.9.0")).toBe(line("^3.0.0"));
    expect(withVersion(line("workspace:*"), "2.9.0")).toBe(line("workspace:*"));
  });
  it("adds the block to a README without one", () => {
    expect(withMarkers(`# A\n\n${S}\n${E}\n`, S, E)).toBe(`# A\n\n${S}\n${E}\n`);
    expect(withMarkers("# A\n\n## The family\n\nText.\n\n## Licence\n\nMIT\n", S, E)).toBe(`# A\n\n## The family\n\nText.\n\n${S}\n${E}\n\n## Licence\n\nMIT\n`);
    expect(withMarkers("# A\n\n```sh\n## Licence\n```\n\n## Licence\n\nMIT\n", S, E)).toBe(`# A\n\n\`\`\`sh\n## Licence\n\`\`\`\n\n## The family\n\n${S}\n${E}\n\n## Licence\n\nMIT\n`);
    expect(withMarkers("# A\n", S, E)).toBe(`# A\n\n## The family\n\n${S}\n${E}\n`);
  });
  it("updates the pins of a family test", () => {
    expect(withPins("equal(FAMILY_TEMPLATE_VERSION, 'x'); equal(FAMILY.length, 55);", "y", 60)).toBe("equal(FAMILY_TEMPLATE_VERSION, 'y'); equal(FAMILY.length, 60);");
  });
  it("passes only when every run is complete and none failed", () => {
    const one = (status: string, conclusion: string) => ({ status, conclusion, workflowName: "CI" });
    expect(verdict([])).toBe("none");
    expect(verdict([one("completed", "success"), one("in_progress", "")])).toBe("running");
    expect(verdict([one("completed", "success"), one("completed", "skipped")])).toBe("passed");
    expect(verdict([one("completed", "cancelled")])).toBe("checks failed: CI");
  });
});
