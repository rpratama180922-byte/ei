import { describe, expect, it } from "vitest";
import {
  buildGlobalIntelligencePayload,
  computeGeopoliticalContagionIndex,
  computeHhi,
  GCI_WEIGHTS,
  runSupplyChainDigitalTwin,
} from "../src/engines/globalGeoeconomicEngine.ts";
import { resolveHubAndTab } from "../src/lib/moduleCatalog.ts";

const SAMPLE_MACRO = {
  idnCpiYoy: 2.76,
  idnGdpYoy: 5.05,
  idnBiRate: 5.75,
  usdIdr: 15890,
  brentUsd: 78.2,
  coalUsd: 124.5,
  cpoUsd: 940.0,
  idnPmi: 51.4,
  usaFedRate: 4.5,
  latestObservationDate: "2026-03-01",
};

const SAMPLE_COMPANY = {
  companyName: "PT Nusantara Manufaktur Tbk",
  industry: "Manufacturing",
  revenueIdr: 4_850_000_000_000,
  cogsIdr: 3_250_000_000_000,
  opexIdr: 720_000_000_000,
  logisticsIdr: 295_000_000_000,
  ebitdaIdr: 880_000_000_000,
  importCostSharePct: 44,
  energyShareOfCogsPct: 18,
  fxHedgeRatioPct: 45,
  usdRevenueSharePct: 18,
};

describe("Module 01: Global Intelligence & Geoeconomic Risk Engine", () => {
  it("keeps GCI component weights summing exactly to 1.0 and computes deterministic scores", () => {
    const weightSum = Object.values(GCI_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(Number(weightSum.toFixed(6))).toBe(1);

    const low = computeGeopoliticalContagionIndex({
      tradeExposure: 25,
      commodityExposure: 20,
      financialExposure: 30,
      strategicDependency: 22,
      geographicProximity: 15,
      historicalTransmission: 20,
    });
    expect(low.category).toBe("Low");
    expect(low.score).toBeLessThan(35);
    expect(low.uncertaintyPlusMinus).toBeGreaterThanOrEqual(2.5);

    const severe = computeGeopoliticalContagionIndex({
      tradeExposure: 90,
      commodityExposure: 85,
      financialExposure: 80,
      strategicDependency: 92,
      geographicProximity: 88,
      historicalTransmission: 82,
    });
    expect(severe.category).toBe("Severe");
    expect(severe.score).toBeGreaterThanOrEqual(75);
  });

  it("computes exact Herfindahl-Hirschman Index (HHI) and concentration bands", () => {
    const monopoly = computeHhi([100]);
    expect(monopoly.hhi).toBe(10000);
    expect(monopoly.concentrationBand).toContain("Highly Concentrated");

    const equalFour = computeHhi([25, 25, 25, 25]);
    expect(equalFour.hhi).toBe(2500);
    expect(equalFour.normalizedHhi).toBe(0);

    const diversified = computeHhi([10, 10, 10, 10, 10, 10, 10, 10, 10, 10]);
    expect(diversified.hhi).toBe(1000);
    expect(diversified.concentrationBand).toContain("Unconcentrated");
  });

  it("runs Supply Chain Digital Twin across Order 1, 2, 3 without mutating company baseline", () => {
    const snapshotBefore = structuredClone(SAMPLE_COMPANY);
    const mild = runSupplyChainDigitalTwin(
      {
        supplierHaltCountry: "NONE",
        supplierHaltSeverityPct: 0,
        disruptedChokepoint: "NONE",
        chokepointDisruptionDays: 0,
        commodityPriceSpikePct: 5,
        importTariffShiftPp: 2,
        commodityProductionDropPct: 0,
        naturalDisasterSeverity: 10,
      },
      SAMPLE_COMPANY,
      SAMPLE_MACRO
    );
    const severe = runSupplyChainDigitalTwin(
      {
        supplierHaltCountry: "CHN",
        supplierHaltSeverityPct: 75,
        disruptedChokepoint: "MALACCA",
        chokepointDisruptionDays: 45,
        commodityPriceSpikePct: 45,
        importTariffShiftPp: 20,
        commodityProductionDropPct: 25,
        naturalDisasterSeverity: 70,
      },
      SAMPLE_COMPANY,
      SAMPLE_MACRO
    );

    expect(SAMPLE_COMPANY).toEqual(snapshotBefore);
    expect(severe.basisLabel).toContain("MODEL-BASED");
    expect(severe.glMutationPolicy).toContain("READ-ONLY GL");
    expect(severe.compositeDisruptionIndex).toBeGreaterThan(mild.compositeDisruptionIndex);
    expect(severe.directOrder1.cogsImpactIdr).toBeGreaterThan(mild.directOrder1.cogsImpactIdr);
    expect(severe.spilloverOrder3.totalEbitdaImpactIdr).toBeLessThan(
      mild.spilloverOrder3.totalEbitdaImpactIdr
    );
    expect(severe.fanChartQuarters).toHaveLength(8);
    for (const q of severe.fanChartQuarters) {
      expect(q.p10Optimistic).toBeGreaterThanOrEqual(q.p50MedianScenario);
      expect(q.p50MedianScenario).toBeGreaterThanOrEqual(q.p90SevereTail);
    }
  });

  it("generates complete 4-layer payload, 3 scenarios, 8 prescriptive domains, and 10-field source register", () => {
    const payload = buildGlobalIntelligencePayload(SAMPLE_MACRO, SAMPLE_COMPANY);

    expect(payload.layer1Descriptive.countries).toHaveLength(10);
    expect(payload.layer1Descriptive.chokepoints).toHaveLength(5);
    expect(payload.layer1Descriptive.eventsTimeline.length).toBeGreaterThanOrEqual(4);
    expect(payload.layer3Predictive.scenarios).toHaveLength(3);
    expect(payload.layer4Prescriptive.recommendations).toHaveLength(8);
    expect(payload.climateEconomicRisk.transmissionChain).toHaveLength(7);
    expect(payload.strategicInsights.keyFindings).toHaveLength(5);
    expect(payload.researchDossier.visualDashboardInventory).toHaveLength(8);

    // Verify all 10 required metadata fields on every Data Source Register record
    for (const src of payload.dataSourceRegister) {
      expect(src.sourceName).toBeTruthy();
      expect(src.sourceUrl).toMatch(/^https?:\/\//);
      expect(src.publicationDate).toBeTruthy();
      expect(src.observationDate).toBeTruthy();
      expect(src.retrievalTimestamp).toBeTruthy();
      expect(src.geographicCoverage).toBeTruthy();
      expect(src.unit).toBeTruthy();
      expect(src.frequency).toBeTruthy();
      expect(src.methodology).toBeTruthy();
      expect(src.dataQualityStatus).toBeTruthy();
    }

    // Verify hub routing keeps global_geoeconomic cleanly inside macro_hub
    const resolved = resolveHubAndTab("global_geoeconomic");
    expect(resolved.hub.id).toBe("macro_hub");
    expect(resolved.subTab).toBe("global_geoeconomic");
  });
});
