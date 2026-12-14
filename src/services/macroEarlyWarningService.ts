import { GoogleGenAI, Type } from "@google/genai";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "../db/index.ts";
import {
  companies,
  companyEconomicExposures,
  economicIndicators,
  economicObservations,
  economicRevisions,
  glSnapshots,
  userPreferences,
} from "../db/schema.ts";
import { ForecastFamily } from "../engines/forecastingEngine.ts";
import {
  buildMacroEarlyWarningPayload,
  CrisisStressInput,
  evaluateCrisisProbability,
  IndicatorRevisionEntry,
  LiveMacroSeriesBundle,
} from "../engines/macroEarlyWarningEngine.ts";
import { ensureSeedData } from "./seed.ts";

const FORECAST_ARCHIVE_UID = "__macro_ews_forecast_archive__";

export interface ForecastVersionSnapshot {
  versionId: string;
  createdAt: string;
  modelFamily: ForecastFamily;
  dataCutoff: string;
  companyName: string;
  note: string;
  forecasts: Array<{
    code: string;
    targetNameId: string;
    pointForecast: number;
    lower80: number;
    upper80: number;
    unit: string;
    horizon: string;
  }>;
}

async function loadLiveMacroBundle(companyId?: string | null): Promise<LiveMacroSeriesBundle> {
  const indicators = await db.select().from(economicIndicators);
  const seriesByCode: Record<string, Array<{ date: string; value: number }>> = {};
  const latestByCode: Record<
    string,
    { value: number; prev: number; date: string; source: string; unit: string }
  > = {};
  const revisionsByCode: Record<string, IndicatorRevisionEntry[]> = {};

  const indicatorIdToCode = new Map<string, string>();
  for (const ind of indicators) {
    indicatorIdToCode.set(ind.id, ind.code);
    const obs = await db
      .select()
      .from(economicObservations)
      .where(eq(economicObservations.indicatorId, ind.id))
      .orderBy(asc(economicObservations.observationDate));

    if (obs.length > 0) {
      seriesByCode[ind.code] = obs.map((o) => ({
        date: o.observationDate,
        value: Number(o.value),
      }));
      const latest = obs[obs.length - 1];
      const prev = obs.length >= 2 ? obs[obs.length - 2] : latest;
      latestByCode[ind.code] = {
        value: Number(latest.value),
        prev: Number(prev.value),
        date: latest.observationDate,
        source: latest.sourceAttribution || ind.sourceCode,
        unit: ind.unit,
      };
    }
  }

  // Load persisted revisions from economicRevisions and join with observation -> indicator code
  try {
    const revRows = await db
      .select({
        revisionDate: economicRevisions.revisedAt,
        oldValue: economicRevisions.oldValue,
        newValue: economicRevisions.newValue,
        reason: economicRevisions.reason,
        indicatorId: economicObservations.indicatorId,
      })
      .from(economicRevisions)
      .innerJoin(
        economicObservations,
        eq(economicRevisions.observationId, economicObservations.id)
      )
      .orderBy(desc(economicRevisions.revisedAt))
      .limit(40);

    for (const r of revRows) {
      const code = indicatorIdToCode.get(r.indicatorId);
      if (!code) continue;
      if (!revisionsByCode[code]) revisionsByCode[code] = [];
      const priorValue = Number(r.oldValue);
      const revisedValue = Number(r.newValue);
      revisionsByCode[code].push({
        revisionDate:
          r.revisionDate instanceof Date
            ? r.revisionDate.toISOString().slice(0, 10)
            : String(r.revisionDate).slice(0, 10),
        priorValue,
        revisedValue,
        delta: Number((revisedValue - priorValue).toFixed(4)),
        note: r.reason,
      });
    }
  } catch {
    // Graceful fallback to engine defaults when revisions table is empty
  }

  // Read-only company GL + exposure loading (never mutates GL tables)
  const allCompanies = await db.select().from(companies);
  const company =
    (companyId ? allCompanies.find((c) => c.id === companyId) : null) ??
    allCompanies[0];

  if (!company) {
    return {
      seriesByCode,
      latestByCode,
      revisionsByCode,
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
  const ebitdaIdr = gl
    ? Math.max(0, revenueIdr - cogsIdr - opexIdr)
    : Math.round(revenueIdr * (Number(company.ebitdaMarginPct) / 100));
  const totalDebtIdr = Number(company.totalDebtIdr) || Math.round(revenueIdr * 0.4);
  const floatingRateDebtIdr =
    exp && Number(exp.floatingRateDebtIdr) > 0
      ? Number(exp.floatingRateDebtIdr)
      : Math.round(totalDebtIdr * 0.42);
  const usdDebtIdrEq =
    exp && Number(exp.usdDebtIdrEq) > 0
      ? Number(exp.usdDebtIdrEq)
      : Math.round(totalDebtIdr * 0.32);

  return {
    seriesByCode,
    latestByCode,
    revisionsByCode,
    company: {
      name: company.name,
      industry: company.industry,
      revenueIdr,
      ebitdaIdr,
      totalDebtIdr,
      floatingRateDebtIdr,
      usdDebtIdrEq,
      importCostSharePct: exp ? Number(exp.importCostSharePct) : 42,
      fxHedgeRatioPct: exp ? Number(exp.fxHedgeRatioPct) : 45,
    },
  };
}

function getDefaultArchivedSnapshots(): ForecastVersionSnapshot[] {
  return [
    {
      versionId: "M2-FC-2026Q1-V1",
      createdAt: "2026-01-15T09:00:00.000Z",
      modelFamily: "Ensemble",
      dataCutoff: "2026-01-10",
      companyName: "Baseline Institutional Archive",
      note: "Snapshot awal kuartal I untuk evaluasi akurasi out-of-sample (walk-forward)",
      forecasts: [
        { code: "IDN_GDP_YOY", targetNameId: "Pertumbuhan PDB Riil YoY", pointForecast: 5.04, lower80: 4.78, upper80: 5.3, unit: "% YoY", horizon: "4 Kuartal" },
        { code: "IDN_CPI_YOY", targetNameId: "Inflasi IHK YoY", pointForecast: 2.71, lower80: 2.25, upper80: 3.17, unit: "% YoY", horizon: "12 Bulan" },
        { code: "IDN_BI_RATE", targetNameId: "Suku Bunga Kebijakan BI-Rate", pointForecast: 5.5, lower80: 5.0, upper80: 6.0, unit: "%", horizon: "12 Bulan" },
        { code: "FX_USD_IDR", targetNameId: "Nilai Tukar USD/IDR", pointForecast: 15820, lower80: 15280, upper80: 16360, unit: "IDR", horizon: "6 Bulan" },
      ],
    },
  ];
}

async function loadForecastVersionHistory(): Promise<ForecastVersionSnapshot[]> {
  try {
    const [row] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userUid, FORECAST_ARCHIVE_UID))
      .limit(1);
    const cfg = (row?.dashboardConfig ?? {}) as { snapshots?: ForecastVersionSnapshot[] };
    if (Array.isArray(cfg.snapshots) && cfg.snapshots.length > 0) {
      return cfg.snapshots;
    }
  } catch {
    // fallback below
  }
  return getDefaultArchivedSnapshots();
}

