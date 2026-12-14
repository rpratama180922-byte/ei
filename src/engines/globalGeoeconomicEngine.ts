/**
 * Module 01: Global Intelligence & Geoeconomic Risk Engine
 *
 * Deterministic quantitative core for:
 *  - Geopolitical Contagion Index (GCI) with explicit component weights & uncertainty bounds
 *  - Herfindahl-Hirschman Index (HHI) for trade & supplier concentration
 *  - Global Trade Network graph & Commodity Flow Sankey baseline
 *  - Interactive Supply Chain Digital Twin (Order 1 / Order 2 / Order 3 propagation + GL read-only IDR impact)
 *  - Climate Economic Risk 7-stage transmission model
 *  - Four-Layer Analysis (Descriptive, Diagnostic, Predictive 3-Scenario, Prescriptive 8-Domain)
 *  - 12-Section Institutional Research Dossier & Data Source Governance Register
 */

export type FactClassification =
  | "verified_fact"
  | "media_report"
  | "institutional_estimate"
  | "assumption"
  | "hypothesis";

export type DataQualityStatus =
  | "verified_official"
  | "institutional_estimate"
  | "media_corroborated"
  | "model_based_estimate"
  | "partial_coverage";

export interface DataSourceRecord {
  id: string;
  sourceName: string;
  sourceUrl: string;
  publicationDate: string;
  observationDate: string;
  retrievalTimestamp: string;
  geographicCoverage: string;
  unit: string;
  frequency: string;
  methodology: string;
  dataQualityStatus: DataQualityStatus;
  factClassification: FactClassification;
  indicatorsCovered: string[];
  limitations: string;
}

export interface GciComponentBreakdown {
  tradeExposure: number; // weight 0.25
  commodityExposure: number; // weight 0.20
  financialExposure: number; // weight 0.18
  strategicDependency: number; // weight 0.17
  geographicProximity: number; // weight 0.10
  historicalTransmission: number; // weight 0.10
}

export interface CountryGeoeconomicProfile {
  iso3: string;
  nameId: string;
  nameEn: string;
  region: string;
  lon: number;
  lat: number;
  geopoliticalRiskScore: number; // 0-100 composite
  gciComponents: GciComponentBreakdown;
  gciScore: number; // computed deterministically from weights
  gciCategory: "Low" | "Elevated" | "High" | "Severe";
  gciUncertaintyPlusMinus: number;
  gciDeltaQoQ: number;
  tradeConcentrationHhi: number; // 0-10000
  topTradePartnerSharePct: number;
  importDependencyPct: number;
  exportDependencyPct: number;
  strategicCommodityExposure: string[];
  dependencyVector: {
    trade: number;
    energy: number;
    minerals: number;
    foodAgri: number;
    semiconductors: number;
    financialUsd: number;
  };
  climateRiskScore: number; // 0-100
  climateDrivers: {
    extremeWeatherSeverity: number;
    agriculturalOutputImpactPct: number;
    energySupplyVulnerability: number;
    foodPricePassThroughPct: number;
    industrialProductivityRiskPct: number;
    insuranceExposureUsdBn: number;
    estimatedGdpDragPct: number;
  };
  bilateralExportShareToIdnPct: number;
  bilateralImportShareFromIdnPct: number;
}

export interface GeopoliticalEventItem {
  id: string;
  eventDate: string;
  publicationDate: string;
  titleId: string;
  titleEn: string;
  category: "tariff_trade" | "maritime_chokepoint" | "sanction_export_control" | "commodity_policy" | "climate_shock";
  countriesInvolved: string[];
  affectedSectors: string[];
  affectedCommodities: string[];
  severity: "Critical" | "High" | "Medium";
  classification: FactClassification;
  corroboratingSources: string[];
  historicalComparison: string;
  transmissionChannel: string;
}

export interface TradeRouteChokepoint {
  id: string;
  name: string;
  region: string;
  lon: number;
  lat: number;
  globalOilSharePct: number;
  globalContainerSharePct: number;
  indonesiaTradeRelevancePct: number;
  vulnerabilityScore: number; // 0-100
  avgRerouteDays: number;
  freightSurchargeEstimatePct: number;
  basisLabel: "Institutional Maritime Baseline (UNCTAD / EIA)";
}

export interface SupplyChainVulnerabilityNode {
  id: string;
  commodityOrInput: string;
  sector: string;
  supplierHhi: number; // 0-10000
  routeVulnerability: number; // 0-100
  substitutabilityRisk: number; // 0-100
  annualExposureUsdBn: number;
  topSuppliers: Array<{ country: string; sharePct: number }>;
  indonesiaPosition: "Net Exporter" | "Net Importer" | "Dual-Exposed";
  riskTier: "Critical" | "High" | "Moderate";
}

export interface TradeNetworkNode {
  id: string;
  name: string;
  nodeType: "country" | "region" | "commodity" | "industry";
  value: number;
  riskScore: number;
}

export interface TradeNetworkEdge {
  source: string;
  target: string;
  edgeType: "import" | "export" | "supplier_dependency" | "strategic_trade";
  weight: number;
  sharePct: number;
  label: string;
}

export interface CommoditySankeyFlow {
  source: string;
  target: string;
  value: number; // USD Billion reference flow
  commodity: string;
  basis: "UN Comtrade / WTO Institutional Reference";
}

export interface PredictiveScenario {
  id: "base" | "adverse" | "severe";
  nameId: string;
  nameEn: string;
  probabilityEstimatePct: number;
  probabilityDisclaimer: string;
  expectedHorizon: string;
  assumptions: string[];
  potentialEconomicImpact: {
    globalGdpDeltaPp: number;
    indonesiaGdpDeltaPp: number;
    indonesiaCpiDeltaPp: number;
    usdIdrDepreciationPct: number;
    globalTradeVolumeDeltaPct: number;
    brentOilDeltaPct: number;
    freightCostDeltaPct: number;
  };
  keyUncertainties: string[];
  supportingEvidence: string[];
}

export interface PrescriptiveRecommendation {
  id: string;
  domain:
    | "country_diversification"
    | "alternative_supplier"
    | "commodity_exposure"
    | "trade_dependency"
    | "supply_chain_resilience"
    | "strategic_reserve"
    | "geographic_diversification"
    | "contingency_planning";
  domainLabelId: string;
  titleId: string;
  problemSolved: string;
  rationale: string;
  expectedBenefit: string;
  costOrTradeOff: string;
  implementationRisk: string;
  successMetrics: string[];
  priority: "Urgent" | "High" | "Medium";
  urgencyScore: number; // 1-100
  impactScore: number; // 1-100
  ownerRole: string;
  horizon: string;
}

export interface PriorityAlert {
  id: string;
  titleId: string;
  severity: "Critical" | "High" | "Medium";
  likelihoodPct: number;
  timeHorizon: string;
  economicExposureDesc: string;
  estimatedCompanyEbitdaAtRiskIdr: number;
  transmissionSummary: string;
  basis: "Model-Based Exposure Estimate";
}

export interface DigitalTwinInput {
  supplierHaltCountry: "NONE" | "CHN" | "TWN" | "SAU" | "AUS" | "IND";
  supplierHaltSeverityPct: number; // 0-100
  disruptedChokepoint: "NONE" | "MALACCA" | "RED_SEA" | "SOUTH_CHINA_SEA" | "HORMUZ" | "PANAMA";
  chokepointDisruptionDays: number; // 0-90
  commodityPriceSpikePct: number; // -20 to +80
  importTariffShiftPp: number; // 0 to 35
  commodityProductionDropPct: number; // 0 to 50
  naturalDisasterSeverity: number; // 0 to 100
}

export interface CompanyFinancialContext {
  companyName: string;
  industry: string;
  revenueIdr: number;
  cogsIdr: number;
  opexIdr: number;
  logisticsIdr: number;
  ebitdaIdr: number;
  importCostSharePct: number;
  energyShareOfCogsPct: number;
  fxHedgeRatioPct: number;
  usdRevenueSharePct: number;
}

export interface LiveMacroContext {
  idnCpiYoy: number;
  idnGdpYoy: number;
  idnBiRate: number;
  usdIdr: number;
  brentUsd: number;
  coalUsd: number;
  cpoUsd: number;
  idnPmi: number;
  usaFedRate: number;
  latestObservationDate: string;
}

export interface DigitalTwinSimulationResult {
  basisLabel: "MODEL-BASED SCENARIO ESTIMATE (BUKAN DATA AKTUAL)";
  glMutationPolicy: "READ-ONLY GL ISOLATED (0 MUTASI LEDGER AKTUAL)";
  inputs: DigitalTwinInput;
  compositeDisruptionIndex: number; // 0-100
  severityTier: "Low" | "Moderate" | "Elevated" | "Severe";
  directOrder1: {
    importCostSurgePct: number;
    freightDelayDays: number;
    freightCostIncreasePct: number;
    commodityCostShockPct: number;
    cogsImpactIdr: number;
    logisticsImpactIdr: number;
  };
  indirectOrder2: {
    supplierBottleneckIndex: number;
    indonesiaCpiPassThroughPp: number;
    usdIdrStressPct: number;
    workingCapitalStrainIdr: number;
    demandSlowdownRevenueIdr: number;
  };
  spilloverOrder3: {
    indonesiaGdpImpactPp: number;
    globalTradeContractionPct: number;
    totalEbitdaImpactIdr: number;
    baselineEbitdaIdr: number;
    stressedEbitdaIdr: number;
    ebitdaMarginDeltaPp: number;
    recoveryQuarters: number;
  };
  fanChartQuarters: Array<{
    quarter: string;
    baseIndex: number;
    p10Optimistic: number;
    p50MedianScenario: number;
    p90SevereTail: number;
  }>;
  affectedNodes: Array<{
    node: string;
    order: "Order 1 (Langsung)" | "Order 2 (Tidak Langsung)" | "Order 3 (Lanjutan)";
    stressPct: number;
    mechanism: string;
  }>;
  methodologyNote: string;
}

export const GCI_WEIGHTS: Record<keyof GciComponentBreakdown, number> = {
  tradeExposure: 0.25,
  commodityExposure: 0.2,
  financialExposure: 0.18,
  strategicDependency: 0.17,
  geographicProximity: 0.1,
  historicalTransmission: 0.1,
};

export const GCI_METHODOLOGY = {
  formula:
    "GCI = 0,25·Trade + 0,20·Commodity + 0,18·Financial + 0,17·StrategicDep + 0,10·GeoProximity + 0,10·HistTransmission",
  scale: "0–100 (Low < 35 | Elevated 35–54 | High 55–74 | Severe ≥ 75)",
  weights: GCI_WEIGHTS,
  limitations: [
    "Bobot komposit bersifat struktural dan tidak menangkap kejutan diplomatik mendadak yang belum tercermin pada arus perdagangan atau keuangan.",
    "Skor contagion menggambarkan kerentanan transmisi relatif, bukan probabilitas pasti terjadinya konflik atau embargo.",
    "Keterlambatan pelaporan data bilateral UN Comtrade/IMF dapat menyebabkan jeda 1–2 kuartal terhadap pergeseran rantai pasok aktual.",
  ],
};

/**
 * Exact Herfindahl-Hirschman Index on 0-10,000 scale:
 * HHI = sum( (share_i_pct)^2 )
 * Normalized HHI = (HHI - 10000/N) / (10000 - 10000/N) when N > 1
 */
export function computeHhi(sharesPct: number[]): {
  hhi: number;
  normalizedHhi: number;
  concentrationBand: "Unconcentrated (<1.500)" | "Moderately Concentrated (1.500–2.500)" | "Highly Concentrated (>2.500)";
} {
  const clean = sharesPct.filter((v) => Number.isFinite(v) && v > 0);
  if (clean.length === 0) {
    return { hhi: 0, normalizedHhi: 0, concentrationBand: "Unconcentrated (<1.500)" };
  }
  const total = clean.reduce((a, b) => a + b, 0);
  const normalizedShares = total > 0 ? clean.map((s) => (s / total) * 100) : clean;
  const hhi = Math.round(normalizedShares.reduce((acc, s) => acc + s * s, 0));
  const n = normalizedShares.length;
  const normalizedHhi =
    n > 1 ? Number(Math.max(0, (hhi - 10000 / n) / (10000 - 10000 / n)).toFixed(4)) : 1;
  const concentrationBand =
    hhi > 2500
      ? "Highly Concentrated (>2.500)"
      : hhi >= 1500
      ? "Moderately Concentrated (1.500–2.500)"
      : "Unconcentrated (<1.500)";
  return { hhi, normalizedHhi, concentrationBand };
}

export function computeGeopoliticalContagionIndex(
  components: GciComponentBreakdown
): {
  score: number;
  category: "Low" | "Elevated" | "High" | "Severe";
  uncertaintyPlusMinus: number;
} {
  const weighted =
    components.tradeExposure * GCI_WEIGHTS.tradeExposure +
    components.commodityExposure * GCI_WEIGHTS.commodityExposure +
    components.financialExposure * GCI_WEIGHTS.financialExposure +
    components.strategicDependency * GCI_WEIGHTS.strategicDependency +
    components.geographicProximity * GCI_WEIGHTS.geographicProximity +
    components.historicalTransmission * GCI_WEIGHTS.historicalTransmission;

  const score = Number(Math.max(0, Math.min(100, weighted)).toFixed(1));
  const category =
    score >= 75 ? "Severe" : score >= 55 ? "High" : score >= 35 ? "Elevated" : "Low";

  // Dispersion across components determines structural measurement uncertainty
  const vals = Object.values(components);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const stdDev = Math.sqrt(vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / vals.length);
  const uncertaintyPlusMinus = Number(Math.max(2.5, Math.min(9.5, 2.2 + stdDev * 0.22)).toFixed(1));

  return { score, category, uncertaintyPlusMinus };
}

