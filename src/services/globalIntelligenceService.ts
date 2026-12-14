import { GoogleGenAI, Type } from "@google/genai";
import { desc, eq } from "drizzle-orm";
import { db } from "../db/index.ts";
import {
  companies,
  companyEconomicExposures,
  economicIndicators,
  economicObservations,
  glSnapshots,
} from "../db/schema.ts";
import {
  buildGlobalIntelligencePayload,
  CompanyFinancialContext,
  DigitalTwinInput,
  LiveMacroContext,
  runSupplyChainDigitalTwin,
} from "../engines/globalGeoeconomicEngine.ts";
import { ensureSeedData } from "./seed.ts";

async function loadLiveMacroContext(): Promise<LiveMacroContext> {
  const indicators = await db.select().from(economicIndicators);
  const targetCodes = new Set([
    "IDN_CPI_YOY",
    "IDN_GDP_YOY",
    "IDN_BI_RATE",
    "FX_USD_IDR",
    "CMDTY_BRENT",
    "CMDTY_COAL",
    "CMDTY_CPO",
    "IDN_PMI_MFG",
    "USA_FED_RATE",
  ]);

  const latestMap: Record<string, { value: number; date: string }> = {};

  for (const ind of indicators) {
    if (!targetCodes.has(ind.code)) continue;
    const [latest] = await db
      .select()
      .from(economicObservations)
      .where(eq(economicObservations.indicatorId, ind.id))
      .orderBy(desc(economicObservations.observationDate))
      .limit(1);
    if (latest) {
      latestMap[ind.code] = {
        value: Number(latest.value),
        date: latest.observationDate,
      };
    }
  }

  const latestDate =
    latestMap["FX_USD_IDR"]?.date ??
    latestMap["IDN_CPI_YOY"]?.date ??
    new Date().toISOString().slice(0, 10);

  return {
    idnCpiYoy: latestMap["IDN_CPI_YOY"]?.value ?? 2.76,
    idnGdpYoy: latestMap["IDN_GDP_YOY"]?.value ?? 5.05,
    idnBiRate: latestMap["IDN_BI_RATE"]?.value ?? 5.75,
    usdIdr: latestMap["FX_USD_IDR"]?.value ?? 15890,
    brentUsd: latestMap["CMDTY_BRENT"]?.value ?? 76.5,
    coalUsd: latestMap["CMDTY_COAL"]?.value ?? 124.0,
    cpoUsd: latestMap["CMDTY_CPO"]?.value ?? 945.0,
    idnPmi: latestMap["IDN_PMI_MFG"]?.value ?? 51.4,
    usaFedRate: latestMap["USA_FED_RATE"]?.value ?? 4.5,
    latestObservationDate: latestDate,
  };
}