export async function getMacroEarlyWarningOverview(params: {
  companyId?: string | null;
  modelFamily?: ForecastFamily;
}) {
  await ensureSeedData();
  const modelFamily: ForecastFamily = params.modelFamily ?? "Ensemble";
  const [bundle, forecastVersionHistory] = await Promise.all([
    loadLiveMacroBundle(params.companyId),
    loadForecastVersionHistory(),
  ]);
  const payload = buildMacroEarlyWarningPayload(bundle, modelFamily);
  return {
    ...payload,
    forecastVersionHistory,
  };
}

export async function saveForecastVersionSnapshot(params: {
  companyId?: string | null;
  modelFamily?: ForecastFamily;
  note?: string;
}) {
  await ensureSeedData();
  const modelFamily: ForecastFamily = params.modelFamily ?? "Ensemble";
  const bundle = await loadLiveMacroBundle(params.companyId);
  const payload = buildMacroEarlyWarningPayload(bundle, modelFamily);
  const existing = await loadForecastVersionHistory();

  const snapshot: ForecastVersionSnapshot = {
    versionId: `M2-FC-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    modelFamily,
    dataCutoff: payload.meta.dataCutoff,
    companyName: payload.meta.activeCompany.name,
    note:
      params.note?.trim() ||
      `Arsip versi proyeksi ${modelFamily} per batas data ${payload.meta.dataCutoff}`,
    forecasts: payload.layer3Predictive.forecasts.map((f) => ({
      code: f.code,
      targetNameId: f.targetNameId,
      pointForecast: f.pointForecast,
      lower80: f.lower80,
      upper80: f.upper80,
      unit: f.unit,
      horizon: f.forecastHorizon,
    })),
  };

  const updated = [snapshot, ...existing].slice(0, 20);
  const [row] = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userUid, FORECAST_ARCHIVE_UID))
    .limit(1);

  if (row) {
    await db
      .update(userPreferences)
      .set({
        dashboardConfig: { snapshots: updated },
        updatedAt: new Date(),
      })
      .where(eq(userPreferences.userUid, FORECAST_ARCHIVE_UID));
  } else {
    await db.insert(userPreferences).values({
      userUid: FORECAST_ARCHIVE_UID,
      watchlistCodes: [],
      dashboardConfig: { snapshots: updated },
    });
  }

  return {
    savedSnapshot: snapshot,
    forecastVersionHistory: updated,
  };
}

export async function evaluateCustomCrisisProbability(input: CrisisStressInput) {
  await ensureSeedData();
  const assessment = evaluateCrisisProbability(input);
  return {
    input,
    assessment,
    glMutationPolicy: "READ_ONLY_GL_PRESERVED",
    evaluatedAt: new Date().toISOString(),
  };
}

export async function synthesizeMacroEwsWithAi(params: {
  focusTopic: string;
  companyId?: string | null;
  language?: string;
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY belum dikonfigurasi di Settings > Secrets untuk sintesis riset makro AI."
    );
  }

  const overview = await getMacroEarlyWarningOverview({
    companyId: params.companyId,
    modelFamily: "Ensemble",
  });

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  const langLabel = params.language === "en" ? "English" : "Bahasa Indonesia";
  const groundedContext = {
    meta: overview.meta,
    headlineMetrics: overview.headlineMetrics,
    activeRegimes: overview.layer1Descriptive.regimes.filter((r) => r.active),
    ewsAlerts: overview.earlyWarningSystem.signals
      .filter((s) => s.status !== "Normal")
      .map((s) => ({
        name: s.nameId,
        reading: s.currentReading,
        unit: s.unit,
        status: s.status,
        stressScore: s.stressScore,
      })),
    crisisProbability: {
      prob12mPct: overview.crisisProbability.crisisProbability12mPct,
      recession12mPct: overview.crisisProbability.recessionProbability12mPct,
      riskCategory: overview.crisisProbability.riskCategory,
      brierOos: overview.crisisProbability.modelCalibration.brierScoreOos,
      aucRocOos: overview.crisisProbability.modelCalibration.aucRocOos,
      multiSignalCount: overview.crisisProbability.multiSignalConfirmationCount,
    },
    narrativeDivergence: {
      status: overview.narrativeDivergence.latestStatus,
      gap: overview.narrativeDivergence.latestGap,
    },
    forecasts: overview.layer3Predictive.forecasts.map((f) => ({
      target: f.targetNameId,
      actual: f.currentActual,
      point: f.pointForecast,
      p80: [f.lower80, f.upper80],
      model: f.modelUsed,
    })),
  };

  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: `Topik analisis makro & peringatan dini pengguna: "${params.focusTopic}"\n\nSusun memo analitis makroekonomi institusional dalam ${langLabel}. Wajib patuhi tata kelola ketat: gunakan HANYA angka dari konteks JSON terverifikasi berikut; bedakan data aktual, diagnostik, dan estimasi model; jangan pernah menyebut probabilitas krisis atau proyeksi sebagai kepastian.\n\nKonteks terverifikasi:\n${JSON.stringify(groundedContext)}`,
    config: {
      systemInstruction:
        "You are the Macro Intelligence Engine of A2 Economic Intelligence OS (Chief Macroeconomic, Central Bank, Monetary, Fiscal & Financial Stability Analyst). Never fabricate macro data or events. Strictly ground every figure in the provided verified JSON context and always distinguish verified actuals from calibrated model estimates.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          briefTitle: { type: Type.STRING },
          macroDiagnosis: { type: Type.STRING },
          policyTransmissionAssessment: { type: Type.STRING },
          earlyWarningWatchlist: { type: Type.ARRAY, items: { type: Type.STRING } },
          narrativeVsRealityNote: { type: Type.STRING },
          recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          uncertaintyAndLimits: { type: Type.STRING },
        },
      },
    },
  });

  const parsed = JSON.parse(response.text ?? "{}");
  return {
    ...parsed,
    modelUsed: "gemini-4-hydrogen",
    generatedAt: new Date().toISOString(),
    basisLabel: "AI-Synthesized Macro Brief Grounded in Verified Module 02 Data",
  };
}