function buildCountryProfiles(macro: LiveMacroContext): CountryGeoeconomicProfile[] {
  const brentPressure = Math.max(-4, Math.min(8, (macro.brentUsd - 75) * 0.18));
  const fxPressure = Math.max(-3, Math.min(7, ((macro.usdIdr - 15600) / 15600) * 80));

  const rawDefs: Array<
    Omit<CountryGeoeconomicProfile, "gciScore" | "gciCategory" | "gciUncertaintyPlusMinus">
  > = [
    {
      iso3: "IDN",
      nameId: "Indonesia",
      nameEn: "Indonesia",
      region: "ASEAN",
      lon: 113.9,
      lat: -0.8,
      geopoliticalRiskScore: Number((48.5 + fxPressure * 0.5).toFixed(1)),
      gciComponents: {
        tradeExposure: 61,
        commodityExposure: Math.min(95, Number((68 + brentPressure).toFixed(1))),
        financialExposure: Math.min(95, Number((56 + fxPressure).toFixed(1))),
        strategicDependency: 58,
        geographicProximity: 64,
        historicalTransmission: 54,
      },
      gciDeltaQoQ: 1.8,
      tradeConcentrationHhi: computeHhi([24.2, 10.6, 9.8, 8.1, 7.3, 6.2, 5.4, 28.4]).hhi,
      topTradePartnerSharePct: 24.2,
      importDependencyPct: 21.4,
      exportDependencyPct: 23.8,
      strategicCommodityExposure: ["Nikel & Hilirisasi", "Batu Bara Termal", "CPO", "Minyak Mentah & BBM Impor", "Gandum & Pupuk"],
      dependencyVector: { trade: 62, energy: 66, minerals: 74, foodAgri: 58, semiconductors: 54, financialUsd: 64 },
      climateRiskScore: 71,
      climateDrivers: {
        extremeWeatherSeverity: 73,
        agriculturalOutputImpactPct: -3.4,
        energySupplyVulnerability: 52,
        foodPricePassThroughPct: 2.1,
        industrialProductivityRiskPct: -1.3,
        insuranceExposureUsdBn: 4.8,
        estimatedGdpDragPct: -0.45,
      },
      bilateralExportShareToIdnPct: 100,
      bilateralImportShareFromIdnPct: 100,
    },
    {
      iso3: "CHN",
      nameId: "Tiongkok",
      nameEn: "China",
      region: "East Asia",
      lon: 104.2,
      lat: 35.9,
      geopoliticalRiskScore: 74.2,
      gciComponents: {
        tradeExposure: 82,
        commodityExposure: 73,
        financialExposure: 59,
        strategicDependency: 79,
        geographicProximity: 76,
        historicalTransmission: 74,
      },
      gciDeltaQoQ: 2.6,
      tradeConcentrationHhi: computeHhi([14.8, 13.2, 11.1, 6.8, 5.9, 5.2, 43.0]).hhi,
      topTradePartnerSharePct: 14.8,
      importDependencyPct: 17.6,
      exportDependencyPct: 19.7,
      strategicCommodityExposure: ["Rare Earths", "Baterai EV & Litium", "Biji Besi", "Semikonduktor Lanjut", "Minyak Mentah"],
      dependencyVector: { trade: 82, energy: 76, minerals: 85, foodAgri: 61, semiconductors: 81, financialUsd: 52 },
      climateRiskScore: 68,
      climateDrivers: {
        extremeWeatherSeverity: 70,
        agriculturalOutputImpactPct: -2.8,
        energySupplyVulnerability: 64,
        foodPricePassThroughPct: 1.5,
        industrialProductivityRiskPct: -1.8,
        insuranceExposureUsdBn: 26.5,
        estimatedGdpDragPct: -0.52,
      },
      bilateralExportShareToIdnPct: 24.2,
      bilateralImportShareFromIdnPct: 27.6,
    },
    {
      iso3: "USA",
      nameId: "Amerika Serikat",
      nameEn: "United States",
      region: "North America",
      lon: -98.5,
      lat: 39.8,
      geopoliticalRiskScore: 64.8,
      gciComponents: {
        tradeExposure: 66,
        commodityExposure: 44,
        financialExposure: 86,
        strategicDependency: 67,
        geographicProximity: 42,
        historicalTransmission: 84,
      },
      gciDeltaQoQ: 3.1,
      tradeConcentrationHhi: computeHhi([15.7, 15.2, 11.4, 4.9, 4.4, 48.4]).hhi,
      topTradePartnerSharePct: 15.7,
      importDependencyPct: 14.3,
      exportDependencyPct: 11.2,
      strategicCommodityExposure: ["LNG & Minyak Shale", "Semikonduktor Desain", "Mineral Kritis Impor", "Kedelai & Gandum"],
      dependencyVector: { trade: 64, energy: 34, minerals: 68, foodAgri: 28, semiconductors: 74, financialUsd: 89 },
      climateRiskScore: 63,
      climateDrivers: {
        extremeWeatherSeverity: 69,
        agriculturalOutputImpactPct: -2.1,
        energySupplyVulnerability: 46,
        foodPricePassThroughPct: 1.1,
        industrialProductivityRiskPct: -1.1,
        insuranceExposureUsdBn: 84.0,
        estimatedGdpDragPct: -0.38,
      },
      bilateralExportShareToIdnPct: 9.8,
      bilateralImportShareFromIdnPct: 5.4,
    },
    {
      iso3: "TWN",
      nameId: "Taiwan",
      nameEn: "Taiwan",
      region: "East Asia",
      lon: 121.0,
      lat: 23.7,
      geopoliticalRiskScore: 81.4,
      gciComponents: {
        tradeExposure: 88,
        commodityExposure: 74,
        financialExposure: 64,
        strategicDependency: 92,
        geographicProximity: 91,
        historicalTransmission: 71,
      },
      gciDeltaQoQ: 2.2,
      tradeConcentrationHhi: computeHhi([31.5, 17.6, 15.8, 7.2, 27.9]).hhi,
      topTradePartnerSharePct: 31.5,
      importDependencyPct: 54.2,
      exportDependencyPct: 63.4,
      strategicCommodityExposure: ["Semikonduktor <5nm", "LNG Impor", "Minyak Mentah Impor", "Elektronik Presisi"],
      dependencyVector: { trade: 89, energy: 91, minerals: 72, foodAgri: 67, semiconductors: 96, financialUsd: 68 },
      climateRiskScore: 66,
      climateDrivers: {
        extremeWeatherSeverity: 71,
        agriculturalOutputImpactPct: -2.4,
        energySupplyVulnerability: 77,
        foodPricePassThroughPct: 1.4,
        industrialProductivityRiskPct: -2.2,
        insuranceExposureUsdBn: 9.4,
        estimatedGdpDragPct: -0.58,
      },
      bilateralExportShareToIdnPct: 3.1,
      bilateralImportShareFromIdnPct: 2.3,
    },
    {
      iso3: "JPN",
      nameId: "Jepang",
      nameEn: "Japan",
      region: "East Asia",
      lon: 138.2,
      lat: 36.2,
      geopoliticalRiskScore: 54.6,
      gciComponents: {
        tradeExposure: 64,
        commodityExposure: 79,
        financialExposure: 72,
        strategicDependency: 70,
        geographicProximity: 74,
        historicalTransmission: 63,
      },
      gciDeltaQoQ: 1.1,
      tradeConcentrationHhi: computeHhi([20.4, 15.8, 6.7, 5.4, 51.7]).hhi,
      topTradePartnerSharePct: 20.4,
      importDependencyPct: 22.8,
      exportDependencyPct: 21.5,
      strategicCommodityExposure: ["LNG & Batu Bara Impor", "Minyak Timur Tengah", "Otomotif & Robotika", "Semikonduktor Bahan Kimia"],
      dependencyVector: { trade: 67, energy: 88, minerals: 74, foodAgri: 65, semiconductors: 72, financialUsd: 70 },
      climateRiskScore: 61,
      climateDrivers: {
        extremeWeatherSeverity: 66,
        agriculturalOutputImpactPct: -1.9,
        energySupplyVulnerability: 68,
        foodPricePassThroughPct: 1.2,
        industrialProductivityRiskPct: -1.4,
        insuranceExposureUsdBn: 18.2,
        estimatedGdpDragPct: -0.35,
      },
      bilateralExportShareToIdnPct: 8.1,
      bilateralImportShareFromIdnPct: 7.4,
    },
    {
      iso3: "SGP",
      nameId: "Singapura",
      nameEn: "Singapore",
      region: "ASEAN",
      lon: 103.8,
      lat: 1.35,
      geopoliticalRiskScore: 44.2,
      gciComponents: {
        tradeExposure: 86,
        commodityExposure: 63,
        financialExposure: 84,
        strategicDependency: 72,
        geographicProximity: 78,
        historicalTransmission: 69,
      },
      gciDeltaQoQ: 1.4,
      tradeConcentrationHhi: computeHhi([14.1, 11.8, 10.6, 8.9, 54.6]).hhi,
      topTradePartnerSharePct: 14.1,
      importDependencyPct: 84.5,
      exportDependencyPct: 89.2,
      strategicCommodityExposure: ["Refined Oil Hub", "Transshipment Kontainer Selat Malaka", "Semikonduktor", "Keuangan Regional"],
      dependencyVector: { trade: 91, energy: 78, minerals: 48, foodAgri: 86, semiconductors: 76, financialUsd: 82 },
      climateRiskScore: 54,
      climateDrivers: {
        extremeWeatherSeverity: 58,
        agriculturalOutputImpactPct: -0.5,
        energySupplyVulnerability: 62,
        foodPricePassThroughPct: 2.3,
        industrialProductivityRiskPct: -1.0,
        insuranceExposureUsdBn: 6.1,
        estimatedGdpDragPct: -0.29,
      },
      bilateralExportShareToIdnPct: 5.2,
      bilateralImportShareFromIdnPct: 8.9,
    },
    {
      iso3: "DEU",
      nameId: "Jerman",
      nameEn: "Germany",
      region: "Europe",
      lon: 10.4,
      lat: 51.1,
      geopoliticalRiskScore: 58.3,
      gciComponents: {
        tradeExposure: 72,
        commodityExposure: 69,
        financialExposure: 65,
        strategicDependency: 68,
        geographicProximity: 62,
        historicalTransmission: 67,
      },
      gciDeltaQoQ: 0.9,
      tradeConcentrationHhi: computeHhi([9.8, 8.9, 8.2, 7.6, 65.5]).hhi,
      topTradePartnerSharePct: 9.8,
      importDependencyPct: 41.2,
      exportDependencyPct: 45.6,
      strategicCommodityExposure: ["Gas Alam / LNG", "Bahan Kimia Industri", "Otomotif & Mesin", "Mineral Kritis Transisi Energi"],
      dependencyVector: { trade: 73, energy: 79, minerals: 69, foodAgri: 38, semiconductors: 66, financialUsd: 55 },
      climateRiskScore: 49,
      climateDrivers: {
        extremeWeatherSeverity: 52,
        agriculturalOutputImpactPct: -1.6,
        energySupplyVulnerability: 58,
        foodPricePassThroughPct: 0.9,
        industrialProductivityRiskPct: -1.2,
        insuranceExposureUsdBn: 14.5,
        estimatedGdpDragPct: -0.31,
      },
      bilateralExportShareToIdnPct: 1.4,
      bilateralImportShareFromIdnPct: 2.1,
    },
    {
      iso3: "IND",
      nameId: "India",
      nameEn: "India",
      region: "South Asia",
      lon: 78.9,
      lat: 20.6,
      geopoliticalRiskScore: 56.1,
      gciComponents: {
        tradeExposure: 54,
        commodityExposure: 71,
        financialExposure: 52,
        strategicDependency: 57,
        geographicProximity: 63,
        historicalTransmission: 51,
      },
      gciDeltaQoQ: 1.3,
      tradeConcentrationHhi: computeHhi([13.4, 11.2, 8.7, 6.9, 59.8]).hhi,
      topTradePartnerSharePct: 13.4,
      importDependencyPct: 24.1,
      exportDependencyPct: 21.8,
      strategicCommodityExposure: ["Minyak Mentah Impor", "Batu Bara Termal", "CPO Impor", "Farmasi & Beras"],
      dependencyVector: { trade: 55, energy: 82, minerals: 59, foodAgri: 64, semiconductors: 61, financialUsd: 54 },
      climateRiskScore: 79,
      climateDrivers: {
        extremeWeatherSeverity: 82,
        agriculturalOutputImpactPct: -4.6,
        energySupplyVulnerability: 67,
        foodPricePassThroughPct: 3.1,
        industrialProductivityRiskPct: -2.4,
        insuranceExposureUsdBn: 11.9,
        estimatedGdpDragPct: -0.74,
      },
      bilateralExportShareToIdnPct: 7.9,
      bilateralImportShareFromIdnPct: 3.2,
    },
    {
      iso3: "AUS",
      nameId: "Australia",
      nameEn: "Australia",
      region: "Oceania",
      lon: 133.8,
      lat: -25.3,
      geopoliticalRiskScore: 41.5,
      gciComponents: {
        tradeExposure: 68,
        commodityExposure: 74,
        financialExposure: 54,
        strategicDependency: 62,
        geographicProximity: 48,
        historicalTransmission: 53,
      },
      gciDeltaQoQ: 0.6,
      tradeConcentrationHhi: computeHhi([32.4, 11.5, 7.4, 6.2, 42.5]).hhi,
      topTradePartnerSharePct: 32.4,
      importDependencyPct: 22.6,
      exportDependencyPct: 26.8,
      strategicCommodityExposure: ["Bijih Besi", "LNG & Batu Bara", "Litium Spodumene", "Gandum & Ternak"],
      dependencyVector: { trade: 71, energy: 38, minerals: 79, foodAgri: 31, semiconductors: 45, financialUsd: 56 },
      climateRiskScore: 67,
      climateDrivers: {
        extremeWeatherSeverity: 74,
        agriculturalOutputImpactPct: -3.9,
        energySupplyVulnerability: 44,
        foodPricePassThroughPct: 1.3,
        industrialProductivityRiskPct: -1.1,
        insuranceExposureUsdBn: 12.6,
        estimatedGdpDragPct: -0.42,
      },
      bilateralExportShareToIdnPct: 1.9,
      bilateralImportShareFromIdnPct: 4.5,
    },
    {
      iso3: "SAU",
      nameId: "Arab Saudi",
      nameEn: "Saudi Arabia",
      region: "Middle East",
      lon: 45.1,
      lat: 23.9,
      geopoliticalRiskScore: 71.8,
      gciComponents: {
        tradeExposure: 66,
        commodityExposure: 89,
        financialExposure: 58,
        strategicDependency: 63,
        geographicProximity: 88,
        historicalTransmission: 77,
      },
      gciDeltaQoQ: 2.9,
      tradeConcentrationHhi: computeHhi([18.6, 11.4, 10.2, 8.8, 51.0]).hhi,
      topTradePartnerSharePct: 18.6,
      importDependencyPct: 26.3,
      exportDependencyPct: 36.1,
      strategicCommodityExposure: ["Minyak Mentah OPEC+", "Petrokimia", "Pupuk & Fosfat", "Koridor Laut Merah / Hormuz"],
      dependencyVector: { trade: 68, energy: 92, minerals: 44, foodAgri: 78, semiconductors: 42, financialUsd: 62 },
      climateRiskScore: 72,
      climateDrivers: {
        extremeWeatherSeverity: 78,
        agriculturalOutputImpactPct: -3.1,
        energySupplyVulnerability: 49,
        foodPricePassThroughPct: 2.0,
        industrialProductivityRiskPct: -2.1,
        insuranceExposureUsdBn: 5.7,
        estimatedGdpDragPct: -0.49,
      },
      bilateralExportShareToIdnPct: 1.1,
      bilateralImportShareFromIdnPct: 2.9,
    },
  ];

  return rawDefs.map((def) => {
    const gci = computeGeopoliticalContagionIndex(def.gciComponents);
    return {
      ...def,
      gciScore: gci.score,
      gciCategory: gci.category,
      gciUncertaintyPlusMinus: gci.uncertaintyPlusMinus,
    };
  });
}