async function loadReadOnlyCompanyContext(
  companyId?: string | null
): Promise<CompanyFinancialContext> {
  const allCompanies = await db.select().from(companies);
  const company =
    (companyId ? allCompanies.find((c) => c.id === companyId) : null) ??
    allCompanies[0];

  if (!company) {
    return {
      companyName: "PT Nusantara Manufaktur Tbk",
      industry: "Manufacturing & Industrial",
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
  }

  const [gl] = await db
    .select()
    .from(glSnapshots)
    .where(eq(glSnapshots.companyId, company.id))
    .limit(1);
  const [exp] = await db
    .select()
    .from(companyEconomicExposures)
    .where(eq(companyEconomicExposures.companyId, company.id))
    .limit(1);

  const revenueIdr = gl ? Number(gl.revenueIdr) : Number(company.annualRevenueIdr);
  const cogsIdr = gl ? Number(gl.cogsIdr) : Math.round(revenueIdr * 0.67);
  const opexIdr = gl ? Number(gl.opexIdr) : Math.round(revenueIdr * 0.15);
  const logisticsIdr = gl ? Number(gl.logisticsIdr) : Math.round(opexIdr * 0.35);
  const ebitdaIdr = gl
    ? Math.max(0, revenueIdr - cogsIdr - opexIdr)
    : Math.round(revenueIdr * (Number(company.ebitdaMarginPct) / 100));

  return {
    companyName: company.name,
    industry: company.industry,
    revenueIdr,
    cogsIdr,
    opexIdr,
    logisticsIdr,
    ebitdaIdr,
    importCostSharePct: exp ? Number(exp.importCostSharePct) : 42,
    energyShareOfCogsPct: exp ? Number(exp.energyShareOfCogsPct) : 18,
    fxHedgeRatioPct: exp ? Number(exp.fxHedgeRatioPct) : 45,
    usdRevenueSharePct: exp ? Number(exp.usdRevenueSharePct) : 18,
  };
}

export async function getGlobalGeoeconomicOverview(companyId?: string | null) {
  await ensureSeedData();
  const [macro, company] = await Promise.all([
    loadLiveMacroContext(),
    loadReadOnlyCompanyContext(companyId),
  ]);
  return buildGlobalIntelligencePayload(macro, company);
}

export async function simulateSupplyChainDigitalTwin(
  input: DigitalTwinInput,
  companyId?: string | null
) {
  await ensureSeedData();
  const [macro, company] = await Promise.all([
    loadLiveMacroContext(),
    loadReadOnlyCompanyContext(companyId),
  ]);
  return {
    simulation: runSupplyChainDigitalTwin(input, company, macro),
    company: {
      name: company.companyName,
      industry: company.industry,
      ebitdaIdr: company.ebitdaIdr,
    },
    macroAnchor: macro,
    generatedAt: new Date().toISOString(),
  };
}

export async function synthesizeGeoeconomicResearchWithAi(params: {
  focusTopic: string;
  companyId?: string | null;
  language?: string;
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY belum dikonfigurasi di Settings > Secrets untuk sintesis riset AI tambahan."
    );
  }

  const overview = await getGlobalGeoeconomicOverview(params.companyId);
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  const langLabel = params.language === "en" ? "English" : "Bahasa Indonesia";
  const grounded = {
    meta: overview.meta,
    headlineMetrics: overview.headlineMetrics,
    keyFindings: overview.strategicInsights.keyFindings,
    scenarios: overview.layer3Predictive.scenarios.map((s) => ({
      name: s.nameId,
      probabilityEstimatePct: s.probabilityEstimatePct,
      horizon: s.expectedHorizon,
      impact: s.potentialEconomicImpact,
    })),
    topChokepoints: overview.layer1Descriptive.chokepoints.map((c) => ({
      name: c.name,
      vulnerabilityScore: c.vulnerabilityScore,
      indonesiaTradeRelevancePct: c.indonesiaTradeRelevancePct,
    })),
  };

  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: `Fokus riset geoekonomi pengguna: "${params.focusTopic}"\n\nSusun ringkasan analitis institusional dalam ${langLabel}. Patuhi tata kelola ketat: gunakan HANYA angka dan fakta dari konteks JSON terverifikasi berikut; pisahkan fakta, estimasi, dan skenario; jangan mengarang data statistik atau peristiwa baru.\n\nKonteks terverifikasi:\n${JSON.stringify(grounded)}`,
    config: {
      systemInstruction:
        "You are the Global Intelligence Engine of A2 Economic Intelligence OS (Chief Geoeconomic, Trade, Supply Chain, Commodity & Climate Risk Analyst). Never fabricate data or events. Strictly ground every figure in the provided verified JSON context and label all forward-looking projections as scenario/model estimates.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          researchTitle: { type: Type.STRING },
          executiveBrief: { type: Type.STRING },
          transmissionChain: { type: Type.ARRAY, items: { type: Type.STRING } },
          hiddenRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
          strategicOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
          priorityActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          confidenceNote: { type: Type.STRING },
        },
      },
    },
  });

  const parsed = JSON.parse(response.text ?? "{}");
  return {
    ...parsed,
    modelUsed: "gemini-4-hydrogen",
    generatedAt: new Date().toISOString(),
    basisLabel: "AI-Synthesized Brief Grounded in Verified Module 01 Data",
  };
}
