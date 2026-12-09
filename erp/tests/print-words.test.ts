// Amount in words on printed tax invoices (pure, no database).
import { describe, expect, it } from "vitest";
import { aedInWords } from "@/server/print/words";

describe("aedInWords", () => {
  it("spells dirhams and fils like the client's invoice", () => {
    expect(aedInWords("78663.00")).toBe("SEVENTY EIGHT THOUSAND SIX HUNDRED SIXTY THREE DIRHAMS AND 00 FILS");
    expect(aedInWords("8172.16")).toBe("EIGHT THOUSAND ONE HUNDRED SEVENTY TWO DIRHAMS AND 16 FILS");
  });
  it("handles zero, one, rounding and large amounts", () => {
    expect(aedInWords("0")).toBe("ZERO DIRHAMS AND 00 FILS");
    expect(aedInWords("1.5")).toBe("ONE DIRHAM AND 50 FILS");
    expect(aedInWords("0.995")).toBe("ONE DIRHAM AND 00 FILS");
    expect(aedInWords("1200015.07")).toBe("ONE MILLION TWO HUNDRED THOUSAND FIFTEEN DIRHAMS AND 07 FILS");
  });
});
