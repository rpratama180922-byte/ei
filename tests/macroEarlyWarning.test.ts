import { describe, expect, it } from "vitest";
import {
  buildMacroEarlyWarningPayload,
  evaluateCrisisProbability,
  LiveMacroSeriesBundle,
} from "../src/engines/macroEarlyWarningEngine";
import { resolveHubAndTab, UNIFIED_HUBS } from "../src/lib/moduleCatalog";

const SAMPLE_BUNDLE: LiveMacroSeriesBundle = {
  seriesByCode: {
    IDN_CPI_YOY: [
      { date: "2025-04-01", value: 2.55 },
      { date: "2025-05-01", value: 2.61 },
      { date: "2025-06-01", value: 2.68 },
      { date: "2025-07-01", value: 2.59 },
      { date: "2025-08-01", value: 2.62 },
      { date: "2025-09-01", value: 2.66 },
      { date: "2025-10-01", value: 2.7 },
      { date: "2025-11-01", value: 2.65 },
      { date: "2025-12-01", value: 2.71 },
      { date: "2026-01-01", value: 2.74 },
      { date: "2026-02-01", value: 2.69 },
      { date: "2026-03-01", value: 2.76 },
    ],
    FX_USD_IDR: [
      { date: "2025-06-01", value: 15650 },
      { date: "2025-07-01", value: 15720 },
      { date: "2025-08-01", value: 15810 },
      { date: "2025-09-01", value: 15680 },
      { date: "2025-10-01", value: 15740 },
      { date: "2025-11-01", value: 15830 },
      { date: "2025-12-01", value: 15790 },
      { date: "2026-01-01", value: 15850 },
      { date: "2026-02-01", value: 15740 },
      { date: "2026-03-01", value: 15890 },
    ],
  },
  latestByCode: {
    IDN_GDP_YOY: { value: 5.05, prev: 4.98, date: "2026-03-01", source: "BPS Indonesia", unit: "% YoY" },
    IDN_PMI_MFG: { value: 51.4, prev: 50.9, date: "2026-03-01", source: "S&P Global", unit: "Index" },
    IDN_CPI_YOY: { value: 2.76, prev: 2.69, date: "2026-03-01", source: "BPS Indonesia", unit: "% YoY" },
    IDN_BI_RATE: { value: 5.75, prev: 5.75, date: "2026-03-01", source: "Bank Indonesia", unit: "%" },
    FX_USD_IDR: { value: 15890, prev: 15740, date: "2026-03-01", source: "Bank Indonesia", unit: "IDR/USD" },
    USA_FED_RATE: { value: 4.5, prev: 4.5, date: "2026-03-01", source: "FRED", unit: "%" },
  },
  revisionsByCode: {},
  company: {
    name: "PT Nusantara Manufaktur Tbk",
    industry: "Manufacturing & Industrial",
    revenueIdr: 4_850_000_000_000,
    ebitdaIdr: 880_000_000_000,
    totalDebtIdr: 1_950_000_000_000,
    floatingRateDebtIdr: 820_000_000_000,
    usdDebtIdrEq: 640_000_000_000,
    importCostSharePct: 44,
    fxHedgeRatioPct: 45,
  },
};