export const TRADE_ROUTE_CHOKEPOINTS: TradeRouteChokepoint[] = [
  {
    id: "MALACCA",
    name: "Selat Malaka",
    region: "ASEAN / Indo-Pacific",
    lon: 101.2,
    lat: 2.5,
    globalOilSharePct: 24.0,
    globalContainerSharePct: 31.0,
    indonesiaTradeRelevancePct: 68.0,
    vulnerabilityScore: 71,
    avgRerouteDays: 5,
    freightSurchargeEstimatePct: 18,
    basisLabel: "Institutional Maritime Baseline (UNCTAD / EIA)",
  },
  {
    id: "RED_SEA",
    name: "Bab el-Mandeb & Laut Merah / Suez",
    region: "Middle East / Europe Corridor",
    lon: 43.3,
    lat: 12.6,
    globalOilSharePct: 12.0,
    globalContainerSharePct: 22.0,
    indonesiaTradeRelevancePct: 29.0,
    vulnerabilityScore: 86,
    avgRerouteDays: 14,
    freightSurchargeEstimatePct: 48,
    basisLabel: "Institutional Maritime Baseline (UNCTAD / EIA)",
  },
  {
    id: "SOUTH_CHINA_SEA",
    name: "Laut Tiongkok Selatan",
    region: "East & Southeast Asia",
    lon: 114.2,
    lat: 13.5,
    globalOilSharePct: 19.0,
    globalContainerSharePct: 33.0,
    indonesiaTradeRelevancePct: 56.0,
    vulnerabilityScore: 77,
    avgRerouteDays: 7,
    freightSurchargeEstimatePct: 26,
    basisLabel: "Institutional Maritime Baseline (UNCTAD / EIA)",
  },
  {
    id: "HORMUZ",
    name: "Selat Hormuz",
    region: "Persian Gulf",
    lon: 56.3,
    lat: 26.5,
    globalOilSharePct: 27.0,
    globalContainerSharePct: 5.0,
    indonesiaTradeRelevancePct: 38.0,
    vulnerabilityScore: 84,
    avgRerouteDays: 16,
    freightSurchargeEstimatePct: 55,
    basisLabel: "Institutional Maritime Baseline (UNCTAD / EIA)",
  },
  {
    id: "PANAMA",
    name: "Terusan Panama",
    region: "Americas",
    lon: -79.9,
    lat: 9.1,
    globalOilSharePct: 3.0,
    globalContainerSharePct: 6.0,
    indonesiaTradeRelevancePct: 14.0,
    vulnerabilityScore: 64,
    avgRerouteDays: 11,
    freightSurchargeEstimatePct: 24,
    basisLabel: "Institutional Maritime Baseline (UNCTAD / EIA)",
  },
];

export const SUPPLY_CHAIN_VULNERABILITY_MATRIX: SupplyChainVulnerabilityNode[] = [
  {
    id: "sc-semis",
    commodityOrInput: "Semikonduktor & Komponen Elektronik",
    sector: "Teknologi, Otomotif & Otomasi Industri",
    supplierHhi: computeHhi([46, 21, 15, 10, 8]).hhi,
    routeVulnerability: 84,
    substitutabilityRisk: 91,
    annualExposureUsdBn: 615,
    topSuppliers: [
      { country: "Taiwan", sharePct: 46 },
      { country: "Korea Selatan", sharePct: 21 },
      { country: "Tiongkok", sharePct: 15 },
    ],
    indonesiaPosition: "Net Importer",
    riskTier: "Critical",
  },
  {
    id: "sc-crude",
    commodityOrInput: "Minyak Mentah & BBM Olahan",
    sector: "Energi, Transportasi & Logistik",
    supplierHhi: computeHhi([23, 18, 16, 14, 29]).hhi,
    routeVulnerability: 82,
    substitutabilityRisk: 78,
    annualExposureUsdBn: 1420,
    topSuppliers: [
      { country: "Arab Saudi / Teluk", sharePct: 41 },
      { country: "Singapura (Refined)", sharePct: 18 },
      { country: "Nigeria / Afrika Barat", sharePct: 14 },
    ],
    indonesiaPosition: "Net Importer",
    riskTier: "Critical",
  },
  {
    id: "sc-nickel",
    commodityOrInput: "Nikel Olahan & Bahan Katoda Baterai",
    sector: "Hilirisasi Mineral & Kendaraan Listrik",
    supplierHhi: computeHhi([54, 14, 10, 8, 14]).hhi,
    routeVulnerability: 62,
    substitutabilityRisk: 72,
    annualExposureUsdBn: 94,
    topSuppliers: [
      { country: "Indonesia", sharePct: 54 },
      { country: "Filipina", sharePct: 14 },
      { country: "Rusia / Kanada", sharePct: 18 },
    ],
    indonesiaPosition: "Net Exporter",
    riskTier: "High",
  },
  {
    id: "sc-grain",
    commodityOrInput: "Gandum, Kedelai & Pupuk Industri",
    sector: "Pangan, FMCG & Agribisnis",
    supplierHhi: computeHhi([28, 22, 19, 15, 16]).hhi,
    routeVulnerability: 69,
    substitutabilityRisk: 66,
    annualExposureUsdBn: 310,
    topSuppliers: [
      { country: "Australia", sharePct: 28 },
      { country: "Amerika Serikat / Brasil", sharePct: 41 },
      { country: "Kawasan Laut Hitam", sharePct: 15 },
    ],
    indonesiaPosition: "Net Importer",
    riskTier: "High",
  },
  {
    id: "sc-cpo",
    commodityOrInput: "Minyak Sawit (CPO) & Oleokimia",
    sector: "Agribisnis, Pangan & Biodiesel",
    supplierHhi: computeHhi([58, 26, 6, 10]).hhi,
    routeVulnerability: 58,
    substitutabilityRisk: 54,
    annualExposureUsdBn: 78,
    topSuppliers: [
      { country: "Indonesia", sharePct: 58 },
      { country: "Malaysia", sharePct: 26 },
    ],
    indonesiaPosition: "Net Exporter",
    riskTier: "High",
  },
  {
    id: "sc-coal",
    commodityOrInput: "Batu Bara Termal & LNG",
    sector: "Kelistrikan & Manufaktur Berat",
    supplierHhi: computeHhi([39, 24, 14, 23]).hhi,
    routeVulnerability: 56,
    substitutabilityRisk: 61,
    annualExposureUsdBn: 265,
    topSuppliers: [
      { country: "Indonesia", sharePct: 39 },
      { country: "Australia", sharePct: 24 },
      { country: "Qatar / AS (LNG)", sharePct: 14 },
    ],
    indonesiaPosition: "Dual-Exposed",
    riskTier: "Moderate",
  },
  {
    id: "sc-petrochem",
    commodityOrInput: "Bahan Baku Petrokimia & Baja Antara",
    sector: "Manufaktur, Kemasan & Konstruksi",
    supplierHhi: computeHhi([34, 19, 16, 13, 18]).hhi,
    routeVulnerability: 67,
    substitutabilityRisk: 63,
    annualExposureUsdBn: 410,
    topSuppliers: [
      { country: "Tiongkok", sharePct: 34 },
      { country: "Singapura", sharePct: 19 },
      { country: "Jepang / Korea Selatan", sharePct: 29 },
    ],
    indonesiaPosition: "Net Importer",
    riskTier: "High",
  },
];

export const GLOBAL_TRADE_NETWORK: {
  nodes: TradeNetworkNode[];
  edges: TradeNetworkEdge[];
} = {
  nodes: [
    { id: "IDN", name: "Indonesia", nodeType: "country", value: 48, riskScore: 59 },
    { id: "CHN", name: "Tiongkok", nodeType: "country", value: 78, riskScore: 76 },
    { id: "USA", name: "Amerika Serikat", nodeType: "country", value: 74, riskScore: 67 },
    { id: "JPN", name: "Jepang", nodeType: "country", value: 52, riskScore: 69 },
    { id: "SGP", name: "Singapura", nodeType: "country", value: 50, riskScore: 76 },
    { id: "IND", name: "India", nodeType: "country", value: 54, riskScore: 59 },
    { id: "AUS", name: "Australia", nodeType: "country", value: 44, riskScore: 62 },
    { id: "SAU", name: "Arab Saudi", nodeType: "country", value: 46, riskScore: 73 },
    { id: "TWN", name: "Taiwan", nodeType: "country", value: 49, riskScore: 83 },
    { id: "DEU", name: "Jerman (UE)", nodeType: "region", value: 56, riskScore: 68 },
    { id: "CM_NICKEL", name: "Nikel & Baterai", nodeType: "commodity", value: 38, riskScore: 68 },
    { id: "CM_ENERGY", name: "Minyak & Batu Bara", nodeType: "commodity", value: 46, riskScore: 79 },
    { id: "CM_SEMI", name: "Semikonduktor", nodeType: "commodity", value: 44, riskScore: 88 },
    { id: "CM_AGRI", name: "CPO & Gandum", nodeType: "commodity", value: 36, riskScore: 65 },
    { id: "IND_MFG", name: "Manufaktur & Otomotif", nodeType: "industry", value: 42, riskScore: 66 },
    { id: "IND_FMCG", name: "Pangan & Logistik", nodeType: "industry", value: 38, riskScore: 63 },
  ],
  edges: [
    { source: "IDN", target: "CM_NICKEL", edgeType: "export", weight: 32, sharePct: 54, label: "Ekspor nikel olahan & NPI" },
    { source: "CM_NICKEL", target: "CHN", edgeType: "strategic_trade", weight: 29, sharePct: 71, label: "Pasokan rantai baterai EV" },
    { source: "IDN", target: "CM_AGRI", edgeType: "export", weight: 26, sharePct: 58, label: "Ekspor CPO & turunan" },
    { source: "CM_AGRI", target: "IND", edgeType: "export", weight: 19, sharePct: 33, label: "Pasokan minyak nabati India" },
    { source: "AUS", target: "CM_AGRI", edgeType: "export", weight: 17, sharePct: 28, label: "Pasokan gandum Australia" },
    { source: "CM_AGRI", target: "IND_FMCG", edgeType: "supplier_dependency", weight: 22, sharePct: 42, label: "Input pangan & FMCG domestik" },
    { source: "SAU", target: "CM_ENERGY", edgeType: "export", weight: 34, sharePct: 41, label: "Pasokan minyak mentah Teluk" },
    { source: "CM_ENERGY", target: "SGP", edgeType: "strategic_trade", weight: 24, sharePct: 36, label: "Hub pengilangan BBM ASEAN" },
    { source: "SGP", target: "IDN", edgeType: "import", weight: 21, sharePct: 29, label: "Impor BBM & petrokimia" },
    { source: "IDN", target: "CM_ENERGY", edgeType: "export", weight: 28, sharePct: 39, label: "Ekspor batu bara termal" },
    { source: "CM_ENERGY", target: "CHN", edgeType: "export", weight: 23, sharePct: 31, label: "Pasokan energi industri" },
    { source: "CM_ENERGY", target: "JPN", edgeType: "export", weight: 18, sharePct: 24, label: "Pasokan LNG & batu bara" },
    { source: "TWN", target: "CM_SEMI", edgeType: "export", weight: 36, sharePct: 46, label: "Foundry chip <5nm global" },
    { source: "CM_SEMI", target: "USA", edgeType: "strategic_trade", weight: 31, sharePct: 44, label: "Ketergantungan chip AI/cloud" },
    { source: "CM_SEMI", target: "IND_MFG", edgeType: "supplier_dependency", weight: 26, sharePct: 52, label: "Input otomasi & elektronik" },
    { source: "CHN", target: "IND_MFG", edgeType: "supplier_dependency", weight: 33, sharePct: 34, label: "Input mesin, baja & bahan antara" },
    { source: "IND_MFG", target: "IDN", edgeType: "import", weight: 28, sharePct: 31, label: "COGS manufaktur & capex Indonesia" },
    { source: "DEU", target: "IND_MFG", edgeType: "export", weight: 16, sharePct: 14, label: "Mesin presisi & kimia industri" },
    { source: "USA", target: "SGP", edgeType: "strategic_trade", weight: 18, sharePct: 19, label: "Arus modal USD & jasa teknologi" },
    { source: "IND_FMCG", target: "IDN", edgeType: "import", weight: 20, sharePct: 25, label: "Transmisi biaya logistik & pangan" },
  ],
};

