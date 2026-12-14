import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Archive,
  Bot,
  Compass,
  Download,
  FileText,
  Gauge,
  GitBranch,
  History,
  Layers,
  RefreshCw,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from "lucide-react";
import { ChartContainer } from "../components/ChartContainer";
import {
  buildCountryMacroRadarOption,
  buildCrisisContributionBarOption,
  buildCrisisProbabilityTimelineOption,
  buildEconomicCycleClockOption,
  buildEconomicStressHeatmapOption,
  buildInflationInterestRateOption,
  buildMacroDashboardTrendOption,
  buildNarrativeDivergenceOption,
  buildPolicyTransmissionDiagramOption,
  buildSentimentTrendOption,
  buildYieldCurveOption,
} from "../components/MacroEarlyWarningCharts";
import { ErrorState, KpiCard, LoadingSkeleton, SectionHeader } from "../components/UiPrimitives";
import type { ForecastFamily } from "../engines/forecastingEngine";
import type {
  buildMacroEarlyWarningPayload,
  CrisisProbabilityAssessment,
  CrisisStressInput,
  MacroPillar,
} from "../engines/macroEarlyWarningEngine";
import type { ForecastVersionSnapshot } from "../services/macroEarlyWarningService";
import { apiFetch } from "../lib/apiClient";
import { formatNumber, formatRupiah, formatSignedNumber } from "../lib/formatters";
import { useAppStore } from "../store/useAppStore";

type MacroEwsOverviewResponse = ReturnType<typeof buildMacroEarlyWarningPayload> & {
  forecastVersionHistory: ForecastVersionSnapshot[];
};

type WorkspaceTab =
  | "data_center_l1"
  | "diagnostic_policy"
  | "ews_crisis"
  | "predictive_narrative"
  | "prescriptive_report";

type PillarFilter = "ALL" | MacroPillar;

const PILLAR_TABS: Array<{ id: PillarFilter; label: string }> = [
  { id: "ALL", label: "Semua (6 Pilar)" },
  { id: "growth", label: "Growth" },
  { id: "inflation", label: "Inflation" },
  { id: "monetary", label: "Monetary" },
  { id: "external", label: "External Sector" },
  { id: "labor", label: "Labor Market" },
  { id: "financial_stability", label: "Financial Stability" },
];

function formatMetricByUnit(value: number, unit: string): string {
  if (unit.includes("IDR")) {
    return formatRupiah(value);
  }
  if (unit.includes("bps")) {
    return `${formatNumber(value, 0)} bps`;
  }
  return `${formatNumber(value, 2)} ${unit}`;
}

function getStatusColorClass(status: string): string {
  if (status === "Critical" || status === "Severe" || status === "High") return "text-[#F6465D]";
  if (status === "Warning" || status === "Elevated" || status === "Watch" || status === "Guarded") {
    return "text-[#F0B90B]";
  }
  return "text-[#0ECB81]";
}