describe("Module 02: Macro Intelligence & Early Warning System", () => {
  it("builds a complete 6-pillar Data Center with metadata and revision history", () => {
    const payload = buildMacroEarlyWarningPayload(SAMPLE_BUNDLE, "Ensemble");
    const pillars = new Set(payload.dataCenterIndicators.map((i) => i.pillar));
    expect(pillars.size).toBe(6);
    expect(pillars.has("growth")).toBe(true);
    expect(pillars.has("inflation")).toBe(true);
    expect(pillars.has("monetary")).toBe(true);
    expect(pillars.has("external")).toBe(true);
    expect(pillars.has("labor")).toBe(true);
    expect(pillars.has("financial_stability")).toBe(true);

    for (const ind of payload.dataCenterIndicators) {
      expect(ind.sourceName.length).toBeGreaterThan(2);
      expect(ind.observationDate).toBeTruthy();
      expect(ind.revisionHistory.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("classifies economic regimes multidimensionally (non-mutually exclusive)", () => {
    const payload = buildMacroEarlyWarningPayload(SAMPLE_BUNDLE, "Ensemble");
    expect(payload.layer1Descriptive.regimes.length).toBe(7);
    const activeRegimes = payload.layer1Descriptive.regimes.filter((r) => r.active);
    expect(activeRegimes.length).toBeGreaterThanOrEqual(2);
  });

  it("monitors all 9 EWS signals and enforces the multi-signal confirmation rule", () => {
    const payload = buildMacroEarlyWarningPayload(SAMPLE_BUNDLE, "Ensemble");
    expect(payload.earlyWarningSystem.signals).toHaveLength(9);
    expect(payload.earlyWarningSystem.heatmapQuarters).toHaveLength(8);
    expect(payload.earlyWarningSystem.multiSignalRule.toLowerCase()).toContain("satu indikator");
    for (const sig of payload.earlyWarningSystem.signals) {
      expect(sig.trend8Q).toHaveLength(8);
      expect(sig.stressScore).toBeGreaterThanOrEqual(0);
      expect(sig.stressScore).toBeLessThanOrEqual(100);
    }
  });

  it("calibrates Crisis Probability Engine and reacts monotonically to macro stress", () => {
    const calm = evaluateCrisisProbability({
      yieldCurveSlopeBps: 90,
      creditSpreadBps: 140,
      fxVolatilityPct: 5.5,
      fxReserveMonthsImport: 7.5,
      manufacturingPmi: 53.0,
      capitalFlowUsdBn: 3.0,
      cpiYoyPct: 2.5,
      debtToGdpPct: 36,
      nplRatioPct: 2.0,
    });
    const severe = evaluateCrisisProbability({
      yieldCurveSlopeBps: -45,
      creditSpreadBps: 410,
      fxVolatilityPct: 18.0,
      fxReserveMonthsImport: 3.4,
      manufacturingPmi: 45.2,
      capitalFlowUsdBn: -8.5,
      cpiYoyPct: 7.4,
      debtToGdpPct: 68,
      nplRatioPct: 5.2,
    });

    expect(severe.crisisProbability12mPct).toBeGreaterThan(calm.crisisProbability12mPct + 30);
    expect(severe.recessionProbability12mPct).toBeGreaterThan(calm.recessionProbability12mPct + 20);
    expect(severe.multiSignalConfirmationCount).toBeGreaterThanOrEqual(6);
    expect(severe.modelCalibration.brierScoreOos).toBeGreaterThan(0);
    expect(severe.modelCalibration.aucRocOos).toBeGreaterThan(0.75);
    expect(severe.falsePositiveNegativeHistory.historicalEpisodes.length).toBeGreaterThanOrEqual(4);
    expect(severe.basisLabel).toContain("BUKAN KEPASTIAN");
  });

  it("produces 7 mandatory walk-forward forecasts, 4-stage policy attribution, narrative divergence, 8 prescriptive domains & 14-section report", () => {
    const payload = buildMacroEarlyWarningPayload(SAMPLE_BUNDLE, "ARIMA");

    // 7 predictive targets with all mandatory fields
    expect(payload.layer3Predictive.forecasts).toHaveLength(7);
    for (const fc of payload.layer3Predictive.forecasts) {
      expect(fc.lower95).toBeLessThanOrEqual(fc.lower80);
      expect(fc.lower80).toBeLessThanOrEqual(fc.upper80);
      expect(fc.upper80).toBeLessThanOrEqual(fc.upper95);
      expect(fc.modelUsed).toBeTruthy();
      expect(fc.dataCutoff).toBeTruthy();
      expect(fc.modelUncertainty).toBeTruthy();
    }

    // 4-stage policy attribution with confounders
    expect(payload.policyIntelligence.length).toBeGreaterThanOrEqual(4);
    for (const pol of payload.policyIntelligence) {
      expect(pol.announcementSummary).toBeTruthy();
      expect(pol.implementationStatus).toBeTruthy();
      expect(pol.expectedImpact).toBeTruthy();
      expect(pol.observedImpact).toBeTruthy();
      expect(pol.confoundingFactorsTested.length).toBeGreaterThanOrEqual(2);
    }

    // Narrative divergence detector
    expect(payload.narrativeDivergence.series).toHaveLength(12);
    expect(payload.narrativeDivergence.diagnosisSummary.length).toBeGreaterThan(20);

    // 8 prescriptive corporate domains grounded in positive IDR values
    expect(payload.layer4Prescriptive.actions).toHaveLength(8);
    for (const act of payload.layer4Prescriptive.actions) {
      expect(act.estimatedFinancialImpactIdr).toBeGreaterThan(0);
    }

    // Standardized 14-section output
    expect(payload.report14Sections.sections).toHaveLength(14);
  });

  it("routes macro_early_warning inside macro_hub while preserving exactly 10 unified hubs", () => {
    expect(UNIFIED_HUBS).toHaveLength(10);
    const resolved = resolveHubAndTab("macro_early_warning");
    expect(resolved.hub.id).toBe("macro_hub");
    expect(resolved.subTab).toBe("macro_early_warning");
  });
});