export const COMMODITY_SANKEY_FLOWS: CommoditySankeyFlow[] = [
  { source: "Arab Saudi & Teluk", target: "Minyak Mentah & LNG", value: 42, commodity: "Energy", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Indonesia", target: "Batu Bara & Nikel", value: 36, commodity: "Minerals & Coal", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Indonesia", target: "CPO & Agribisnis", value: 24, commodity: "Agri", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Australia", target: "Gandum & Bijih Besi", value: 28, commodity: "Agri & Iron", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Taiwan & Korsel", target: "Semikonduktor", value: 38, commodity: "Semiconductors", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Minyak Mentah & LNG", target: "Koridor Hormuz–Malaka", value: 34, commodity: "Energy", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Minyak Mentah & LNG", target: "Koridor Laut Merah–Suez", value: 8, commodity: "Energy", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Batu Bara & Nikel", target: "Koridor Laut Tiongkok Selatan", value: 26, commodity: "Minerals & Coal", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Batu Bara & Nikel", target: "Koridor Hormuz–Malaka", value: 10, commodity: "Minerals & Coal", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "CPO & Agribisnis", target: "Koridor Hormuz–Malaka", value: 16, commodity: "Agri", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "CPO & Agribisnis", target: "Koridor Laut Merah–Suez", value: 8, commodity: "Agri", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Gandum & Bijih Besi", target: "Koridor Laut Tiongkok Selatan", value: 18, commodity: "Agri & Iron", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Gandum & Bijih Besi", target: "Koridor Hormuz–Malaka", value: 10, commodity: "Agri & Iron", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Semikonduktor", target: "Koridor Laut Tiongkok Selatan", value: 38, commodity: "Semiconductors", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Koridor Hormuz–Malaka", target: "Industri & Energi ASEAN/IDN", value: 32, commodity: "Multi", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Koridor Hormuz–Malaka", target: "India & Asia Selatan", value: 22, commodity: "Multi", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Koridor Hormuz–Malaka", target: "Jepang & Asia Timur", value: 16, commodity: "Multi", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Koridor Laut Tiongkok Selatan", target: "Manufaktur Tiongkok", value: 46, commodity: "Multi", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Koridor Laut Tiongkok Selatan", target: "Teknologi AS & Global", value: 36, commodity: "Multi", basis: "UN Comtrade / WTO Institutional Reference" },
  { source: "Koridor Laut Merah–Suez", target: "Pasar Uni Eropa", value: 16, commodity: "Multi", basis: "UN Comtrade / WTO Institutional Reference" },
];

export const GEOPOLITICAL_EVENTS_TIMELINE: GeopoliticalEventItem[] = [
  {
    id: "evt-redsea-2024",
    eventDate: "2024-01-15",
    publicationDate: "2024-02-22",
    titleId: "Pengalihan Rute Kontainer Laut Merah–Suez via Tanjung Harapan",
    titleEn: "Red Sea–Suez Container Rerouting via Cape of Good Hope",
    category: "maritime_chokepoint",
    countriesInvolved: ["SAU", "DEU", "CHN", "IDN"],
    affectedSectors: ["Logistik Maritim", "Manufaktur Ekspor", "Ritel & Kemasan"],
    affectedCommodities: ["Minyak Mentah", "Kontainer Manufaktur", "CPO Ekspor ke UE"],
    severity: "Critical",
    classification: "verified_fact",
    corroboratingSources: ["UNCTAD Rapid Assessment", "IMF PortWatch", "WTO Trade Barometer"],
    historicalComparison: "Penurunan transit Suez ~50%+ lebih berkepanjangan dibanding insiden Ever Given 2021 (6 hari).",
    transmissionChannel: "Transit +10–14 hari → tarif peti kemas & premi asuransi perang → kenaikan biaya logistik impor/ekspor.",
  },
  {
    id: "evt-tariff-2025",
    eventDate: "2025-04-02",
    publicationDate: "2025-04-16",
    titleId: "Eskalasi Tarif Resiprokal & Re-routing Perdagangan AS–Tiongkok–ASEAN",
    titleEn: "US–China–ASEAN Reciprocal Tariff Escalation & Trade Rerouting",
    category: "tariff_trade",
    countriesInvolved: ["USA", "CHN", "IDN", "SGP", "DEU"],
    affectedSectors: ["Manufaktur Elektronik", "Tekstil & Alas Kaki", "Otomotif & EV", "Baja & Aluminium"],
    affectedCommodities: ["Semikonduktor", "Baja Antara", "Baterai EV"],
    severity: "Critical",
    classification: "verified_fact",
    corroboratingSources: ["WTO Trade Monitoring Report", "IMF World Economic Outlook", "OECD Economic Outlook"],
    historicalComparison: "Cakupan tarif efektif AS melampaui siklus tarif 2018–2019 dengan tekanan transshipment ke ASEAN.",
    transmissionChannel: "Kenaikan tarif impor → trade diversion & pengawasan Rules of Origin → volatilitas kurs EM & permintaan ekspor.",
  },
  {
    id: "evt-export-ctrl-2025",
    eventDate: "2025-07-10",
    publicationDate: "2025-07-18",
    titleId: "Pengetatan Kontrol Ekspor Mineral Kritis & Peralatan Semikonduktor Lanjut",
    titleEn: "Tightening of Critical Minerals & Advanced Semiconductor Export Controls",
    category: "sanction_export_control",
    countriesInvolved: ["USA", "CHN", "TWN", "JPN", "IDN"],
    affectedSectors: ["Semikonduktor", "Hilirisasi Mineral", "Energi Terbarukan"],
    affectedCommodities: ["Rare Earths", "Gallium/Germanium", "Semikonduktor", "Nikel Baterai"],
    severity: "High",
    classification: "verified_fact",
    corroboratingSources: ["IEA Critical Minerals Outlook", "BIS Quarterly Review", "Government Trade Gazettes"],
    historicalComparison: "Fragmentasi rantai pasok teknologi kian permanen dibanding disrupsi siklikal pasca-pandemi 2021.",
    transmissionChannel: "Pembatasan lisensi ekspor → kenaikan lead-time komponen → kenaikan capex & risiko pemisahan standar teknologi.",
  },
  {
    id: "evt-climate-enso-2025",
    eventDate: "2025-11-05",
    publicationDate: "2025-11-20",
    titleId: "Anomali Cuaca Ekstrem Indo-Pasifik & Tekanan Produksi Pangan Regional",
    titleEn: "Indo-Pacific Extreme Weather Anomalies & Regional Agri Output Pressure",
    category: "climate_shock",
    countriesInvolved: ["IDN", "IND", "AUS", "CHN"],
    affectedSectors: ["Agribisnis", "Pangan & FMCG", "Asuransi & Infrastruktur"],
    affectedCommodities: ["Beras", "CPO", "Gandum", "Gula"],
    severity: "High",
    classification: "institutional_estimate",
    corroboratingSources: ["FAOSTAT Food Price Index", "World Bank Commodity Markets Outlook", "BMKG / WMO"],
    historicalComparison: "Frekuensi gangguan panen & pembatasan ekspor beras Asia meningkat dibanding rata-rata 2010–2019.",
    transmissionChannel: "Anomali curah hujan → penurunan yield panen → kenaikan harga pangan & tekanan inflasi volatile food domestik.",
  },
  {
    id: "evt-media-hormuz-2026",
    eventDate: "2026-03-12",
    publicationDate: "2026-03-14",
    titleId: "Laporan Media: Peningkatan Premi Asuransi Risiko Perang di Kawasan Teluk",
    titleEn: "Media Report: Elevated War-Risk Maritime Insurance Premiums in the Persian Gulf",
    category: "commodity_policy",
    countriesInvolved: ["SAU", "IND", "JPN", "IDN"],
    affectedSectors: ["Energi", "Pelayaran Tanker", "Petrokimia"],
    affectedCommodities: ["Minyak Mentah Brent", "LNG", "Nafta Petrokimia"],
    severity: "Medium",
    classification: "media_report",
    corroboratingSources: ["Reuters Maritime Desk (Media — Perlu Verifikasi Statistik Resmi)", "EIA Short-Term Energy Outlook"],
    historicalComparison: "Lonjakan premi spot tanker serupa episode ketegangan 2019, namun pasokan fisik belum terhenti.",
    transmissionChannel: "Premi risiko pelayaran → kenaikan biaya landed crude & LNG → tekanan subsidi energi dan biaya logistik.",
  },
];

export function buildDataSourceRegister(retrievalTimestamp: string, latestObsDate: string): DataSourceRecord[] {
  return [
    {
      id: "src-imf",
      sourceName: "IMF — World Economic Outlook & PortWatch",
      sourceUrl: "https://www.imf.org/en/Publications/WEO",
      publicationDate: "2025-10-15",
      observationDate: latestObsDate,
      retrievalTimestamp,
      geographicCoverage: "Global (190+ economies) & major maritime chokepoints",
      unit: "% YoY, Transit Vessels / Day, Index",
      frequency: "Biannual (WEO) / Weekly (PortWatch)",
      methodology: "Multilateral national accounts projection & AIS satellite vessel tracking",
      dataQualityStatus: "verified_official",
      factClassification: "verified_fact",
      indicatorsCovered: ["Global GDP", "Trade Volume Growth", "Chokepoint Transit Volume"],
      limitations: "Proyeksi WEO mengandung asumsi kebijakan fiskal/moneter yang dapat berubah cepat saat eskalasi tarif.",
    },
    {
      id: "src-wb",
      sourceName: "World Bank — Commodity Markets Outlook & WDI",
      sourceUrl: "https://www.worldbank.org/en/research/commodity-markets",
      publicationDate: "2025-10-28",
      observationDate: latestObsDate,
      retrievalTimestamp,
      geographicCoverage: "Global commodity benchmarks & 200+ countries",
      unit: "USD/bbl, USD/MT, Index (2010=100)",
      frequency: "Monthly / Semi-annual",
      methodology: "Pink Sheet physical spot benchmark aggregation & econometric supply-demand balances",
      dataQualityStatus: "verified_official",
      factClassification: "verified_fact",
      indicatorsCovered: ["Brent Crude", "Thermal Coal", "CPO", "Wheat", "Nickel", "Fertilizer"],
      limitations: "Harga benchmark global belum mencerminkan biaya angkut domestik, tarif lokal, atau diskon kontrak jangka panjang.",
    },
    {
      id: "src-wto-comtrade",
      sourceName: "WTO & UN Comtrade — International Merchandise Trade",
      sourceUrl: "https://comtradeplus.un.org/",
      publicationDate: "2025-09-30",
      observationDate: "2025-06-30",
      retrievalTimestamp,
      geographicCoverage: "Bilateral HS-6 trade flows across 170+ reporting countries",
      unit: "USD Billion, % Bilateral Share, HHI (0–10.000)",
      frequency: "Annual / Quarterly",
      methodology: "Harmonized System customs declarations reconciled for mirror trade discrepancies",
      dataQualityStatus: "verified_official",
      factClassification: "verified_fact",
      indicatorsCovered: ["Bilateral Trade Matrix", "Partner Concentration HHI", "Import/Export Dependency"],
      limitations: "Terdapat lag pelaporan 1–2 kuartal dan potensi asimetri pencatatan re-ekspor melalui hub seperti Singapura.",
    },
    {
      id: "src-unctad",
      sourceName: "UNCTAD — Review of Maritime Transport & Liner Connectivity",
      sourceUrl: "https://unctad.org/topic/transport-and-trade-logistics",
      publicationDate: "2025-10-10",
      observationDate: "2025-09-30",
      retrievalTimestamp,
      geographicCoverage: "Global maritime lanes & chokepoints",
      unit: "Days, % Freight Index, LSCI Score",
      frequency: "Quarterly / Annual",
      methodology: "Container freight index tracking & port call network connectivity scoring",
      dataQualityStatus: "verified_official",
      factClassification: "verified_fact",
      indicatorsCovered: ["Chokepoint Reroute Days", "Container Freight Surcharges", "Maritime Vulnerability"],
      limitations: "Tarif spot kontainer sangat volatil dan berbeda dari kontrak tahunan perusahaan besar.",
    },
    {
      id: "src-iea-eia",
      sourceName: "IEA & US EIA — Energy Security & World Oil Transit Chokepoints",
      sourceUrl: "https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints",
      publicationDate: "2025-08-19",
      observationDate: latestObsDate,
      retrievalTimestamp,
      geographicCoverage: "Global oil, LNG, and critical minerals corridors",
      unit: "Million b/d, % Global Seaborne Share",
      frequency: "Monthly / Annual",
      methodology: "Refinery, tanker flow, and critical mineral processing capacity accounting",
      dataQualityStatus: "verified_official",
      factClassification: "verified_fact",
      indicatorsCovered: ["Hormuz/Malacca/Suez Oil Shares", "Critical Mineral Processing Concentration"],
      limitations: "Estimasi stok strategis beberapa negara non-OECD memiliki transparansi terbatas.",
    },
    {
      id: "src-faostat",
      sourceName: "FAOSTAT & WMO — Food Price Index & Climate Anomaly Reports",
      sourceUrl: "https://www.fao.org/faostat/en/",
      publicationDate: "2025-11-07",
      observationDate: latestObsDate,
      retrievalTimestamp,
      geographicCoverage: "Global agricultural producers & Indo-Pacific climate zones",
      unit: "Index (2014–2016=100), % Yield Deviation",
      frequency: "Monthly",
      methodology: "Export-weighted basket of cereals, vegetable oils, dairy, meat, and sugar paired with climate anomaly indices",
      dataQualityStatus: "institutional_estimate",
      factClassification: "institutional_estimate",
      indicatorsCovered: ["Food Price Pass-Through", "Agricultural Yield Shock", "ENSO Climate Exposure"],
      limitations: "Dampak iklim terhadap PDB sangat bergantung pada kapasitas adaptasi infrastruktur dan respons kebijakan pangan lokal.",
    },
    {
      id: "src-bi-bps",
      sourceName: "Bank Indonesia & BPS — Indikator Makro Domestik (Live DB)",
      sourceUrl: "https://www.bi.go.id/id/statistik/indikator/default.aspx",
      publicationDate: latestObsDate,
      observationDate: latestObsDate,
      retrievalTimestamp,
      geographicCoverage: "Indonesia (Nasional)",
      unit: "% YoY, % p.a., Rp/USD, Index",
      frequency: "Monthly / Quarterly",
      methodology: "Rilis statistik resmi nasional yang tersinkronisasi di database PostgreSQL aplikasi",
      dataQualityStatus: "verified_official",
      factClassification: "verified_fact",
      indicatorsCovered: ["IDN_CPI_YOY", "IDN_GDP_YOY", "IDN_BI_RATE", "FX_USD_IDR", "IDN_PMI_MFG"],
      limitations: "Indikator makro nasional bersifat agregat dan memerlukan pemetaan eksposur perusahaan untuk dampak spesifik.",
    },
    {
      id: "src-bis-oecd",
      sourceName: "BIS & OECD — Cross-Border Financial Exposure & TiVA",
      sourceUrl: "https://www.oecd.org/en/topics/trade-in-value-added.html",
      publicationDate: "2025-09-12",
      observationDate: "2025-06-30",
      retrievalTimestamp,
      geographicCoverage: "G20, OECD, & Emerging Asia",
      unit: "% Value Added, USD Billion Cross-Border Claims",
      frequency: "Quarterly (BIS) / Annual (TiVA)",
      methodology: "Inter-Country Input-Output (ICIO) tables & consolidated international banking statistics",
      dataQualityStatus: "verified_official",
      factClassification: "verified_fact",
      indicatorsCovered: ["Input-Output Multipliers", "USD Financial Contagion", "Value-Added Import Dependency"],
      limitations: "Tabel input-output TiVA merepresentasikan struktur produksi historis sehingga substitusi pemasok jangka pendek bersifat estimasi model.",
    },
    {
      id: "src-media",
      sourceName: "International Financial & Maritime Wire Monitoring (Reuters / FT)",
      sourceUrl: "https://www.reuters.com/markets/commodities/",
      publicationDate: "2026-03-14",
      observationDate: "2026-03-12",
      retrievalTimestamp,
      geographicCoverage: "Global event monitoring",
      unit: "Qualitative Event Signal",
      frequency: "Daily",
      methodology: "Cross-checked multi-outlet news monitoring; explicitly segregated from official statistical series",
      dataQualityStatus: "media_corroborated",
      factClassification: "media_report",
      indicatorsCovered: ["Maritime Insurance Risk Signals", "Policy & Sanction Announcements"],
      limitations: "Bukan data statistik resmi; wajib diverifikasi silang dengan rilis otoritas perdagangan/maritim sebelum dijadikan dasar keputusan permanen.",
    },
  ];
}