export function MacroEarlyWarningView() {
  const { activeCompanyId, language } = useAppStore();
  const isEn = language === "en";

  const [tab, setTab] = useState<WorkspaceTab>("data_center_l1");
  const [modelFamily, setModelFamily] = useState<ForecastFamily>("Ensemble");
  const [data, setData] = useState<MacroEwsOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Layer 1 filters
  const [pillarFilter, setPillarFilter] = useState<PillarFilter>("ALL");
  const [indicatorSearch, setIndicatorSearch] = useState("");
  const [expandedRevisionCode, setExpandedRevisionCode] = useState<string | null>("IDN_GDP_YOY");

  // Crisis Probability interactive stress testing
  const [stressInput, setStressInput] = useState<CrisisStressInput | null>(null);
  const [customCrisis, setCustomCrisis] = useState<CrisisProbabilityAssessment | null>(null);
  const [evaluatingCrisis, setEvaluatingCrisis] = useState(false);

  // Forecast versioning state
  const [snapshotNote, setSnapshotNote] = useState("");
  const [savingSnapshot, setSavingSnapshot] = useState(false);
  const [snapshotMsg, setSnapshotMsg] = useState<string | null>(null);

  // Layer 4 filter
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | "Urgent" | "High" | "Medium">("ALL");

  // Optional AI synthesis state
  const [aiTopic, setAiTopic] = useState(
    "Transmisi suku bunga tinggi, volatilitas USD/IDR, dan sinyal peringatan dini bagi struktur utang & margin perusahaan"
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiBrief, setAiBrief] = useState<{
    briefTitle?: string;
    macroDiagnosis?: string;
    policyTransmissionAssessment?: string;
    earlyWarningWatchlist?: string[];
    narrativeVsRealityNote?: string;
    recommendedActions?: string[];
    uncertaintyAndLimits?: string;
    modelUsed?: string;
    generatedAt?: string;
    basisLabel?: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (activeCompanyId) params.set("companyId", activeCompanyId);
      params.set("modelFamily", modelFamily);
      const res = await apiFetch<MacroEwsOverviewResponse>(
        `/api/v1/macro-ews/overview?${params.toString()}`
      );
      setData(res);
      setStressInput((prev) => prev ?? res.defaultCrisisInput);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat Modul 02 Makro & EWS.");
    } finally {
      setLoading(false);
    }
  }, [activeCompanyId, modelFamily]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeCrisisAssessment = customCrisis ?? data?.crisisProbability ?? null;

  const handleEvaluateCrisis = async () => {
    if (!stressInput) return;
    setEvaluatingCrisis(true);
    try {
      const res = await apiFetch<{ assessment: CrisisProbabilityAssessment }>(
        "/api/v1/macro-ews/crisis-probability/evaluate",
        {
          method: "POST",
          body: JSON.stringify(stressInput),
        }
      );
      setCustomCrisis(res.assessment);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Evaluasi probabilitas krisis gagal.");
    } finally {
      setEvaluatingCrisis(false);
    }
  };

  const handleResetCrisisStress = () => {
    if (!data) return;
    setStressInput(data.defaultCrisisInput);
    setCustomCrisis(null);
  };

  const handleSaveForecastSnapshot = async () => {
    setSavingSnapshot(true);
    setSnapshotMsg(null);
    try {
      const res = await apiFetch<{
        savedSnapshot: ForecastVersionSnapshot;
        forecastVersionHistory: ForecastVersionSnapshot[];
      }>("/api/v1/macro-ews/forecasts/snapshot", {
        method: "POST",
        body: JSON.stringify({
          companyId: activeCompanyId ?? undefined,
          modelFamily,
          note: snapshotNote.trim() || undefined,
        }),
      });
      setData((prev) =>
        prev ? { ...prev, forecastVersionHistory: res.forecastVersionHistory } : prev
      );
      setSnapshotNote("");
      setSnapshotMsg(`Versi ${res.savedSnapshot.versionId} tersimpan untuk audit akurasi historis.`);
    } catch (err) {
      setSnapshotMsg(err instanceof Error ? err.message : "Gagal menyimpan versi proyeksi.");
    } finally {
      setSavingSnapshot(false);
    }
  };

  const handleSynthesizeAi = async () => {
    if (aiTopic.trim().length < 4) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await apiFetch<NonNullable<typeof aiBrief>>(
        "/api/v1/macro-ews/research/synthesize",
        {
          method: "POST",
          body: JSON.stringify({
            focusTopic: aiTopic.trim(),
            companyId: activeCompanyId ?? undefined,
            language: isEn ? "en" : "id",
          }),
        }
      );
      setAiBrief(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Sintesis AI tidak tersedia.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleExport14SectionMarkdown = () => {
    if (!data) return;
    const lines = [
      `# ${data.meta.moduleTitleId}`,
      `Perusahaan Aktif: ${data.meta.activeCompany.name} (${data.meta.activeCompany.industry})`,
      `Batas Data: ${data.meta.dataCutoff} · Model Prediktif: ${data.meta.selectedModelFamily}`,
      `Dihasilkan: ${data.meta.generatedAt}`,
      "",
      ...data.report14Sections.sections.flatMap((s) => [
        `## ${s.num}. ${s.title}`,
        s.content,
        "",
      ]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `module-02-macro-ews-report-${data.meta.dataCutoff}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredIndicators = useMemo(() => {
    if (!data) return [];
    const q = indicatorSearch.trim().toLowerCase();
    return data.dataCenterIndicators.filter((ind) => {
      if (pillarFilter !== "ALL" && ind.pillar !== pillarFilter) return false;
      if (!q) return true;
      return (
        ind.nameId.toLowerCase().includes(q) ||
        ind.nameEn.toLowerCase().includes(q) ||
        ind.code.toLowerCase().includes(q) ||
        ind.sourceName.toLowerCase().includes(q)
      );
    });
  }, [data, pillarFilter, indicatorSearch]);

  const filteredActions = useMemo(() => {
    if (!data) return [];
    if (priorityFilter === "ALL") return data.layer4Prescriptive.actions;
    return data.layer4Prescriptive.actions.filter((a) => a.priority === priorityFilter);
  }, [data, priorityFilter]);

  // Memoized ECharts options for all 10 required charts + crisis contribution bar
  const chartMacroDashboard = useMemo(
    () => (data ? buildMacroDashboardTrendOption(data.dataCenterIndicators) : null),
    [data]
  );
  const chartCycleClock = useMemo(
    () => (data ? buildEconomicCycleClockOption(data.layer1Descriptive.cycleClock) : null),
    [data]
  );
  const chartInflationRate = useMemo(
    () => (data ? buildInflationInterestRateOption(data.layer1Descriptive.inflationRateChart) : null),
    [data]
  );
  const chartYieldCurve = useMemo(
    () => (data ? buildYieldCurveOption(data.layer1Descriptive.yieldCurve) : null),
    [data]
  );
  const chartStressHeatmap = useMemo(
    () =>
      data
        ? buildEconomicStressHeatmapOption(
            data.earlyWarningSystem.signals,
            data.earlyWarningSystem.heatmapQuarters
          )
        : null,
    [data]
  );
  const chartCrisisTimeline = useMemo(
    () =>
      activeCrisisAssessment ? buildCrisisProbabilityTimelineOption(activeCrisisAssessment) : null,
    [activeCrisisAssessment]
  );
  const chartCrisisContribution = useMemo(
    () => (activeCrisisAssessment ? buildCrisisContributionBarOption(activeCrisisAssessment) : null),
    [activeCrisisAssessment]
  );
  const chartPolicyTransmission = useMemo(
    () =>
      data
        ? buildPolicyTransmissionDiagramOption(data.layer2Diagnostic.policyTransmissionFlows)
        : null,
    [data]
  );
  const chartSentimentTrend = useMemo(
    () => (data ? buildSentimentTrendOption(data.narrativeDivergence.series) : null),
    [data]
  );
  const chartNarrativeDivergence = useMemo(
    () => (data ? buildNarrativeDivergenceOption(data.narrativeDivergence.series) : null),
    [data]
  );
  const chartCountryRadar = useMemo(
    () => (data ? buildCountryMacroRadarOption(data.layer1Descriptive.peerComparison) : null),
    [data]
  );

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  if (error && !data) {
    return <ErrorState message={error} onRetry={loadData} />;
  }

  if (!data) return null;

  const h = data.headlineMetrics;

  const WORKSPACE_TABS: Array<{ id: WorkspaceTab; label: string; icon: typeof Compass }> = [
    { id: "data_center_l1", label: "Data Center & Lapisan 1", icon: Compass },
    { id: "diagnostic_policy", label: "Diagnostik & Kebijakan", icon: GitBranch },
    { id: "ews_crisis", label: "Early Warning & Krisis", icon: ShieldAlert },
    { id: "predictive_narrative", label: "Prediksi & Narasi", icon: TrendingUp },
    { id: "prescriptive_report", label: "Preskriptif & Laporan 14", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Refresh Action */}
      <SectionHeader
        title={isEn ? data.meta.moduleTitleEn : data.meta.moduleTitleId}
        subtitle={`Perusahaan Aktif: ${data.meta.activeCompany.name} (${data.meta.activeCompany.industry}) · Batas Data: ${data.meta.dataCutoff} · GL Aktual Read-Only`}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport14SectionMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B3139] bg-[#1E2329] px-3 py-1.5 text-xs font-medium text-[#EAECEF] transition hover:border-[#474D57]"
            >
              <Download className="h-3.5 w-3.5 text-[#FCD535]" />
              <span>Ekspor Laporan 14-Bagian</span>
            </button>
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FCD535] px-3 py-1.5 text-xs font-semibold text-[#181A20] transition hover:bg-[#F0B90B] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Segarkan Data</span>
            </button>
          </div>
        }
      />

      {/* Executive Headline KPI Strip (4 core macro + EWS metrics) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="PDB Riil · IHK Utama"
          value={`${formatNumber(h.idnGdpYoy, 2)}% · ${formatNumber(h.idnCpiYoy, 2)}%`}
          deltaText={`BI-Rate ${formatNumber(h.idnBiRate, 2)}%`}
          deltaTone="positive"
          meta={[`Real Rate Fisher ${formatSignedNumber(h.realBiRatePct, 2)}%`]}
        />
        <KpiCard
          title="Kurs USD/IDR & Spread SBN–UST"
          value={formatRupiah(h.usdIdr)}
          deltaText={`Spread ${formatNumber(h.sovereignSpreadBps, 0)} bps`}
          deltaTone="warning"
          meta={[`Vol ${formatNumber(h.fxAnnualVolPct, 2)}%/th`, `Slope +${formatNumber(h.yieldSlopeBps, 0)} bps`]}
        />
        <KpiCard
          title="Probabilitas Krisis 12M (Model)"
          value={`${formatNumber(activeCrisisAssessment?.crisisProbability12mPct ?? h.crisisProbability12mPct, 1)}%`}
          deltaText={activeCrisisAssessment?.riskCategory ?? h.crisisRiskCategory}
          deltaTone={
            (activeCrisisAssessment?.crisisProbability12mPct ?? h.crisisProbability12mPct) >= 35
              ? "negative"
              : "warning"
          }
          meta={[
            `Resesi ${formatNumber(activeCrisisAssessment?.recessionProbability12mPct ?? h.recessionProbability12mPct, 1)}%`,
            `${activeCrisisAssessment?.multiSignalConfirmationCount ?? h.activeEwsAlertCount}/9 EWS`,
          ]}
        />
        <KpiCard
          title="Divergensi Narasi vs Aktual"
          value={`${formatSignedNumber(h.narrativeDivergenceGap, 0)} pts`}
          deltaText={Math.abs(h.narrativeDivergenceGap) >= 20 ? "Divergensi Tinggi" : "Selaras"}
          deltaTone={Math.abs(h.narrativeDivergenceGap) >= 20 ? "negative" : "neutral"}
          meta={[h.narrativeDivergenceStatus]}
        />
      </div>

      {/* Single-Row Workspace Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#2B3139] pb-2">
        {WORKSPACE_TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#FCD535] text-[#181A20]"
                  : "border border-[#2B3139] bg-[#1E2329] text-[#B7BDC6] hover:border-[#474D57] hover:text-[#EAECEF]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: MACROECONOMIC DATA CENTER & LAYER 1 DESCRIPTIVE                */}
      {/* ===================================================================== */}
      {tab === "data_center_l1" && (
        <div className="space-y-6">
          {/* Executive Macro Summary + Multidimensional Economic Regime */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4 xl:col-span-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#FCD535]">
                <Activity className="h-4 w-4" />
                <span>Ringkasan Makro Eksekutif</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#EAECEF]">
                {data.strategicInsights.executiveMacroSummary}
              </p>
              <div className="mt-4 border-t border-[#2B3139] pt-3 text-xs text-[#848E9C]">
                Penilaian Kebijakan: {data.strategicInsights.policyAssessment}
              </div>
            </div>

            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4 xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#EAECEF]">
                  <Layers className="h-4 w-4 text-[#FCD535]" />
                  <span>Klasifikasi Rezim Ekonomi Multidimensional (Non-Eksklusif)</span>
                </div>
                <span className="text-[11px] text-[#848E9C]">
                  Beberapa rezim dapat aktif bersamaan · Probabilitas model
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {data.layer1Descriptive.regimes.map((r) => (
                  <div
                    key={r.regime}
                    className={`rounded-md border p-3 ${
                      r.active
                        ? "border-[#FCD535]/50 bg-[#0B0E11]"
                        : "border-[#2B3139] bg-[#181A20]"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#EAECEF]">{r.regime}</span>
                      <span
                        className={`font-mono-tabular text-xs font-bold ${
                          r.active ? "text-[#FCD535]" : "text-[#848E9C]"
                        }`}
                      >
                        {formatNumber(r.probabilityPct, 0)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#2B3139]">
                      <div
                        className={`h-full ${
                          r.regime === "Financial Stress" || r.regime === "Contraction" || r.regime === "Stagflation"
                            ? "bg-[#F6465D]"
                            : r.regime === "High Inflation" || r.regime === "Slowdown"
                            ? "bg-[#F0B90B]"
                            : "bg-[#0ECB81]"
                        }`}
                        style={{ width: `${Math.min(100, r.probabilityPct)}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-[#848E9C]">
                      {r.triggerEvidence}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Charts #1, #2, #3, #4 */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ChartContainer
              title="1. Macroeconomic Dashboard (Aktual vs Konsensus vs 5T)"
              subtitle="Lapisan 1 Deskriptif"
              option={chartMacroDashboard}
              height={280}
            />
            <ChartContainer
              title="2. Economic Cycle Indicator (Business Cycle Clock)"
              subtitle="Output Gap vs Momentum Pertumbuhan"
              option={chartCycleClock}
              height={280}
            />
            <ChartContainer
              title="3. Inflation & Interest Rate Dynamics (IHK, Inti, BI-Rate, Real)"
              subtitle="Transmisi Moneter & Suku Bunga Riil Fisher"
              option={chartInflationRate}
              height={280}
            />
            <ChartContainer
              title="4. Yield Curve Visualization (SBN Terkini vs Kuartal Lalu vs UST)"
              subtitle="Tenor 3M–30Y"
              option={chartYieldCurve}
              height={280}
            />
          </div>

          {/* 6-Pillar Macroeconomic Data Center with Metadata & Revision History */}
          <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#EAECEF]">
                  Macroeconomic Data Center (6 Pilar · Metadata · Histori Revisi)
                </h3>
                <p className="text-xs text-[#848E9C]">
                  Memisahkan data final revised vs preliminary · Frekuensi terharmonisasi · Klik baris untuk melihat histori revisi
                </p>
              </div>
              <input
                type="text"
                value={indicatorSearch}
                onChange={(e) => setIndicatorSearch(e.target.value)}
                placeholder="Cari indikator, kode, sumber..."
                className="w-60 rounded-lg border border-[#2B3139] bg-[#0B0E11] px-3 py-1.5 text-xs text-[#EAECEF] placeholder-[#848E9C] focus:border-[#FCD535] focus:outline-none"
              />
            </div>

            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
              {PILLAR_TABS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPillarFilter(p.id)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    pillarFilter === p.id
                      ? "bg-[#FCD535] text-[#181A20]"
                      : "border border-[#2B3139] bg-[#0B0E11] text-[#B7BDC6] hover:text-[#EAECEF]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[11px] uppercase tracking-wider text-[#848E9C]">
                    <th className="py-2 pr-3">Indikator & Sumber</th>
                    <th className="py-2 px-2 text-right">Aktual</th>
                    <th className="py-2 px-2 text-right">Sebelumnya</th>
                    <th className="py-2 px-2 text-right">Rata² 5T</th>
                    <th className="py-2 px-2 text-right">Konsensus</th>
                    <th className="py-2 px-2 text-right">Kejutan</th>
                    <th className="py-2 px-2">Status & Frekuensi</th>
                    <th className="py-2 pl-2 text-right">Revisi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/70">
                  {filteredIndicators.map((ind) => {
                    const isOpen = expandedRevisionCode === ind.code;
                    return (
                      <tr
                        key={ind.code}
                        onClick={() => setExpandedRevisionCode(isOpen ? null : ind.code)}
                        className="cursor-pointer transition hover:bg-[#2B3139]/35"
                      >
                        <td className="py-2.5 pr-3 align-top">
                          <div className="font-semibold text-[#EAECEF]">{ind.nameId}</div>
                          <div className="mt-0.5 text-[11px] text-[#848E9C]">
                            {ind.code} · {ind.sourceName} · Obs {ind.observationDate}
                          </div>
                          {isOpen && (
                            <div className="mt-2 rounded border border-[#2B3139] bg-[#0B0E11] p-2.5 text-[11px] text-[#B7BDC6]">
                              <div className="font-semibold text-[#FCD535]">
                                Metodologi & Histori Revisi ({ind.revisionHistory.length})
                              </div>
                              <div className="mt-1 text-[#848E9C]">{ind.methodology}</div>
                              <div className="mt-2 space-y-1">
                                {ind.revisionHistory.map((rev, idx) => (
                                  <div
                                    key={`${ind.code}-rev-${idx}`}
                                    className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2B3139]/60 pt-1"
                                  >
                                    <span className="font-mono-tabular text-[#848E9C]">
                                      {rev.revisionDate}
                                    </span>
                                    <span className="font-mono-tabular text-[#EAECEF]">
                                      {formatNumber(rev.priorValue, 2)} → {formatNumber(rev.revisedValue, 2)} (
                                      {formatSignedNumber(rev.delta, 2)})
                                    </span>
                                    <span className="text-[#848E9C]">{rev.note}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="font-mono-tabular py-2.5 px-2 text-right font-semibold text-[#EAECEF] align-top">
                          {formatMetricByUnit(ind.currentValue, ind.unit)}
                        </td>
                        <td className="font-mono-tabular py-2.5 px-2 text-right text-[#B7BDC6] align-top">
                          {formatNumber(ind.previousValue, ind.unit.includes("IDR") ? 0 : 2)}
                        </td>
                        <td className="font-mono-tabular py-2.5 px-2 text-right text-[#848E9C] align-top">
                          {formatNumber(ind.historicalAvg5Y, ind.unit.includes("IDR") ? 0 : 2)}
                        </td>
                        <td className="font-mono-tabular py-2.5 px-2 text-right text-[#848E9C] align-top">
                          {formatNumber(ind.consensusForecast, ind.unit.includes("IDR") ? 0 : 2)}
                        </td>
                        <td
                          className={`font-mono-tabular py-2.5 px-2 text-right font-medium align-top ${
                            ind.surprise > 0
                              ? "text-[#0ECB81]"
                              : ind.surprise < 0
                              ? "text-[#F6465D]"
                              : "text-[#848E9C]"
                          }`}
                        >
                          {formatSignedNumber(ind.surprise, ind.unit.includes("IDR") ? 0 : 2)}
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <div
                            className={`text-[11px] font-medium ${
                              ind.releaseStatus === "final_revised"
                                ? "text-[#0ECB81]"
                                : "text-[#F0B90B]"
                            }`}
                          >
                            {ind.releaseStatus === "final_revised"
                              ? "Final Revised"
                              : "Preliminary"}
                          </div>
                          <div className="text-[11px] text-[#848E9C]">{ind.frequency}</div>
                        </td>
                        <td className="py-2.5 pl-2 text-right align-top">
                          <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[#FCD535]">
                            <History className="h-3 w-3" />
                            {ind.revisionHistory.length}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chart #10: Country Macro Comparison Radar + Peer Table */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <ChartContainer
                title="10. Country Macro Comparison (Radar Lintas Negara)"
                subtitle="6 Pilar Ketahanan Makro"
                option={chartCountryRadar}
                height={290}
              />
            </div>
            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4 lg:col-span-3">
              <h3 className="mb-2 text-sm font-semibold text-[#EAECEF]">
                Perbandingan Indonesia vs Regional & Global Peers
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#2B3139] text-[11px] uppercase text-[#848E9C]">
                      <th className="py-2 pr-2">Negara</th>
                      <th className="py-2 px-2 text-right">PDB YoY</th>
                      <th className="py-2 px-2 text-right">IHK YoY</th>
                      <th className="py-2 px-2 text-right">Policy Rate</th>
                      <th className="py-2 px-2 text-right">Fiskal/PDB</th>
                      <th className="py-2 px-2 text-right">CA/PDB</th>
                      <th className="py-2 pl-2 text-right">FSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2B3139]/60">
                    {data.layer1Descriptive.peerComparison.map((p, idx) => (
                      <tr key={p.country} className={idx === 0 ? "bg-[#FCD535]/10" : ""}>
                        <td className="py-2 pr-2 font-semibold text-[#EAECEF]">{p.country}</td>
                        <td className="font-mono-tabular py-2 px-2 text-right text-[#0ECB81]">
                          {formatNumber(p.gdpYoy, 2)}%
                        </td>
                        <td className="font-mono-tabular py-2 px-2 text-right text-[#EAECEF]">
                          {formatNumber(p.cpiYoy, 2)}%
                        </td>
                        <td className="font-mono-tabular py-2 px-2 text-right text-[#FCD535]">
                          {formatNumber(p.policyRate, 2)}%
                        </td>
                        <td className="font-mono-tabular py-2 px-2 text-right text-[#B7BDC6]">
                          {formatSignedNumber(p.fiscalBalancePct, 1)}%
                        </td>
                        <td className="font-mono-tabular py-2 px-2 text-right text-[#B7BDC6]">
                          {formatSignedNumber(p.currentAccountPct, 2)}%
                        </td>
                        <td className="font-mono-tabular py-2 pl-2 text-right text-[#EAECEF]">
                          {p.fsiScore}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: LAYER 2 DIAGNOSTIC & POLICY INTELLIGENCE                       */}
      {/* ===================================================================== */}
      {tab === "diagnostic_policy" && (
        <div className="space-y-6">
          {/* Chart #7: Policy Impact Transmission Diagram */}
          <ChartContainer
            title="7. Policy Impact Transmission Diagram (Kebijakan → Kanal Makro → Dampak Korporasi)"
            subtitle="Bobot transmisi memisahkan stimulus domestik vs tekanan eksternal"
            option={chartPolicyTransmission}
            height={320}
          />

          {/* Internal vs External Factor Decomposition */}
          <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
            <h3 className="text-sm font-semibold text-[#EAECEF]">
              Lapisan 2 Diagnostik — Dekomposisi Faktor Internal vs Eksternal
            </h3>
            <p className="mt-0.5 text-xs text-[#848E9C]">
              Memisahkan penggerak domestik dan guncangan eksternal pada 5 kanal transmisi utama
            </p>
            <div className="mt-3 space-y-3">
              {data.layer2Diagnostic.channels.map((ch) => (
                <div
                  key={ch.channel}
                  className="rounded-md border border-[#2B3139] bg-[#0B0E11] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#EAECEF]">{ch.channel}</span>
                    <span className="font-mono-tabular text-xs text-[#B7BDC6]">
                      Internal <b className="text-[#0ECB81]">{ch.internalPct}%</b> · Eksternal{" "}
                      <b className="text-[#F6465D]">{ch.externalPct}%</b>
                    </span>
                  </div>
                  <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-[#2B3139]">
                    <div className="bg-[#0ECB81]" style={{ width: `${ch.internalPct}%` }} />
                    <div className="bg-[#F6465D]" style={{ width: `${ch.externalPct}%` }} />
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 text-xs md:grid-cols-3">
                    <div>
                      <span className="text-[#848E9C]">Penggerak Dominan: </span>
                      <span className="text-[#EAECEF]">{ch.dominantDriver}</span>
                    </div>
                    <div>
                      <span className="text-[#848E9C]">Elastisitas / Regresi: </span>
                      <span className="font-mono-tabular text-[#FCD535]">{ch.regressionBeta}</span>
                    </div>
                    <div>
                      <span className="text-[#848E9C]">Bukti Terkini: </span>
                      <span className="text-[#B7BDC6]">{ch.evidence}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Stage Policy Impact Attribution */}
          <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
            <h3 className="text-sm font-semibold text-[#EAECEF]">
              Policy Intelligence — Atribusi Dampak Kebijakan 4-Tahap
            </h3>
            <p className="mt-0.5 text-xs text-[#848E9C]">
              Memisahkan pengumuman, implementasi, ekspektasi, realisasi, serta pengujian faktor pengganggu (confounders)
            </p>
            <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {data.policyIntelligence.map((pol) => (
                <div
                  key={pol.id}
                  className="rounded-md border border-[#2B3139] bg-[#0B0E11] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-medium text-[#FCD535]">
                        {pol.authority} · Diumumkan {pol.announcementDate} · Implementasi{" "}
                        {pol.implementationDate}
                      </div>
                      <h4 className="mt-0.5 text-sm font-semibold text-[#EAECEF]">{pol.titleId}</h4>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-semibold ${
                        pol.effectivenessRating === "Effective"
                          ? "text-[#0ECB81]"
                          : "text-[#F0B90B]"
                      }`}
                    >
                      {pol.effectivenessRating}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 border-t border-[#2B3139] pt-2.5 text-xs sm:grid-cols-2">
                    <div>
                      <div className="text-[11px] font-semibold text-[#848E9C]">
                        1. Policy Announcement
                      </div>
                      <p className="mt-0.5 text-[#EAECEF]">{pol.announcementSummary}</p>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-[#848E9C]">
                        2. Policy Implementation
                      </div>
                      <p className="mt-0.5 text-[#EAECEF]">{pol.implementationStatus}</p>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-[#848E9C]">
                        3. Expected Impact
                      </div>
                      <p className="mt-0.5 text-[#B7BDC6]">{pol.expectedImpact}</p>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-[#848E9C]">
                        4. Observed Impact
                      </div>
                      <p className="mt-0.5 text-[#EAECEF]">{pol.observedImpact}</p>
                    </div>
                  </div>

                  <div className="border-t border-[#2B3139] pt-2 text-[11px] text-[#848E9C]">
                    <span className="font-mono-tabular text-[#0ECB81]">
                      Kontribusi Kebijakan {pol.policyContributionPct}%
                    </span>{" "}
                    ·{" "}
                    <span className="font-mono-tabular text-[#F0B90B]">
                      Confounders Eksternal {pol.externalConfoundersPct}%
                    </span>{" "}
                    · Variabel diuji: {pol.confoundingFactorsTested.join(" · ")}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Time-Series Decomposition Table (CPI) */}
          {data.layer2Diagnostic.cpiDecomposition.length > 0 && (
            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
              <h3 className="mb-2 text-sm font-semibold text-[#EAECEF]">
                Dekomposisi Deret Waktu IHK (Observed = Trend + Seasonal + Cyclical + Irregular)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#2B3139] text-[11px] uppercase text-[#848E9C]">
                      <th className="py-2 pr-2">Periode</th>
                      <th className="py-2 px-2 text-right">Observed (%)</th>
                      <th className="py-2 px-2 text-right">Trend</th>
                      <th className="py-2 px-2 text-right">Seasonal</th>
                      <th className="py-2 px-2 text-right">Cyclical</th>
                      <th className="py-2 pl-2 text-right">Irregular</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2B3139]/60 font-mono-tabular">
                    {data.layer2Diagnostic.cpiDecomposition.slice(-8).map((row) => (
                      <tr key={row.date}>
                        <td className="py-1.5 pr-2 text-[#B7BDC6]">{row.date}</td>
                        <td className="py-1.5 px-2 text-right text-[#EAECEF]">
                          {formatNumber(row.observed, 2)}
                        </td>
                        <td className="py-1.5 px-2 text-right text-[#FCD535]">
                          {formatNumber(row.trend, 2)}
                        </td>
                        <td className="py-1.5 px-2 text-right text-[#3861FB]">
                          {formatSignedNumber(row.seasonal, 3)}
                        </td>
                        <td className="py-1.5 px-2 text-right text-[#0ECB81]">
                          {formatSignedNumber(row.cyclical, 3)}
                        </td>
                        <td className="py-1.5 pl-2 text-right text-[#848E9C]">
                          {formatSignedNumber(row.irregular, 3)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: EARLY WARNING SYSTEM & CRISIS PROBABILITY ENGINE               */}
      {/* ===================================================================== */}
      {tab === "ews_crisis" && activeCrisisAssessment && stressInput && (
        <div className="space-y-6">
          {/* Multi-Signal Governance Rule Notice */}
          <div className="rounded-lg border border-[#F0B90B]/40 bg-[#1E2329] p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F0B90B]" />
              <div className="text-xs leading-relaxed text-[#EAECEF]">
                <div className="font-semibold text-[#FCD535]">
                  Aturan Konfirmasi Multi-Sinyal EWS · {activeCrisisAssessment.basisLabel}
                </div>
                <p className="mt-1 text-[#B7BDC6]">
                  {data.earlyWarningSystem.multiSignalRule}{" "}
                  <span className="text-[#EAECEF]">
                    ({activeCrisisAssessment.multiSignalRuleNote})
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* 9 EWS Risk Signals Monitor */}
          <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#EAECEF]">
                Monitor 9 Sinyal Peringatan Dini Ekonomi (Early Warning System)
              </h3>
              <span className="font-mono-tabular text-xs text-[#848E9C]">
                Status Warning/Critical: {h.activeEwsAlertCount}/9 indikator
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {data.earlyWarningSystem.signals.map((sig) => (
                <div
                  key={sig.id}
                  className="rounded-md border border-[#2B3139] bg-[#0B0E11] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-semibold text-[#EAECEF]">{sig.nameId}</div>
                    <span className={`shrink-0 text-xs font-bold ${getStatusColorClass(sig.status)}`}>
                      {sig.status}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-mono-tabular text-base font-bold text-[#EAECEF]">
                      {formatNumber(sig.currentReading, 2)}{" "}
                      <span className="text-[11px] font-normal text-[#848E9C]">{sig.unit}</span>
                    </span>
                    <span className="font-mono-tabular text-xs text-[#FCD535]">
                      Skor {sig.stressScore}/100
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#2B3139]">
                    <div
                      className={
                        sig.stressScore >= 70
                          ? "h-full bg-[#F6465D]"
                          : sig.stressScore >= 50
                          ? "h-full bg-[#F0B90B]"
                          : "h-full bg-[#0ECB81]"
                      }
                      style={{ width: `${sig.stressScore}%` }}
                    />
                  </div>
                  <div className="mt-2 text-[11px] text-[#848E9C]">
                    Ambang Waspada: {formatNumber(sig.thresholdWarning, 1)} · Kritis:{" "}
                    {formatNumber(sig.thresholdCritical, 1)}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#B7BDC6]">{sig.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Chart #5: Economic Stress Heatmap */}
          <ChartContainer
            title="5. Economic Stress Heatmap (9 Sinyal EWS × 8 Kuartal)"
            subtitle="Skala 0 (Stabil) – 100 (Kritis)"
            option={chartStressHeatmap}
            height={330}
          />

          {/* Interactive Crisis Probability Engine Simulator + Chart #6 & #6b */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Simulator Controls */}
            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4 xl:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-[#FCD535]" />
                  <h3 className="text-sm font-semibold text-[#EAECEF]">
                    Simulasi Stress Crisis Probability Engine
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleResetCrisisStress}
                  className="text-xs font-medium text-[#848E9C] hover:text-[#EAECEF]"
                >
                  Reset Baseline
                </button>
              </div>
              <p className="mt-1 text-[11px] text-[#848E9C]">
                Uji sensitivitas probabilitas krisis 12 bulan tanpa mengubah data aktual GL maupun basis data indikator.
              </p>

              <div className="mt-3 space-y-2.5 text-xs">
                {[
                  { key: "yieldCurveSlopeBps", label: "Slope Kurva Yield 10Y−2Y (bps)", min: -100, max: 180, step: 5 },
                  { key: "creditSpreadBps", label: "Credit Spread SBN–UST (bps)", min: 100, max: 550, step: 10 },
                  { key: "fxVolatilityPct", label: "Volatilitas USD/IDR (%/tahun)", min: 3, max: 25, step: 0.5 },
                  { key: "fxReserveMonthsImport", label: "Cadangan Devisa (Bln Impor)", min: 2, max: 10, step: 0.2 },
                  { key: "manufacturingPmi", label: "PMI Manufaktur", min: 40, max: 60, step: 0.5 },
                  { key: "capitalFlowUsdBn", label: "Arus Modal Portofolio (USD M/Q)", min: -12, max: 8, step: 0.5 },
                  { key: "cpiYoyPct", label: "Inflasi IHK YoY (%)", min: 0.5, max: 12, step: 0.2 },
                  { key: "debtToGdpPct", label: "Utang Publik / PDB (%)", min: 25, max: 95, step: 1 },
                  { key: "nplRatioPct", label: "Rasio NPL Perbankan (%)", min: 1, max: 8, step: 0.1 },
                ].map((ctrl) => {
                  const k = ctrl.key as keyof CrisisStressInput;
                  const val = stressInput[k];
                  return (
                    <div key={ctrl.key}>
                      <div className="flex items-center justify-between">
                        <span className="text-[#B7BDC6]">{ctrl.label}</span>
                        <span className="font-mono-tabular font-semibold text-[#FCD535]">
                          {formatNumber(val, ctrl.step < 1 ? 1 : 0)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={ctrl.min}
                        max={ctrl.max}
                        step={ctrl.step}
                        value={val}
                        onChange={(e) =>
                          setStressInput((prev) =>
                            prev ? { ...prev, [k]: Number(e.target.value) } : prev
                          )
                        }
                        className="mt-1 w-full accent-[#FCD535]"
                      />
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleEvaluateCrisis}
                disabled={evaluatingCrisis}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#FCD535] px-4 py-2 text-xs font-semibold text-[#181A20] transition hover:bg-[#F0B90B] disabled:opacity-60"
              >
                <Gauge className="h-4 w-4" />
                <span>
                  {evaluatingCrisis
                    ? "Menghitung Kalibrasi..."
                    : "Evaluasi Probabilitas Krisis Terkalibrasi"}
                </span>
              </button>
            </div>

            {/* Crisis Timeline Fan Chart + Variable Contributions */}
            <div className="space-y-4 xl:col-span-7">
              <ChartContainer
                title="6. Crisis Probability Timeline (Historis OOS + Fan Chart P10/P50/P90)"
                subtitle="Kalibrasi Out-of-Sample & Proyeksi 4 Kuartal"
                rightSlot={
                  <span
                    className={`font-mono-tabular text-xs font-bold ${getStatusColorClass(
                      activeCrisisAssessment.riskCategory
                    )}`}
                  >
                    12M: {formatNumber(activeCrisisAssessment.crisisProbability12mPct, 1)}% (±
                    {formatNumber(activeCrisisAssessment.uncertaintyPlusMinusPct, 1)}%) ·{" "}
                    {activeCrisisAssessment.riskCategory}
                  </span>
                }
                option={chartCrisisTimeline}
                height={270}
              />

              <ChartContainer
                title="Kontribusi Variabel Utama terhadap Probabilitas Krisis (pp)"
                subtitle="Pendorong risiko positif vs penyangga makro"
                option={chartCrisisContribution}
                height={240}
              />
            </div>
          </div>

          {/* Model Calibration & False Positive / False Negative Historical Evaluation */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
              <h3 className="text-sm font-semibold text-[#EAECEF]">
                Kalibrasi Model Out-of-Sample (Platt-Calibrated Ensemble)
              </h3>
              <div className="mt-1.5 flex flex-wrap gap-4 font-mono-tabular text-xs text-[#B7BDC6]">
                <span>
                  Brier Score OOS:{" "}
                  <b className="text-[#0ECB81]">
                    {formatNumber(activeCrisisAssessment.modelCalibration.brierScoreOos, 3)}
                  </b>
                </span>
                <span>
                  AUC-ROC OOS:{" "}
                  <b className="text-[#FCD535]">
                    {formatNumber(activeCrisisAssessment.modelCalibration.aucRocOos, 3)}
                  </b>
                </span>
              </div>
              <table className="mt-3 w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[11px] uppercase text-[#848E9C]">
                    <th className="py-1.5">Bucket Prediksi</th>
                    <th className="py-1.5 text-right">Rata² Prediksi</th>
                    <th className="py-1.5 text-right">Frekuensi Aktual</th>
                    <th className="py-1.5 text-right">Kuartal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/60 font-mono-tabular">
                  {activeCrisisAssessment.modelCalibration.calibrationBins.map((b) => (
                    <tr key={b.predictedBucket}>
                      <td className="py-1.5 text-[#EAECEF]">{b.predictedBucket}</td>
                      <td className="py-1.5 text-right text-[#FCD535]">
                        {formatNumber(b.predictedAvgPct, 1)}%
                      </td>
                      <td className="py-1.5 text-right text-[#0ECB81]">
                        {formatNumber(b.observedCrisisFreqPct, 1)}%
                      </td>
                      <td className="py-1.5 text-right text-[#848E9C]">{b.sampleQuarters}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
              <h3 className="text-sm font-semibold text-[#EAECEF]">
                Histori False Positive & False Negative ({activeCrisisAssessment.falsePositiveNegativeHistory.evaluationWindow})
              </h3>
              <div className="mt-1.5 flex flex-wrap gap-3 font-mono-tabular text-xs text-[#B7BDC6]">
                <span>TP: <b className="text-[#0ECB81]">{activeCrisisAssessment.falsePositiveNegativeHistory.truePositives}</b></span>
                <span>FP: <b className="text-[#F0B90B]">{activeCrisisAssessment.falsePositiveNegativeHistory.falsePositives}</b></span>
                <span>TN: <b className="text-[#EAECEF]">{activeCrisisAssessment.falsePositiveNegativeHistory.trueNegatives}</b></span>
                <span>FN: <b className="text-[#F6465D]">{activeCrisisAssessment.falsePositiveNegativeHistory.falseNegatives}</b></span>
                <span>Precision: <b className="text-[#FCD535]">{formatNumber(activeCrisisAssessment.falsePositiveNegativeHistory.precisionPct, 1)}%</b></span>
                <span>Recall: <b className="text-[#0ECB81]">{formatNumber(activeCrisisAssessment.falsePositiveNegativeHistory.recallPct, 1)}%</b></span>
              </div>
              <table className="mt-3 w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[11px] uppercase text-[#848E9C]">
                    <th className="py-1.5">Episode Historis</th>
                    <th className="py-1.5 text-right">Prob. Model</th>
                    <th className="py-1.5 text-right">Hasil</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/60">
                  {activeCrisisAssessment.falsePositiveNegativeHistory.historicalEpisodes.map((ep) => (
                    <tr key={ep.episode}>
                      <td className="py-1.5 text-[#EAECEF]">{ep.episode}</td>
                      <td className="font-mono-tabular py-1.5 text-right text-[#FCD535]">
                        {formatNumber(ep.predictedProbPct, 1)}%
                      </td>
                      <td className="py-1.5 text-right">
                        <span
                          className={`font-mono-tabular font-semibold ${
                            ep.classification === "TP" || ep.classification === "TN"
                              ? "text-[#0ECB81]"
                              : ep.classification === "FP"
                              ? "text-[#F0B90B]"
                              : "text-[#F6465D]"
                          }`}
                        >
                          {ep.classification}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: LAYER 3 PREDICTIVE & NARRATIVE DIVERGENCE                      */}
      {/* ===================================================================== */}
      {tab === "predictive_narrative" && (
        <div className="space-y-6">
          {/* Model Selector + Forecast Version Snapshot Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#EAECEF]">Model Peramalan:</span>
              {data.layer3Predictive.availableModels.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModelFamily(m)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    modelFamily === m
                      ? "bg-[#FCD535] text-[#181A20]"
                      : "border border-[#2B3139] bg-[#0B0E11] text-[#B7BDC6] hover:text-[#EAECEF]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={snapshotNote}
                onChange={(e) => setSnapshotNote(e.target.value)}
                placeholder="Catatan versi arsip (opsional)..."
                className="w-56 rounded-lg border border-[#2B3139] bg-[#0B0E11] px-3 py-1.5 text-xs text-[#EAECEF] placeholder-[#848E9C] focus:border-[#FCD535] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveForecastSnapshot}
                disabled={savingSnapshot}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FCD535] px-3 py-1.5 text-xs font-semibold text-[#181A20] hover:bg-[#F0B90B] disabled:opacity-60"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>{savingSnapshot ? "Menyimpan..." : "Simpan Versi Proyeksi"}</span>
              </button>
            </div>
            {snapshotMsg && (
              <div className="w-full text-xs text-[#0ECB81]">{snapshotMsg}</div>
            )}
          </div>

          {/* 7 Mandatory Predictive Forecast Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.layer3Predictive.forecasts.map((fc) => (
              <div
                key={fc.id}
                className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium text-[#848E9C]">
                      {fc.code} · Horizon {fc.forecastHorizon}
                    </div>
                    <h4 className="text-sm font-semibold text-[#EAECEF]">{fc.targetNameId}</h4>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[#F0B90B]">
                    Cutoff {fc.dataCutoff}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-md border border-[#2B3139] bg-[#0B0E11] p-2.5">
                  <div>
                    <div className="text-[10px] uppercase text-[#848E9C]">Aktual Terkini</div>
                    <div className="font-mono-tabular text-sm font-semibold text-[#B7BDC6]">
                      {formatMetricByUnit(fc.currentActual, fc.unit)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-[#848E9C]">Point Forecast</div>
                    <div className="font-mono-tabular text-sm font-bold text-[#FCD535]">
                      {formatMetricByUnit(fc.pointForecast, fc.unit)}
                    </div>
                  </div>
                </div>

                <div className="space-y-1 font-mono-tabular text-[11px] text-[#B7BDC6]">
                  <div>
                    Interval 80%: {formatNumber(fc.lower80, 2)} – {formatNumber(fc.upper80, 2)}{" "}
                    {fc.unit}
                  </div>
                  <div>
                    Interval 95%: {formatNumber(fc.lower95, 2)} – {formatNumber(fc.upper95, 2)}{" "}
                    {fc.unit}
                  </div>
                  <div className="text-[#848E9C]">
                    OOS RMSE {formatNumber(fc.modelPerformance.rmse, 3)} · MAE{" "}
                    {formatNumber(fc.modelPerformance.mae, 3)} · MAPE{" "}
                    {formatNumber(fc.modelPerformance.mapePct, 1)}% · DirAcc{" "}
                    {formatNumber(fc.modelPerformance.directionalAccuracyPct, 1)}%
                  </div>
                </div>

                <div className="border-t border-[#2B3139] pt-2 text-[11px] text-[#848E9C]">
                  <div className="text-[#EAECEF]">{fc.modelUsed}</div>
                  <div className="mt-0.5">{fc.modelUncertainty}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts #8 & #9: Sentiment Trend + Narrative Divergence Detector */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ChartContainer
                title="8. Economic Sentiment Trend (Komposit 12 Bulan)"
                subtitle="Skala 0 (Pesimis Ekstrem) – 100 (Optimis)"
                option={chartSentimentTrend}
                height={310}
              />
            </div>

            <div className="space-y-3 lg:col-span-7">
              <ChartContainer
                title="9. Narrative Divergence Chart (Narasi Pasar vs Data Aktual vs Model)"
                subtitle={data.narrativeDivergence.latestStatus}
                rightSlot={
                  <span className="font-mono-tabular text-xs font-semibold text-[#F6465D]">
                    Gap: {formatSignedNumber(data.narrativeDivergence.latestGap, 0)} pts
                  </span>
                }
                option={chartNarrativeDivergence}
                height={270}
              />
              <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-3 text-xs text-[#EAECEF]">
                <span className="font-semibold text-[#FCD535]">Diagnosis Divergensi: </span>
                {data.narrativeDivergence.diagnosisSummary}
              </div>
            </div>
          </div>

          {/* Versioned Forecast History Archive (Governance §9) */}
          <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
            <h3 className="mb-2 text-sm font-semibold text-[#EAECEF]">
              Arsip Riwayat Versi Proyeksi (Audit Akurasi Out-of-Sample)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[11px] uppercase text-[#848E9C]">
                    <th className="py-2 pr-2">Versi</th>
                    <th className="py-2 px-2">Model</th>
                    <th className="py-2 px-2">Data Cutoff</th>
                    <th className="py-2 px-2">Catatan</th>
                    <th className="py-2 pl-2 text-right">Ringkasan Proyeksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]/60">
                  {data.forecastVersionHistory.map((snap) => (
                    <tr key={snap.versionId}>
                      <td className="font-mono-tabular py-2 pr-2 font-semibold text-[#FCD535]">
                        {snap.versionId}
                      </td>
                      <td className="py-2 px-2 text-[#EAECEF]">{snap.modelFamily}</td>
                      <td className="font-mono-tabular py-2 px-2 text-[#848E9C]">
                        {snap.dataCutoff}
                      </td>
                      <td className="py-2 px-2 text-[#B7BDC6]">{snap.note}</td>
                      <td className="font-mono-tabular py-2 pl-2 text-right text-[#EAECEF]">
                        {snap.forecasts
                          .slice(0, 3)
                          .map((f) => `${f.code.replace("IDN_", "")}: ${formatNumber(f.pointForecast, 2)}`)
                          .join(" · ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: LAYER 4 PRESCRIPTIVE & 14-SECTION REPORT                       */}
      {/* ===================================================================== */}
      {tab === "prescriptive_report" && (
        <div className="space-y-6">
          {/* Layer 4 Prescriptive Actions (8 Domains, GL Read-Only Rp Grounded) */}
          <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#EAECEF]">
                  Lapisan 4 Preskriptif — 8 Domain Rekomendasi Korporasi (Berbasis Neraca GL Read-Only)
                </h3>
                <p className="text-xs text-[#848E9C]">
                  Estimasi dampak finansial terukur dalam Rupiah untuk {data.meta.activeCompany.name}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {(["ALL", "Urgent", "High", "Medium"] as const).map((prio) => (
                  <button
                    key={prio}
                    type="button"
                    onClick={() => setPriorityFilter(prio)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                      priorityFilter === prio
                        ? "bg-[#FCD535] text-[#181A20]"
                        : "border border-[#2B3139] bg-[#0B0E11] text-[#B7BDC6]"
                    }`}
                  >
                    {prio === "ALL" ? "Semua" : prio}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
              {filteredActions.map((act) => (
                <div
                  key={act.id}
                  className="rounded-md border border-[#2B3139] bg-[#0B0E11] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-medium text-[#848E9C]">
                        {act.domainLabelId} · {act.ownerRole} · Horizon {act.horizon}
                      </div>
                      <h4 className="mt-0.5 text-sm font-semibold text-[#EAECEF]">{act.titleId}</h4>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-bold ${
                        act.priority === "Urgent"
                          ? "text-[#F6465D]"
                          : act.priority === "High"
                          ? "text-[#F0B90B]"
                          : "text-[#0ECB81]"
                      }`}
                    >
                      {act.priority}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-[#EAECEF]">{act.actionPlan}</p>

                  <div className="grid grid-cols-1 gap-1.5 border-t border-[#2B3139] pt-2 text-[11px] text-[#848E9C]">
                    <div>
                      <span className="text-[#B7BDC6]">Pemicu Makro: </span>
                      {act.macroTrigger}
                    </div>
                    <div>
                      <span className="text-[#B7BDC6]">Trade-off & Risiko: </span>
                      {act.tradeOffAndRisk}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2B3139] pt-2">
                    <span className="text-[11px] text-[#848E9C]">Estimasi Nilai Proteksi / Dampak:</span>
                    <span className="font-mono-tabular text-xs font-bold text-[#0ECB81]">
                      {formatRupiah(act.estimatedFinancialImpactIdr)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strategic Implications (7 Pillars) + Risk Outlook */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
              <h3 className="text-sm font-semibold text-[#EAECEF]">Prospek Risiko Bertahap</h3>
              <div className="mt-3 space-y-3 text-xs">
                <div className="rounded border border-[#2B3139] bg-[#0B0E11] p-3">
                  <div className="font-semibold text-[#F6465D]">Jangka Pendek (0–3 Bulan)</div>
                  <p className="mt-1 text-[#B7BDC6]">{data.strategicInsights.riskOutlook.shortTerm0To3M}</p>
                </div>
                <div className="rounded border border-[#2B3139] bg-[#0B0E11] p-3">
                  <div className="font-semibold text-[#F0B90B]">Jangka Menengah (3–12 Bulan)</div>
                  <p className="mt-1 text-[#B7BDC6]">{data.strategicInsights.riskOutlook.mediumTerm3To12M}</p>
                </div>
                <div className="rounded border border-[#2B3139] bg-[#0B0E11] p-3">
                  <div className="font-semibold text-[#3861FB]">Jangka Panjang (1–3 Tahun)</div>
                  <p className="mt-1 text-[#B7BDC6]">{data.strategicInsights.riskOutlook.longTerm1To3Y}</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4 lg:col-span-2">
              <h3 className="text-sm font-semibold text-[#EAECEF]">
                Implikasi Strategis Makro (7 Dimensi Keputusan)
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {data.strategicInsights.strategicImplications.map((imp) => (
                  <div
                    key={imp.pillar}
                    className="rounded border border-[#2B3139] bg-[#0B0E11] p-3 text-xs"
                  >
                    <div className="font-semibold text-[#FCD535]">{imp.pillar}</div>
                    <p className="mt-1 text-[#B7BDC6]">{imp.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Standardized 14-Section Institutional Output */}
          <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#EAECEF]">
                  Standardized 14-Section Institutional Macro Report
                </h3>
                <p className="text-xs text-[#848E9C]">
                  Struktur laporan standar Modul 02 lengkap dengan tata kelola sumber data, metodologi, keterbatasan model, dan tingkat kepercayaan
                </p>
              </div>
              <button
                type="button"
                onClick={handleExport14SectionMarkdown}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FCD535] px-3 py-1.5 text-xs font-semibold text-[#181A20] hover:bg-[#F0B90B]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Unduh Markdown (.md)</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {data.report14Sections.sections.map((sec) => (
                <div
                  key={sec.num}
                  className="rounded-md border border-[#2B3139] bg-[#0B0E11] p-3 text-xs"
                >
                  <div className="font-semibold text-[#FCD535]">
                    {String(sec.num).padStart(2, "0")}. {sec.title}
                  </div>
                  <p className="mt-1 leading-relaxed text-[#B7BDC6]">{sec.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Data Sources & Optional Server-Side Gemini AI Brief */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
              <h3 className="mb-2 text-sm font-semibold text-[#EAECEF]">
                Sumber Data Resmi & Tata Kelola Revisi
              </h3>
              <div className="space-y-2 text-xs">
                {data.dataSources.map((src) => (
                  <div
                    key={src.name}
                    className="rounded border border-[#2B3139] bg-[#0B0E11] p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#EAECEF]">{src.name}</span>
                      <span className="text-[11px] text-[#0ECB81]">{src.quality}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#848E9C]">
                      {src.coverage} · {src.frequency}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#2B3139] bg-[#1E2329] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#EAECEF]">
                <Bot className="h-4 w-4 text-[#FCD535]" />
                <span>Sintesis Memo Makro AI (Berbasis Data Modul 02 Terverifikasi)</span>
              </div>
              <p className="mt-1 text-xs text-[#848E9C]">
                Menghasilkan ringkasan komite risiko berbasis angka aktual & kalibrasi model Modul 02 secara ketat.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <textarea
                  rows={2}
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="w-full rounded-lg border border-[#2B3139] bg-[#0B0E11] p-2.5 text-xs text-[#EAECEF] focus:border-[#FCD535] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSynthesizeAi}
                  disabled={aiLoading}
                  className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#FCD535] px-3.5 py-1.5 text-xs font-semibold text-[#181A20] hover:bg-[#F0B90B] disabled:opacity-60"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>{aiLoading ? "Menyusun Sintesis..." : "Hasilkan Memo Makro AI"}</span>
                </button>
              </div>
              {aiError && (
                <div className="mt-3 rounded border border-[#F6465D]/40 bg-[#F6465D]/10 p-2.5 text-xs text-[#F6465D]">
                  {aiError}
                </div>
              )}
              {aiBrief && (
                <div className="mt-3 space-y-2 rounded border border-[#2B3139] bg-[#0B0E11] p-3 text-xs">
                  <div className="font-semibold text-[#FCD535]">{aiBrief.briefTitle}</div>
                  <p className="text-[#EAECEF]">{aiBrief.macroDiagnosis}</p>
                  {aiBrief.policyTransmissionAssessment && (
                    <p className="text-[#B7BDC6]">{aiBrief.policyTransmissionAssessment}</p>
                  )}
                  {aiBrief.recommendedActions && aiBrief.recommendedActions.length > 0 && (
                    <ul className="list-disc pl-4 text-[#0ECB81]">
                      {aiBrief.recommendedActions.map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                  )}
                  <div className="border-t border-[#2B3139] pt-1.5 text-[10px] text-[#848E9C]">
                    {aiBrief.basisLabel} · {aiBrief.uncertaintyAndLimits}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
