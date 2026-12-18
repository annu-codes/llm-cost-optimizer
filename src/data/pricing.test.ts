import { describe, expect, it } from "vitest";
import { MODELS, PROVIDERS } from "./pricing";

describe("pricing data", () => {
  it("contains at least one model per configured provider", () => {
    for (const provider of PROVIDERS) {
      const modelsForProvider = MODELS.filter((m) => m.provider === provider.id);
      expect(modelsForProvider.length).toBeGreaterThan(0);
    }
  });

  it("ensures every model has a valid https sourceUrl, checkedOn date, and positive prices", () => {
    for (const model of MODELS) {
      expect(model.sourceUrl.startsWith("https://")).toBe(true);
      expect(model.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(model.inputPricePer1M).toBeGreaterThan(0);
      expect(model.outputPricePer1M).toBeGreaterThan(0);

      if (model.cacheWritePricePer1M !== null) {
        expect(model.cacheWritePricePer1M).toBeGreaterThan(0);
      }
      if (model.cacheReadPricePer1M !== null) {
        expect(model.cacheReadPricePer1M).toBeGreaterThan(0);
      }
      if (model.batchDiscountPercent !== null) {
        expect(model.batchDiscountPercent).toBeGreaterThan(0);
        expect(model.batchDiscountPercent).toBeLessThan(100);
      }
    }
  });
});