export function runSupplyChainDigitalTwin(
  input: DigitalTwinInput,
  company: CompanyFinancialContext,
  macro: LiveMacroContext
): DigitalTwinSimulationResult {
  // Clamp & sanitize all numerical inputs
  const haltPct = Math.max(0, Math.min(100, input.supplierHaltSeverityPct));
  const chokeDays = Math.max(0, Math.min(90, input.chokepointDisruptionDays));
  const cmdtySpike = Math.max(-20, Math.min(80, input.commodityPriceSpikePct));
  const tariffPp = Math.max(0, Math.min(35, input.importTariffShiftPp));
  const prodDrop = Math.max(0, Math.min(50, input.commodityProductionDropPct));
  const climateSev = Math.max(0, Math.min(100, input.naturalDisasterSeverity));

  // Supplier halt structural dependency multiplier for Indonesia & active supply chain
  const supplierWeightMap: Record<DigitalTwinInput["supplierHaltCountry"], number> = {
    NONE: 0,
    CHN: 0.34,
    TWN: 0.24,
    SAU: 0.22,
    AUS: 0.18,
    IND: 0.14,
  };
  const chokepointWeightMap: Record<DigitalTwinInput["disruptedChokepoint"], number> = {
    NONE: 0,
    MALACCA: 0.68,
    SOUTH_CHINA_SEA: 0.56,
    HORMUZ: 0.38,
    RED_SEA: 0.29,
    PANAMA: 0.14,
  };

  const supplierWeight = supplierWeightMap[input.supplierHaltCountry];
  const chokeWeight = chokepointWeightMap[input.disruptedChokepoint];

  // Order 1 (Direct Supply Chain & Cost Impact)
  const supplierDirectShockPct = (haltPct / 100) * supplierWeight * 42;
  const prodDropDirectPct = prodDrop * 0.45;
  const effectiveCommodityShockPct = Number(
    (cmdtySpike + prodDropDirectPct + (climateSev / 100) * 11).toFixed(2)
  );
  const freightDelayDays = Number(
    (chokeDays * chokeWeight * 0.65 + (haltPct / 100) * supplierWeight * 14 + (climateSev / 100) * 4).toFixed(1)
  );
  const freightCostIncreasePct = Number(
    (chokeDays * chokeWeight * 1.45 + Math.max(0, effectiveCommodityShockPct) * 0.35 + (climateSev / 100) * 9).toFixed(2)
  );
  const importCostSurgePct = Number(
    (
      supplierDirectShockPct +
      tariffPp * 0.85 +
      Math.max(0, effectiveCommodityShockPct) * 0.28 +
      freightCostIncreasePct * 0.12
    ).toFixed(2)
  );

  // Order 1 Corporate IDR Translation (Read-only on company GL baseline)
  const importShare = company.importCostSharePct / 100;
  const energyShare = company.energyShareOfCogsPct / 100;
  const unhedgedFxRatio = Math.max(0, 1 - company.fxHedgeRatioPct / 100);

  const cogsImpactIdr = Math.round(
    company.cogsIdr * (importShare * (importCostSurgePct / 100) * 0.55 + energyShare * (effectiveCommodityShockPct / 100) * 0.72)
  );
  const logisticsImpactIdr = Math.round(company.logisticsIdr * (freightCostIncreasePct / 100));

  // Order 2 (Indirect Leontief Multiplier & Macro Pass-Through)
  const supplierBottleneckIndex = Number(
    Math.min(
      100,
      supplierDirectShockPct * 1.8 + freightDelayDays * 1.6 + prodDrop * 0.7 + climateSev * 0.35
    ).toFixed(1)
  );
  const indonesiaCpiPassThroughPp = Number(
    (
      Math.max(0, effectiveCommodityShockPct) * 0.032 +
      tariffPp * 0.045 +
      freightCostIncreasePct * 0.012 +
      (climateSev / 100) * 0.85
    ).toFixed(2)
  );
  const usdIdrStressPct = Number(
    (
      (supplierBottleneckIndex / 100) * 4.2 +
      tariffPp * 0.16 +
      Math.max(0, effectiveCommodityShockPct) * 0.045
    ).toFixed(2)
  );
  const fxExtraCogsIdr = Math.round(
    company.cogsIdr * importShare * unhedgedFxRatio * (usdIdrStressPct / 100)
  );
  const workingCapitalStrainIdr = Math.round(
    ((company.cogsIdr / 365) * freightDelayDays * 1.15) + Math.max(0, fxExtraCogsIdr * 0.4)
  );

  // Order 3 (Second-Order Macro & Corporate Spillover)
  const globalTradeContractionPct = Number(
    -(
      (haltPct / 100) * supplierWeight * 9.5 +
      chokeDays * chokeWeight * 0.14 +
      tariffPp * 0.18 +
      (climateSev / 100) * 1.4
    ).toFixed(2)
  );
  const indonesiaGdpImpactPp = Number(
    (
      globalTradeContractionPct * 0.24 -
      indonesiaCpiPassThroughPp * 0.18 -
      (climateSev / 100) * 0.35
    ).toFixed(2)
  );

  const usdRevenueOffset =
    company.revenueIdr * (company.usdRevenueSharePct / 100) * (usdIdrStressPct / 100) * 0.65;
  const demandSlowdownRevenueIdr = Math.round(
    company.revenueIdr * (indonesiaGdpImpactPp / 100) * 1.15 + usdRevenueOffset
  );

  const totalEbitdaImpactIdr = Math.round(
    demandSlowdownRevenueIdr - cogsImpactIdr - logisticsImpactIdr - fxExtraCogsIdr
  );
  const stressedEbitdaIdr = company.ebitdaIdr + totalEbitdaImpactIdr;
  const baselineMarginPct = company.revenueIdr > 0 ? (company.ebitdaIdr / company.revenueIdr) * 100 : 0;
  const stressedRev = Math.max(1, company.revenueIdr + demandSlowdownRevenueIdr);
  const stressedMarginPct = (stressedEbitdaIdr / stressedRev) * 100;
  const ebitdaMarginDeltaPp = Number((stressedMarginPct - baselineMarginPct).toFixed(2));

  const compositeDisruptionIndex = Number(
    Math.min(
      100,
      Math.max(
        0,
        supplierBottleneckIndex * 0.38 +
          Math.min(100, Math.abs(importCostSurgePct) * 2.1) * 0.27 +
          Math.min(100, freightCostIncreasePct * 1.3) * 0.2 +
          climateSev * 0.15
      )
    ).toFixed(1)
  );

  const severityTier =
    compositeDisruptionIndex >= 70
      ? "Severe"
      : compositeDisruptionIndex >= 45
      ? "Elevated"
      : compositeDisruptionIndex >= 20
      ? "Moderate"
      : "Low";

  const recoveryQuarters =
    compositeDisruptionIndex >= 70 ? 6 : compositeDisruptionIndex >= 45 ? 4 : compositeDisruptionIndex >= 20 ? 2 : 1;

  // 8-quarter Scenario Fan Chart (Supply Chain Resilience Index: 100 = Pre-shock Baseline)
  const quarters = ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8"];
  const peakDrop = Math.min(48, compositeDisruptionIndex * 0.42);
  const fanChartQuarters = quarters.map((q, idx) => {
    const t = idx + 1;
    // Shock hits sharpest in Q1-Q2, then mean-reverts according to recoveryQuarters
    const decay = Math.exp(-Math.max(0, t - 1.5) / Math.max(1.2, recoveryQuarters * 0.75));
    const shockDepth = t === 1 ? peakDrop * 0.78 : peakDrop * decay;
    const uncertaintySpread = Math.min(16, 2.5 + t * 1.45 + compositeDisruptionIndex * 0.06);
    const p50 = Number(Math.max(40, 100 - shockDepth).toFixed(1));
    const p10 = Number(Math.min(104, p50 + uncertaintySpread * 0.65).toFixed(1));
    const p90 = Number(Math.max(30, p50 - uncertaintySpread).toFixed(1));
    return {
      quarter: `${q} (+${t * 3}B)`,
      baseIndex: 100,
      p10Optimistic: p10,
      p50MedianScenario: p50,
      p90SevereTail: p90,
    };
  });

  const affectedNodes: DigitalTwinSimulationResult["affectedNodes"] = [
    {
      node:
        input.supplierHaltCountry === "NONE"
          ? "Pemasok Lintas Negara (Aktif)"
          : `Penghentian Ekspor Pemasok (${input.supplierHaltCountry})`,
      order: "Order 1 (Langsung)",
      stressPct: Number(Math.min(100, supplierDirectShockPct * 2.2).toFixed(1)),
      mechanism: `Biaya impor bahan baku meningkat +${importCostSurgePct}% dengan tambahan lead time +${freightDelayDays} hari.`,
    },
    {
      node:
        input.disruptedChokepoint === "NONE"
          ? "Koridor Maritim Global (Normal)"
          : `Gangguan Chokepoint (${input.disruptedChokepoint})`,
      order: "Order 1 (Langsung)",
      stressPct: Number(Math.min(100, freightCostIncreasePct * 1.4).toFixed(1)),
      mechanism: `Biaya logistik & pengapalan naik +${freightCostIncreasePct}% dengan rerouting maritim.`,
    },
    {
      node: `Transmisi Inflasi & Kurs USD/IDR (Baseline Rp ${Math.round(macro.usdIdr).toLocaleString("id-ID")})`,
      order: "Order 2 (Tidak Langsung)",
      stressPct: Number(Math.min(100, indonesiaCpiPassThroughPp * 18 + usdIdrStressPct * 6).toFixed(1)),
      mechanism: `Pass-through CPI +${indonesiaCpiPassThroughPp} pp dan tekanan depresiasi USD/IDR +${usdIdrStressPct}%.`,
    },
    {
      node: `Permintaan Agregat & Margin EBITDA (${company.companyName})`,
      order: "Order 3 (Lanjutan)",
      stressPct: Number(Math.min(100, Math.abs(ebitdaMarginDeltaPp) * 9).toFixed(1)),
      mechanism: `Kontraksi perdagangan global ${globalTradeContractionPct}%, PDB IDN ${indonesiaGdpImpactPp} pp, perubahan margin EBITDA ${ebitdaMarginDeltaPp} pp.`,
    },
  ];

  return {
    basisLabel: "MODEL-BASED SCENARIO ESTIMATE (BUKAN DATA AKTUAL)",
    glMutationPolicy: "READ-ONLY GL ISOLATED (0 MUTASI LEDGER AKTUAL)",
    inputs: {
      supplierHaltCountry: input.supplierHaltCountry,
      supplierHaltSeverityPct: haltPct,
      disruptedChokepoint: input.disruptedChokepoint,
      chokepointDisruptionDays: chokeDays,
      commodityPriceSpikePct: cmdtySpike,
      importTariffShiftPp: tariffPp,
      commodityProductionDropPct: prodDrop,
      naturalDisasterSeverity: climateSev,
    },
    compositeDisruptionIndex,
    severityTier,
    directOrder1: {
      importCostSurgePct,
      freightDelayDays,
      freightCostIncreasePct,
      commodityCostShockPct: effectiveCommodityShockPct,
      cogsImpactIdr,
      logisticsImpactIdr,
    },
    indirectOrder2: {
      supplierBottleneckIndex,
      indonesiaCpiPassThroughPp,
      usdIdrStressPct,
      workingCapitalStrainIdr,
      demandSlowdownRevenueIdr,
    },
    spilloverOrder3: {
      indonesiaGdpImpactPp,
      globalTradeContractionPct,
      totalEbitdaImpactIdr,
      baselineEbitdaIdr: company.ebitdaIdr,
      stressedEbitdaIdr,
      ebitdaMarginDeltaPp,
      recoveryQuarters,
    },
    fanChartQuarters,
    affectedNodes,
    methodologyNote:
      "Simulasi Digital Twin menggunakan pengganda transmisi input-output 3-tingkat (Order 1 biaya langsung impor/energi/logistik → Order 2 bottleneck pemasok, pass-through inflasi & kurs → Order 3 dampak PDB & EBITDA perusahaan) di atas snapshot GL perusahaan secara read-only. Seluruh keluaran adalah estimasi berbasis skenario/model, bukan prediksi kepastian.",
  };
}

