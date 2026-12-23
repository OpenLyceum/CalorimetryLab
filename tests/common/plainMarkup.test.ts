/**
 * plainMarkup.test.ts
 *
 * RichText markup as text a screen reader can say, and no tag left in any calculation string.
 */

import { describe, expect, it } from "vitest";
import { plainMarkup } from "../../src/common/view/plainMarkup.js";
import stringsEn from "../../src/i18n/strings_en.json";
import stringsEs from "../../src/i18n/strings_es.json";
import stringsFr from "../../src/i18n/strings_fr.json";

describe("plainMarkup", () => {
  it("writes formulas in Unicode and sets off words in subscripts", () => {
    expect(plainMarkup("CaCl<sub>2</sub>(s) → Ca<sup>2+</sup>(aq) + 2Cl<sup>−</sup>(aq)")).toBe(
      "CaCl₂(s) → Ca²⁺(aq) + 2Cl⁻(aq)",
    );
    expect(plainMarkup("ΔT = T<sub>peak</sub> − T<sub>initial</sub>")).toBe("ΔT = T peak − T initial");
    expect(plainMarkup("Δ<sub>c</sub>H = Δ<sub>c</sub>U + Δn<sub>gas</sub>RT")).toBe("ΔcH = ΔcU + Δn gas RT");
    expect(plainMarkup("q<sub>échantillon</sub>")).toBe("q échantillon");
  });

  it("leaves no markup in any locale's strings", () => {
    for (const strings of [stringsEn, stringsEs, stringsFr]) {
      expect(plainMarkup(JSON.stringify(strings))).not.toMatch(/<\/?\w+>/);
    }
  });
});