export function buildGlobalIntelligencePayload(
  macro: LiveMacroContext,
  company: CompanyFinancialContext
) {
  const retrievalTimestamp = new Date().toISOString();
  const countries = buildCountryProfiles(macro);
  const idn = countries.find((c) => c.iso3 === "IDN")!;
  const avgGci = Number(
    (countries.reduce((acc, c) => acc + c.gciScore, 0) / countries.length).toFixed(1)
  );

  // Historical GCI trajectory (12 quarters institutional benchmark series)
  const gciHistoricalSeries = [
    { quarter: "2023 Q2", globalAvg: 57.2, indonesia: 51.4, china: 68.1, taiwan: 74.5, usa: 59.8 },
    { quarter: "2023 Q3", globalAvg: 58.6, indonesia: 52.1, china: 69.4, taiwan: 75.8, usa: 60.5 },
    { quarter: "2023 Q4", globalAvg: 61.4, indonesia: 53.9, china: 70.6, taiwan: 77.2, usa: 62.1 },
    { quarter: "2024 Q1", globalAvg: 63.1, indonesia: 55.2, china: 71.8, taiwan: 78.4, usa: 63.4 },
    { quarter: "2024 Q2", globalAvg: 62.8, indonesia: 54.8, china: 71.5, taiwan: 78.1, usa: 63.9 },
    { quarter: "2024 Q3", globalAvg: 63.9, indonesia: 56.1, china: 72.9, taiwan: 79.3, usa: 64.7 },
    { quarter: "2024 Q4", globalAvg: 65.2, indonesia: 57.4, china: 73.8, taiwan: 80.2, usa: 66.0 },
    { quarter: "2025 Q1", globalAvg: 66.8, indonesia: 58.6, china: 75.1, taiwan: 81.4, usa: 68.2 },
    { quarter: "2025 Q2", globalAvg: 67.5, indonesia: 59.2, china: 75.9, taiwan: 82.0, usa: 69.1 },
    { quarter: "2025 Q3", globalAvg: 67.1, indonesia: 58.9, china: 75.4, taiwan: 82.3, usa: 68.7 },
    { quarter: "2025 Q4", globalAvg: 68.0, indonesia: 59.8, china: 76.0, taiwan: 82.8, usa: 69.5 },
    {
      quarter: "Terkini",
      globalAvg: avgGci,
      indonesia: idn.gciScore,
      china: countries.find((c) => c.iso3 === "CHN")!.gciScore,
      taiwan: countries.find((c) => c.iso3 === "TWN")!.gciScore,
      usa: countries.find((c) => c.iso3 === "USA")!.gciScore,
    },
  ];

  // Layer 3: 3 Predictive Scenarios (Base, Adverse, Severe Stress)
  const predictiveScenarios: PredictiveScenario[] = [
    {
      id: "base",
      nameId: "Skenario 1 — Base Case (Fragmentasi Terkelola)",
      nameEn: "Scenario 1 — Base Case (Managed Fragmentation)",
      probabilityEstimatePct: 55,
      probabilityDisclaimer:
        "Estimasi probabilitas berbasis distribusi penilaian ahli & model (rentang ketidakpastian ±12%), bukan kepastian.",
      expectedHorizon: "6–12 Bulan",
      assumptions: [
        "Tarif resiprokal bertahan pada level moderat tanpa embargo bilateral penuh antara AS dan Tiongkok.",
        "Pengalihan rute Laut Merah berlangsung parsial dengan kapasitas kapal kontainer baru meredam lonjakan tarif angkut.",
        `Harga minyak Brent bergerak dalam koridor stabil di sekitar USD ${Math.round(macro.brentUsd)}–84/bbl.`,
        "Tidak terjadi eskalasi militer langsung di Selat Taiwan maupun penutupan Selat Hormuz.",
      ],
      potentialEconomicImpact: {
        globalGdpDeltaPp: -0.2,
        indonesiaGdpDeltaPp: -0.15,
        indonesiaCpiDeltaPp: 0.35,
        usdIdrDepreciationPct: 2.1,
        globalTradeVolumeDeltaPct: 1.8,
        brentOilDeltaPct: 4.0,
        freightCostDeltaPct: 10.0,
      },
      keyUncertainties: [
        "Arah kebijakan suku bunga Federal Reserve terhadap arus modal portofolio emerging markets.",
        "Kecepatan penegakan aturan asal barang (Rules of Origin) pada ekspor transshipment ASEAN.",
      ],
      supportingEvidence: [
        `Baseline makro aktual DB: PDB IDN ${macro.idnGdpYoy}%, CPI ${macro.idnCpiYoy}%, USD/IDR Rp ${Math.round(macro.usdIdr).toLocaleString("id-ID")}.`,
        "IMF WEO & WTO Trade Monitoring menunjukkan perlambatan namun bukan kontraksi penuh volume perdagangan global.",
      ],
    },
    {
      id: "adverse",
      nameId: "Skenario 2 — Adverse Case (Eskalasi Tarif & Shock Energi–Logistik)",
      nameEn: "Scenario 2 — Adverse Case (Tariff Escalation & Energy-Logistics Shock)",
      probabilityEstimatePct: 30,
      probabilityDisclaimer:
        "Estimasi probabilitas skenario risiko penurunan (rentang ketidakpastian ±10%), bukan kepastian.",
      expectedHorizon: "3–12 Bulan",
      assumptions: [
        "Tarif tambahan 15–25 pp meluas ke produk antara Asia, memicu pembalasan pembatasan ekspor mineral kritis.",
        "Gangguan maritim Laut Merah dan ketegangan Selat Hormuz menaikkan premi asuransi serta memperpanjang lead time 10–14 hari.",
        "Anomali cuaca ekstrem Indo-Pasifik menekan pasokan pangan regional dan mendorong inflasi pangan domestik.",
      ],
      potentialEconomicImpact: {
        globalGdpDeltaPp: -0.85,
        indonesiaGdpDeltaPp: -0.65,
        indonesiaCpiDeltaPp: 1.35,
        usdIdrDepreciationPct: 7.4,
        globalTradeVolumeDeltaPct: -3.2,
        brentOilDeltaPct: 26.0,
        freightCostDeltaPct: 42.0,
      },
      keyUncertainties: [
        "Respons fiskal subsidi energi pemerintah Indonesia untuk menahan pass-through ke BBM domestik.",
        "Daya substitusi pemasok bahan baku industri di luar Tiongkok dalam jangka pendek (<6 bulan).",
      ],
      supportingEvidence: [
        "HHI konsentrasi impor bahan baku industri dan semikonduktor berada di zona Highly Concentrated (>2.500).",
        "Sensitivitas historis USD/IDR dan tarif kontainer selama guncangan 2022–2024.",
      ],
    },
    {
      id: "severe",
      nameId: "Skenario 3 — Severe Stress Case (Disrupsi Chokepoint Sistemik & Stagflasi)",
      nameEn: "Scenario 3 — Severe Stress Case (Systemic Chokepoint Disruption & Stagflation)",
      probabilityEstimatePct: 15,
      probabilityDisclaimer:
        "Estimasi tail-risk probabilitas rendah namun berdampak sistemik (rentang ±8%), digunakan untuk stress testing ketahanan.",
      expectedHorizon: "1–9 Bulan (Eskalasi Cepat)",
      assumptions: [
        "Disrupsi simultan pada jalur maritim strategis (Selat Hormuz atau Laut Tiongkok Selatan/Malaka) >30 hari.",
        "Penghentian ekspor semikonduktor atau petrokimia dari pemasok utama memicu penghentian lini manufaktur global.",
        "Flight-to-safety global menekan mata uang EM tajam dan memperketat likuiditas USD lintas batas.",
      ],
      potentialEconomicImpact: {
        globalGdpDeltaPp: -2.1,
        indonesiaGdpDeltaPp: -1.75,
        indonesiaCpiDeltaPp: 2.85,
        usdIdrDepreciationPct: 15.8,
        globalTradeVolumeDeltaPct: -8.9,
        brentOilDeltaPct: 58.0,
        freightCostDeltaPct: 95.0,
      },
      keyUncertainties: [
        "Koordinasi pelepasan cadangan minyak strategis (SPR IEA) dan intervensi devisa bank sentral.",
        "Durasi aktual penutupan jalur maritim dan kecepatan aktivasi jalur pasok alternatif.",
      ],
      supportingEvidence: [
        "EIA mencatat >24% perdagangan minyak laut melewati Selat Malaka dan ~27% melewati Selat Hormuz.",
        "Ketergantungan global semikonduktor maju terkonsentrasi pada Taiwan (HHI >3.000).",
      ],
    },
  ];

  // Default Digital Twin simulation (Adverse illustrative scenario — explicitly labeled model-based)
  const defaultDigitalTwin = runSupplyChainDigitalTwin(
    {
      supplierHaltCountry: "CHN",
      supplierHaltSeverityPct: 35,
      disruptedChokepoint: "RED_SEA",
      chokepointDisruptionDays: 21,
      commodityPriceSpikePct: 18,
      importTariffShiftPp: 10,
      commodityProductionDropPct: 12,
      naturalDisasterSeverity: 45,
    },
    company,
    macro
  );

  // Layer 4: Prescriptive Recommendations (all 8 required domains, all 7 required governance fields)
  const prescriptiveRecommendations: PrescriptiveRecommendation[] = [
    {
      id: "rec-01",
      domain: "alternative_supplier",
      domainLabelId: "Strategi Pemasok Alternatif (China+1 / Dual-Sourcing)",
      titleId: "Kualifikasi Pemasok Tier-1 Alternatif di ASEAN, India & Korsel untuk Bahan Baku Kritis",
      problemSolved: `Tingginya konsentrasi pemasok impor manufaktur & petrokimia (HHI > 2.500) yang membuat ${company.companyName} rentan terhadap penghentian ekspor tunggal.`,
      rationale: "Menurunkan pangsa pemasok tunggal di bawah 50% memangkas risiko penghentian produksi Order-1 hingga 35–45% pada uji Digital Twin.",
      expectedBenefit: "Penurunan risiko keterlambatan pasokan 10–14 hari dan penghematan potensi kehilangan EBITDA saat skenario Adverse.",
      costOrTradeOff: "Harga unit pemasok alternatif awal 3–6% lebih tinggi serta biaya audit kualifikasi kualitas selama 2–3 kuartal.",
      implementationRisk: "Perbedaan spesifikasi teknis bahan baku dan kapasitas produksi pemasok baru yang belum teruji pada volume puncak.",
      successMetrics: [
        "HHI pemasok bahan baku utama turun di bawah 2.000 dalam 12 bulan",
        "Minimal 2 pemasok terkualifikasi di 2 yurisdiksi berbeda untuk 80% SKU kritis",
        "Zero single-country stockout pada evaluasi kuartalan",
      ],
      priority: "Urgent",
      urgencyScore: 95,
      impactScore: 92,
      ownerRole: "Chief Supply Chain Officer / Procurement",
      horizon: "0–6 Bulan",
    },
    {
      id: "rec-02",
      domain: "commodity_exposure",
      domainLabelId: "Manajemen Eksposur Komoditas & FX",
      titleId: "Lindung Nilai Bertahap (Layered Hedging) Energi, Komoditas & Eksposur Impor USD",
      problemSolved: `Eksposur biaya impor (${company.importCostSharePct}%) dan energi (${company.energyShareOfCogsPct}% COGS) dengan rasio lindung nilai FX saat ini (${company.fxHedgeRatioPct}%).`,
      rationale: "Guncangan geopolitik di Hormuz/Laut Merah memicu kenaikan simultan harga minyak Brent dan depresiasi USD/IDR yang langsung menekan margin EBITDA.",
      expectedBenefit: "Meredam volatilitas COGS hingga 40–55% pada skenario kenaikan energi +20% dan pelemahan kurs +7%.",
      costOrTradeOff: "Premi instrumen lindung nilai (forward/collar/swap) sekitar 1,2–2,4% per tahun serta hilangnya sebagian upside bila harga komoditas turun tajam.",
      implementationRisk: "Risiko mismatch tenor kontrak derivatif terhadap volume pembelian aktual (over-hedging).",
      successMetrics: [
        "Rasio hedge FX eksposur impor meningkat bertahap ke koridor 65–75%",
        "Deviasi margin EBITDA aktual vs anggaran terjaga di bawah ±120 bps",
        "Kepatuhan 100% terhadap batas risiko Treasury tanpa mutasi GL aktual",
      ],
      priority: "Urgent",
      urgencyScore: 92,
      impactScore: 89,
      ownerRole: "CFO / Corporate Treasury",
      horizon: "0–3 Bulan",
    },
    {
      id: "rec-03",
      domain: "country_diversification",
      domainLabelId: "Diversifikasi Negara Pasar & Sumber",
      titleId: "Rebalancing Portofolio Ekspor-Impor Menuju Koridor Intra-ASEAN, India & Timur Tengah",
      problemSolved: "Konsentrasi perdagangan Indonesia dengan mitra utama (Tiongkok ~24,2% & AS ~9,8%) rentan terhadap eskalasi tarif resiprokal.",
      rationale: "Memanfaatkan perjanjian RCEP, IJEPA, dan pasar pertumbuhan tinggi seperti India menurunkan paparan terhadap friksi dagang AS–Tiongkok.",
      expectedBenefit: "Menjaga pertumbuhan volume penjualan saat perdagangan bilateral AS–Tiongkok terkontraksi dan meningkatkan ketahanan arus kas valas.",
      costOrTradeOff: "Biaya penetrasi pasar baru, sertifikasi regulasi, dan siklus piutang yang awalnya lebih panjang 15–30 hari.",
      implementationRisk: "Hambatan non-tarif (NTB) dan fluktuasi regulasi impor domestik negara tujuan baru.",
      successMetrics: [
        "Pangsa pasar non-tradisional tumbuh minimal +8 pp dalam 18 bulan",
        "Penurunan ketergantungan pada satu negara tujuan ekspor di bawah 20%",
      ],
      priority: "High",
      urgencyScore: 82,
      impactScore: 85,
      ownerRole: "Chief Commercial Officer / Strategy",
      horizon: "3–12 Bulan",
    },
    {
      id: "rec-04",
      domain: "supply_chain_resilience",
      domainLabelId: "Ketahanan Rantai Pasok & Jalur Maritim",
      titleId: "Kontrak Multi-Carrier & Rute Alternatif Menghindari Ketergantungan Chokepoint Tunggal",
      problemSolved: "Kerentanan pengiriman terhadap gangguan Selat Malaka, Laut Tiongkok Selatan, dan Laut Merah yang menambah transit 5–14 hari.",
      rationale: "Kombinasi kontrak kapal tahunan dengan opsi fleksibilitas pelabuhan transshipment memangkas lonjakan biaya spot freight.",
      expectedBenefit: "Pengurangan variabilitas lead-time sebesar 30% dan pengendalian lonjakan biaya logistik di bawah separuh tarif spot.",
      costOrTradeOff: "Komitmen minimum volume (minimum quantity commitment) pada beberapa lini pelayaran.",
      implementationRisk: "Penalti volume jika permintaan pasar melemah tajam melebihi proyeksi skenario Adverse.",
      successMetrics: [
        "On-Time In-Full (OTIF) pemasok terjaga ≥ 93%",
        "Varians biaya logistik terhadap budget ≤ 10% saat disrupsi maritim",
      ],
      priority: "High",
      urgencyScore: 85,
      impactScore: 84,
      ownerRole: "VP Logistics & Operations",
      horizon: "1–6 Bulan",
    },
    {
      id: "rec-05",
      domain: "strategic_reserve",
      domainLabelId: "Pertimbangan Cadangan Strategis (Safety Stock)",
      titleId: "Penyangga Persediaan Dinamis Berbasis Sinyal Geopolitical Contagion Index (GCI)",
      problemSolved: "Risiko kekurangan bahan baku mendadak (stockout) saat chokepoint terganggu atau pemasok memberlakukan kuota ekspor.",
      rationale: "Mengaitkan hari persediaan (days of inventory) secara otomatis dengan level GCI mencegah penumpukan stok saat normal sekaligus melindungi operasi saat GCI > 65.",
      expectedBenefit: "Menjamin kesinambungan produksi 30–45 hari pada bahan baku berisiko tinggi (semikonduktor, petrokimia, bahan pangan impor).",
      costOrTradeOff: "Kenaikan kebutuhan modal kerja (working capital) dan biaya penyimpanan gudang sebesar 6–10% pada SKU strategis.",
      implementationRisk: "Risiko keusangan stok atau penurunan nilai persediaan jika harga komoditas berbalik turun cepat.",
      successMetrics: [
        "Zero production halt akibat keterlambatan pasokan eksternal",
        "Cash Conversion Cycle bertambah tidak lebih dari 8 hari pada mode siaga",
      ],
      priority: "High",
      urgencyScore: 80,
      impactScore: 81,
      ownerRole: "Supply Chain Planning & Finance",
      horizon: "1–4 Bulan",
    },
    {
      id: "rec-06",
      domain: "trade_dependency",
      domainLabelId: "Pengurangan Ketergantungan Impor (Lokalisasi TKDN)",
      titleId: "Program Substitusi Input Impor & Kemitraan Pemasok Lokal Terstruktur",
      problemSolved: "Eksposur struktural terhadap biaya impor dan depresiasi USD/IDR dalam struktur HPP.",
      rationale: "Lokalisasi bertahap bahan baku antara dan kemasan menurunkan sensitivitas terhadap tarif impor, freight global, dan kurs USD/IDR secara permanen.",
      expectedBenefit: "Penurunan porsi biaya impor sebesar 5–10 pp dalam 24 bulan dan peningkatan kelayakan insentif TKDN.",
      costOrTradeOff: "Investasi awal co-development pemasok lokal dan potensi efisiensi skala yang lebih rendah pada tahap awal.",
      implementationRisk: "Keterbatasan kapasitas atau konsistensi mutu pemasok domestik tier-2.",
      successMetrics: [
        "Penurunan import cost share sebesar ≥ 5 pp dalam 24 bulan",
        "Peningkatan skor TKDN dan pengurangan eksposur USD bersih",
      ],
      priority: "Medium",
      urgencyScore: 70,
      impactScore: 86,
      ownerRole: "Manufacturing & Sourcing Director",
      horizon: "6–24 Bulan",
    },
    {
      id: "rec-07",
      domain: "geographic_diversification",
      domainLabelId: "Diversifikasi Geografis & Mitigasi Risiko Iklim",
      titleId: "Pemetaan Ketahanan Iklim Fasilitas, Asuransi Parametrik & Diversifikasi Wilayah Sumber Pangan/Energi",
      problemSolved: "Risiko cuaca ekstrem Indo-Pasifik (skor iklim Indonesia 71/100) yang menekan pasokan agribisnis, energi, dan produktivitas operasional.",
      rationale: "Menggabungkan sumber lintas zona iklim dan perlindungan asuransi parametrik mempercepat pemulihan arus kas saat bencana hidrometeorologi.",
      expectedBenefit: "Mengurangi dampak kerugian operasional cuaca ekstrem sebesar 25–40% dan menstabilkan pasokan bahan baku agrikultur.",
      costOrTradeOff: "Premi asuransi parametrik dan biaya pemeliharaan infrastruktur drainase/energi cadangan.",
      implementationRisk: "Basis risk pada asuransi parametrik apabila indeks cuaca tidak sepenuhnya berkorelasi dengan kerugian fisik lokasi.",
      successMetrics: [
        "100% fasilitas kritis memiliki rencana kontinuitas bencana iklim teruji",
        "Cakupan asuransi risiko cuaca/gangguan bisnis ≥ 80% aset inti",
      ],
      priority: "Medium",
      urgencyScore: 68,
      impactScore: 78,
      ownerRole: "Enterprise Risk Management & ESG",
      horizon: "3–18 Bulan",
    },
    {
      id: "rec-08",
      domain: "contingency_planning",
      domainLabelId: "Perencanaan Kontinjensi & Pemicu Aksi (Trigger Playbook)",
      titleId: "Aktivasi Playbook Eskalasi 3-Tahap Berbasis Ambang GCI, Kurs & Tarif Freight",
      problemSolved: "Lambatnya respons manajemen saat transisi cepat dari Base Case ke Adverse atau Severe Stress Case.",
      rationale: "Menetapkan ambang pemicu objektif (mis. GCI Indonesia > 65, Brent > $95/bbl, atau rerouting > 14 hari) menghilangkan bias keputusan saat krisis.",
      expectedBenefit: "Mempercepat waktu respons komite krisis dari hitungan minggu menjadi <72 jam dengan otorisasi jelas.",
      costOrTradeOff: "Alokasi waktu simulasi tabletop direksi kuartalan dan pemeliharaan dashboard peringatan dini.",
      implementationRisk: "Alert fatigue jika ambang pemicu diset terlalu sensitif tanpa validasi multi-sumber.",
      successMetrics: [
        "Simulasi tabletop krisis rantai pasok terlaksana minimal 2x per tahun",
        "Waktu aktivasi protokol pemasok darurat < 72 jam sejak ambang terlewati",
      ],
      priority: "High",
      urgencyScore: 84,
      impactScore: 82,
      ownerRole: "CEO / Risk Committee",
      horizon: "0–3 Bulan",
    },
  ];

  // Strategic Insights & Priority Alerts
  const baseEbitda = Math.max(1e9, company.ebitdaIdr);
  const priorityAlerts: PriorityAlert[] = [
    {
      id: "alrt-tariff",
      titleId: "Eskalasi Tarif Resiprokal & Pengawasan Transshipment AS–Tiongkok–ASEAN",
      severity: "Critical",
      likelihoodPct: 68,
      timeHorizon: "0–6 Bulan",
      economicExposureDesc: "Ekspor manufaktur, baja antara, bahan baku impor Tiongkok & volatilitas USD/IDR",
      estimatedCompanyEbitdaAtRiskIdr: Math.round(baseEbitda * 0.095),
      transmissionSummary: "Tarif naik → trade diversion & pengawasan Rules of Origin → pelemahan mata uang EM & kenaikan biaya input.",
      basis: "Model-Based Exposure Estimate",
    },
    {
      id: "alrt-maritime",
      titleId: "Kerentanan Chokepoint Maritim (Laut Merah–Suez, Hormuz & Selat Malaka)",
      severity: "Critical",
      likelihoodPct: 58,
      timeHorizon: "0–9 Bulan",
      economicExposureDesc: "68% perdagangan luar negeri Indonesia melintasi koridor Malaka; risiko lonjakan freight & energi",
      estimatedCompanyEbitdaAtRiskIdr: Math.round(baseEbitda * 0.082),
      transmissionSummary: "Rerouting 5–14 hari → tarif peti kemas +18–48% & premi asuransi → tekanan HPP & modal kerja.",
      basis: "Model-Based Exposure Estimate",
    },
    {
      id: "alrt-semi-mineral",
      titleId: "Konsentrasi Ekstrem Semikonduktor & Pembatasan Ekspor Mineral Kritis",
      severity: "High",
      likelihoodPct: 54,
      timeHorizon: "3–18 Bulan",
      economicExposureDesc: "HHI pasokan semikonduktor > 3.000; risiko capex otomasi & fragmentasi rantai pasok EV",
      estimatedCompanyEbitdaAtRiskIdr: Math.round(baseEbitda * 0.056),
      transmissionSummary: "Kontrol ekspor teknologi → lead time peralatan naik → penundaan ekspansi & kenaikan biaya modal.",
      basis: "Model-Based Exposure Estimate",
    },
    {
      id: "alrt-climate",
      titleId: "Risiko Cuaca Ekstrem Indo-Pasifik terhadap Pangan, Energi & Logistik",
      severity: "High",
      likelihoodPct: 62,
      timeHorizon: "3–12 Bulan",
      economicExposureDesc: "Skor risiko iklim Indonesia 71/100 & India 79/100; potensi pass-through inflasi pangan +2,1%",
      estimatedCompanyEbitdaAtRiskIdr: Math.round(baseEbitda * 0.048),
      transmissionSummary: "Gangguan panen & pembatasan ekspor pangan → inflasi volatile food → daya beli konsumen tertekan.",
      basis: "Model-Based Exposure Estimate",
    },
  ];

  const keyFindings = [
    `Geopolitical Contagion Index (GCI) rata-rata 10 ekonomi kunci berada pada ${avgGci}/100 (kategori High), dengan Taiwan (${countries.find((c) => c.iso3 === "TWN")!.gciScore}) dan Tiongkok (${countries.find((c) => c.iso3 === "CHN")!.gciScore}) menjadi pusat risiko transmisi tertinggi, sementara Indonesia berada pada ${idn.gciScore}/100 (±${idn.gciUncertaintyPlusMinus} poin).`,
    `Konsentrasi pemasok pada input strategis berada di zona bahaya: semikonduktor (HHI ${SUPPLY_CHAIN_VULNERABILITY_MATRIX[0].supplierHhi.toLocaleString("id-ID")}), nikel olahan (HHI ${SUPPLY_CHAIN_VULNERABILITY_MATRIX[2].supplierHhi.toLocaleString("id-ID")}), dan bahan petrokimia/manufaktur dari Tiongkok (pangsa 34%).`,
    `Sebanyak 68% perdagangan eksternal Indonesia bergantung pada kelancaran Selat Malaka dan 56% terhubung ke Laut Tiongkok Selatan, menjadikan premi angkut maritim dan lead-time sebagai kanal transmisi biaya paling cepat ke COGS dan modal kerja.`,
    `Dengan baseline aktual DB (USD/IDR Rp ${Math.round(macro.usdIdr).toLocaleString("id-ID")}, Brent USD ${macro.brentUsd.toFixed(1)}/bbl, CPI ${macro.idnCpiYoy}%, BI Rate ${macro.idnBiRate}%), simulasi skenario Adverse Digital Twin mengindikasikan potensi tekanan EBITDA perusahaan sebesar Rp ${Math.abs(Math.round(defaultDigitalTwin.spilloverOrder3.totalEbitdaImpactIdr)).toLocaleString("id-ID")} (estimasi model, bukan data aktual).`,
    `Risiko ekonomi iklim Indo-Pasifik (skor Indonesia 71/100, India 79/100) berperan sebagai pengganda risiko (risk multiplier) yang menghubungkan anomali cuaca langsung ke harga pangan (+2,1% pass-through), produktivitas industri, dan potensi drag PDB -0,45% hingga -0,74%.`,
  ];

  const strategicInsights = {
    structuralShifts: [
      "Pergeseran permanen dari efisiensi biaya murni (just-in-time) menuju ketahanan geopolitik (friend-shoring & just-in-case) yang menaikkan lantai biaya rantai pasok global secara struktural.",
      "Fragmentasi standar perdagangan teknologi dan mineral kritis membentuk dua ekosistem paralel (AS/sekutu vs Tiongkok), memaksa negara netral seperti Indonesia menyeimbangkan kepatuhan Rules of Origin.",
    ],
    underwatchedRisks: [
      "Risiko sekunder pengawasan Rules of Origin terhadap komponen antara asal Tiongkok yang dirakit di ASEAN dapat memicu tarif mendadak tanpa peringatan panjang.",
      "Kenaikan premi asuransi maritim dan asuransi bencana iklim yang membebani struktur OPEX secara diam-diam jauh sebelum gangguan fisik penuh terjadi.",
    ],
    criticalDependencies: [
      "Ketergantungan impor BBM olahan (Singapura & Teluk), gandum/pupuk (Australia & Laut Hitam), serta bahan baku petrokimia & elektronik presisi dari Asia Timur.",
      "Eksposur pembiayaan lintas batas berdenominasi USD yang mempercepat rambatan saat Federal Reserve mempertahankan suku bunga tinggi.",
    ],
    strategicOpportunities: [
      "Posisi Indonesia sebagai produsen utama nikel olahan (54% pangsa global) dan CPO (58%) memberi daya tawar strategis bila dikombinasikan dengan standar ESG & traceability.",
      "Arus relokasi manufaktur China+1 ke ASEAN membuka peluang akuisisi kapasitas pemasok lokal dan ekspansi ekspor intra-regional.",
    ],
    dominoEffects: [
      "Eskalasi Hormuz/Laut Merah → Brent & freight melonjak → subsidi energi & inflasi pangan naik → ruang pemangkasan BI Rate menyempit → USD/IDR tertekan → beban COGS impor & bunga utang perusahaan naik bersamaan.",
    ],
  };

  const dataSourceRegister = buildDataSourceRegister(retrievalTimestamp, macro.latestObservationDate);

  // 12-Section Standardized Institutional Output (Prompt Section 8)
  const researchDossier = {
    researchTitle:
      "Intelijen Geoekonomi Global, Kerentanan Rantai Pasok & Risiko Iklim: Implikasi Strategis bagi Indonesia dan Korporasi",
    researchTimestamp: retrievalTimestamp,
    executiveSummary: `Lanskap geoekonomi global memasuki fase fragmentasi struktural dengan Geopolitical Contagion Index (GCI) rata-rata 10 ekonomi utama mencapai ${avgGci}/100 (kategori High) dan Indonesia pada ${idn.gciScore}/100 (±${idn.gciUncertaintyPlusMinus} poin). Di tengah kondisi domestik yang relatif tangguh (PDB ${macro.idnGdpYoy}%, inflasi IHK ${macro.idnCpiYoy}%, BI Rate ${macro.idnBiRate}%, dan kurs USD/IDR Rp ${Math.round(macro.usdIdr).toLocaleString("id-ID")}), saluran rambatan paling kritis bagi ${company.companyName} datang dari eskalasi tarif resiprokal, kerentanan jalur maritim utama (Selat Malaka, Laut Tiongkok Selatan, Laut Merah–Suez, dan Hormuz), konsentrasi pasokan bahan baku strategis (HHI > 2.500), serta risiko cuaca ekstrem Indo-Pasifik. Prioritas jangka pendek adalah mengaktifkan diversifikasi pemasok Tier-1, menaikkan cakupan lindung nilai FX/energi secara bertahap, dan mengikat buffer persediaan pada ambang pemicu GCI.`,
    descriptiveAnalysis: {
      summary: `Pemantauan lintas kawasan mengidentifikasi 5 peristiwa geoekonomi utama yang memengaruhi 10 ekonomi kunci dan 7 rantai pasok komoditas strategis. Dari 5 sinyal utama tersebut, 3 berstatus fakta terverifikasi dari lembaga multilateral (UNCTAD, WTO, IMF, IEA), 1 berupa estimasi institusional (FAOSTAT/WMO), dan 1 merupakan sinyal media maritim yang dipisahkan secara ketat dari statistik resmi.`,
      eventsCount: GEOPOLITICAL_EVENTS_TIMELINE.length,
      trackedEconomiesCount: countries.length,
      trackedChokepointsCount: TRADE_ROUTE_CHOKEPOINTS.length,
      liveMacroAnchor: macro,
    },
    diagnosticAnalysis: {
      summary: `Analisis jaringan perdagangan dan indeks konsentrasi Herfindahl-Hirschman (HHI) menunjukkan kerentanan asimetris: Indonesia merupakan net exporter kuat pada nikel dan CPO namun memiliki ketergantungan impor tinggi pada minyak mentah/BBM olahan, gandum/pupuk, petrokimia, dan semikonduktor. Komponen terbesar GCI Indonesia adalah eksposur komoditas (${idn.gciComponents.commodityExposure}/100), kedekatan geografis chokepoint (${idn.gciComponents.geographicProximity}/100), dan eksposur perdagangan (${idn.gciComponents.tradeExposure}/100).`,
      gciMethodology: GCI_METHODOLOGY,
      highestConcentrationInput: SUPPLY_CHAIN_VULNERABILITY_MATRIX[0].commodityOrInput,
      highestConcentrationHhi: SUPPLY_CHAIN_VULNERABILITY_MATRIX[0].supplierHhi,
    },
    predictiveAnalysis: {
      summary:
        "Tiga skenario prospektif disusun untuk horizon 3–12 bulan: Base Case (estimasi probabilitas 55% ±12%), Adverse Case (30% ±10%), dan Severe Stress Case (15% ±8%). Seluruh probabilitas merupakan estimasi skenario untuk perencanaan ketahanan, bukan kepastian.",
      scenarios: predictiveScenarios,
    },
    prescriptiveRecommendations: prescriptiveRecommendations
      .slice()
      .sort((a, b) => b.urgencyScore * 0.6 + b.impactScore * 0.4 - (a.urgencyScore * 0.6 + a.impactScore * 0.4)),
    visualDashboardInventory: [
      "1. Global Geopolitical Risk Map (Peta Geo-Risiko Dunia & Chokepoint Maritim)",
      "2. Country Dependency Heatmap (Matriks 10 Ekonomi × 6 Kanal Ketergantungan)",
      "3. Global Trade Network Graph (Jaringan Negara, Kawasan, Komoditas & Industri)",
      "4. Commodity Flow Sankey Diagram (Arus Komoditas Strategis Lintas Koridor)",
      "5. Supply Chain Vulnerability Matrix & Exposure Treemap (HHI vs Kerentanan Rute)",
      "6. Geopolitical Contagion Index (GCI) Chart (Tren Historis 12 Kuartal + Komponen)",
      "7. Climate Economic Risk Map & 7-Tahap Transmisi Iklim–Ekonomi",
      "8. Supply Chain Digital Twin Scenario Fan Chart (Estimasi Model P10/P50/P90)",
    ],
    strategicInsights,
    keyFindings,
    priorityAlerts,
    dataSourceRegister,
    methodologyAndLimitations: {
      methodsUsed: [
        "Geopolitical Contagion Index (GCI) berbobot 6-komponen dengan ukuran dispersi ketidakpastian.",
        "Herfindahl-Hirschman Index (HHI = Σ s_i²) untuk konsentrasi mitra dagang dan pemasok komoditas.",
        "Network & Graph Analysis untuk hubungan impor, ekspor, supplier dependency, dan strategic trade.",
        "Supply Chain Digital Twin 3-tingkat (Order 1 langsung → Order 2 tidak langsung → Order 3 makro/EBITDA) dengan isolasi General Ledger Read-Only.",
        "Climate-to-Economy 7-node transmission framework (cuaca ekstrem → agrikultur → pangan → energi → produktivitas → asuransi → PDB).",
      ],
      limitations: [
        ...GCI_METHODOLOGY.limitations,
        "Korelasi historis antarvariabel makro dan harga komoditas tidak otomatis membuktikan hubungan kausal tanpa verifikasi mekanisme transmisi struktural.",
        "Tabel arus perdagangan referensi UN Comtrade/WTO mencerminkan struktur terbaru yang tersedia dan dapat tertinggal dari perubahan kontrak spot bulanan.",
        "Seluruh angka pada Digital Twin dan Skenario Prediktif diberi label 'Model-Based Scenario Estimate' agar tidak pernah tertukar dengan data statistik aktual.",
      ],
    },
    confidenceAssessment: {
      overallConfidence: "Medium-High (76% untuk Diagnostik Struktural · 62% untuk Proyeksi Skenario 12 Bulan)",
      segregationSummary: [
        {
          category: "Fakta Terverifikasi (Verified Fact)",
          count: dataSourceRegister.filter((s) => s.factClassification === "verified_fact").length,
          description: "Rilis resmi BI, BPS, IMF, World Bank, WTO, UN Comtrade, UNCTAD, IEA/EIA, BIS/OECD.",
        },
        {
          category: "Estimasi Institusional (Institutional Estimate)",
          count: dataSourceRegister.filter((s) => s.factClassification === "institutional_estimate").length,
          description: "Proyeksi anomali iklim, food pass-through FAOSTAT/WMO, dan bobot input-output lintas negara.",
        },
        {
          category: "Laporan Media (Media Report — Non-Statistik)",
          count: dataSourceRegister.filter((s) => s.factClassification === "media_report").length,
          description: "Sinyal cepat pasar maritim/kebijakan yang dipisahkan secara ketat dan memerlukan verifikasi resmi.",
        },
        {
          category: "Estimasi Skenario / Model & Asumsi",
          count: 3,
          description: "Base/Adverse/Severe Case, simulasi Digital Twin 3-tingkat, dan estimasi EBITDA-at-Risk.",
        },
      ],
    },
  };

  return {
    meta: {
      moduleCode: "MODULE_01",
      moduleTitleId: "Modul 01: Intelijen Global & Risiko Geoekonomi",
      moduleTitleEn: "Module 01: Global Intelligence & Geoeconomic Risk",
      retrievalTimestamp,
      liveMacroAnchor: macro,
      activeCompany: {
        name: company.companyName,
        industry: company.industry,
        revenueIdr: company.revenueIdr,
        ebitdaIdr: company.ebitdaIdr,
        importCostSharePct: company.importCostSharePct,
        energyShareOfCogsPct: company.energyShareOfCogsPct,
        fxHedgeRatioPct: company.fxHedgeRatioPct,
      },
    },
    headlineMetrics: {
      globalAvgGci: avgGci,
      indonesiaGci: idn.gciScore,
      indonesiaGciCategory: idn.gciCategory,
      indonesiaGciUncertainty: idn.gciUncertaintyPlusMinus,
      indonesiaGciDeltaQoQ: idn.gciDeltaQoQ,
      highestChokepointRisk: TRADE_ROUTE_CHOKEPOINTS.reduce((a, b) =>
        a.vulnerabilityScore >= b.vulnerabilityScore ? a : b
      ),
      criticalSupplyChainsCount: SUPPLY_CHAIN_VULNERABILITY_MATRIX.filter(
        (n) => n.riskTier === "Critical"
      ).length,
      indonesiaClimateRiskScore: idn.climateRiskScore,
      adverseEbitdaAtRiskIdr: defaultDigitalTwin.spilloverOrder3.totalEbitdaImpactIdr,
    },
    layer1Descriptive: {
      countries,
      chokepoints: TRADE_ROUTE_CHOKEPOINTS,
      eventsTimeline: GEOPOLITICAL_EVENTS_TIMELINE,
      commodityMovements: [
        {
          code: "CMDTY_BRENT",
          name: "Minyak Mentah Brent",
          latestValue: macro.brentUsd,
          unit: "USD/bbl",
          historicalAvg5Y: 79.4,
          deviationPct: Number((((macro.brentUsd - 79.4) / 79.4) * 100).toFixed(1)),
          geoeconomicDriver: "Premi risiko Selat Hormuz & disiplin pasokan OPEC+",
          basis: "Live DB / World Bank Benchmark",
        },
        {
          code: "CMDTY_COAL",
          name: "Batu Bara Termal Newcastle",
          latestValue: macro.coalUsd,
          unit: "USD/MT",
          historicalAvg5Y: 138.0,
          deviationPct: Number((((macro.coalUsd - 138.0) / 138.0) * 100).toFixed(1)),
          geoeconomicDriver: "Permintaan listrik Asia & substitusi LNG Eropa/Asia",
          basis: "Live DB / ICE Newcastle Benchmark",
        },
        {
          code: "CMDTY_CPO",
          name: "Minyak Sawit Mentah (CPO)",
          latestValue: macro.cpoUsd,
          unit: "USD/MT",
          historicalAvg5Y: 910.0,
          deviationPct: Number((((macro.cpoUsd - 910.0) / 910.0) * 100).toFixed(1)),
          geoeconomicDriver: "Mandat biodiesel domestik, cuaca ENSO & permintaan India",
          basis: "Live DB / World Bank Pink Sheet",
        },
        {
          code: "FX_USD_IDR",
          name: "Kurs Spot USD/IDR",
          latestValue: macro.usdIdr,
          unit: "IDR/USD",
          historicalAvg5Y: 15250,
          deviationPct: Number((((macro.usdIdr - 15250) / 15250) * 100).toFixed(1)),
          geoeconomicDriver: "Spread BI Rate vs Fed Rate & sentimen risk-off geopolitik",
          basis: "Live DB / Bank Indonesia JISDOR",
        },
      ],
    },
    layer2Diagnostic: {
      gciMethodology: GCI_METHODOLOGY,
      gciHistoricalSeries,
      tradeNetwork: GLOBAL_TRADE_NETWORK,
      commoditySankey: COMMODITY_SANKEY_FLOWS,
      supplyChainMatrix: SUPPLY_CHAIN_VULNERABILITY_MATRIX,
      exposureTreemap: SUPPLY_CHAIN_VULNERABILITY_MATRIX.map((item) => ({
        name: item.commodityOrInput,
        value: item.annualExposureUsdBn,
        supplierHhi: item.supplierHhi,
        riskTier: item.riskTier,
        sector: item.sector,
      })),
    },
    layer3Predictive: {
      scenarios: predictiveScenarios,
      defaultDigitalTwin,
    },
    layer4Prescriptive: {
      recommendations: researchDossier.prescriptiveRecommendations,
    },
    climateEconomicRisk: {
      transmissionChain: [
        {
          stage: 1,
          node: "Cuaca Ekstrem & Anomali Iklim (ENSO / Gelombang Panas / Banjir)",
          metric: `Skor Indonesia ${idn.climateDrivers.extremeWeatherSeverity}/100`,
          mechanism: "Peningkatan frekuensi kekeringan, banjir pelabuhan, dan suhu ekstrem Indo-Pasifik.",
        },
        {
          stage: 2,
          node: "Output Agrikultur & Panen Strategis",
          metric: `${idn.climateDrivers.agriculturalOutputImpactPct}% estimasi deviasi yield`,
          mechanism: "Penurunan produktivitas beras, CPO, gandum, dan komoditas pangan utama.",
        },
        {
          stage: 3,
          node: "Harga Pangan & Inflasi Volatile Food",
          metric: `+${idn.climateDrivers.foodPricePassThroughPct}% estimasi pass-through`,
          mechanism: "Kenaikan harga pangan global/domestik serta potensi pembatasan ekspor negara produsen.",
        },
        {
          stage: 4,
          node: "Keandalan Pasokan Energi & Hidropower",
          metric: `Skor kerentanan ${idn.climateDrivers.energySupplyVulnerability}/100`,
          mechanism: "Gangguan distribusi batu bara/BBM, lonjakan beban pendinginan, dan volatilitas hidro.",
        },
        {
          stage: 5,
          node: "Produktivitas Industri & Rantai Pasok",
          metric: `${idn.climateDrivers.industrialProductivityRiskPct}% tekanan produktivitas`,
          mechanism: "Gangguan jam kerja luar ruangan, keterlambatan pelabuhan, dan biaya utilitas pabrik.",
        },
        {
          stage: 6,
          node: "Eksposur Asuransi & Premi Risiko Aset",
          metric: `USD ${idn.climateDrivers.insuranceExposureUsdBn} Miliar eksposur IDN`,
          mechanism: "Kenaikan premi asuransi properti, kargo maritim, dan gangguan bisnis (business interruption).",
        },
        {
          stage: 7,
          node: "Pertumbuhan Ekonomi (PDB) & Margin Korporasi",
          metric: `${idn.climateDrivers.estimatedGdpDragPct}% estimasi drag PDB/tahun`,
          mechanism: "Kombinasi inflasi pangan, biaya energi, dan gangguan logistik menekan permintaan & margin.",
        },
      ],
      countryClimateTable: countries.map((c) => ({
        iso3: c.iso3,
        nameId: c.nameId,
        region: c.region,
        lon: c.lon,
        lat: c.lat,
        climateRiskScore: c.climateRiskScore,
        ...c.climateDrivers,
      })),
    },
    strategicInsights: {
      executiveSummary: researchDossier.executiveSummary,
      keyFindings,
      insights: strategicInsights,
      priorityAlerts,
    },
    researchDossier,
    dataSourceRegister,
  };
}
