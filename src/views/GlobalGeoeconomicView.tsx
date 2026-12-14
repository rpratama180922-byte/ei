import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CloudRain,
  Compass,
  Download,
  FileText,
  Globe,
  Layers,
  Network,
  RefreshCw,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { ChartContainer } from "../components/ChartContainer";
import {
  buildClimateEconomicRiskMapOption,
  buildCommoditySankeyOption,
  buildCountryDependencyHeatmapOption,
  buildDigitalTwinFanChartOption,
  buildExposureTreemapOption,
  buildGciTrajectoryOption,
  buildGeopoliticalRiskMapOption,
  buildSupplyChainMatrixOption,
  buildTradeNetworkGraphOption,
} from "../components/GlobalGeoeconomicCharts";
import { ErrorState, KpiCard, LoadingSkeleton, SectionHeader } from "../components/UiPrimitives";
import type {
  buildGlobalIntelligencePayload,
  DigitalTwinInput,
  DigitalTwinSimulationResult,
} from "../engines/globalGeoeconomicEngine";
import { apiFetch } from "../lib/apiClient";
import { formatNumber, formatRupiah, formatSignedNumber, formatSignedPct } from "../lib/formatters";
import { useAppStore } from "../store/useAppStore";

type GlobalIntelPayload = ReturnType<typeof buildGlobalIntelligencePayload>;

type WorkspaceTab =
  | "layer1_overview"
  | "layer2_diagnostic"
  | "layer3_digital_twin"
  | "climate_risk"
  | "layer4_prescriptive"
  | "dossier_governance";

const INITIAL_TWIN_INPUT: DigitalTwinInput = {
  supplierHaltCountry: "CHN",
  supplierHaltSeverityPct: 35,
  disruptedChokepoint: "RED_SEA",
  chokepointDisruptionDays: 21,
  commodityPriceSpikePct: 18,
  importTariffShiftPp: 10,
  commodityProductionDropPct: 12,
  naturalDisasterSeverity: 45,
};

function formatFactLabel(classification: string): string {
  switch (classification) {
    case "verified_fact":
      return "Fakta Terverifikasi (Resmi)";
    case "institutional_estimate":
      return "Estimasi Institusional";
    case "media_report":
      return "Laporan Media (Non-Statistik)";
    case "assumption":
      return "Asumsi Model";
    default:
      return "Hipotesis";
  }
}

export function GlobalGeoeconomicView() {
  const { activeCompanyId, language } = useAppStore();
  const isEn = language === "en";

  const [tab, setTab] = useState<WorkspaceTab>("layer1_overview");
  const [data, setData] = useState<GlobalIntelPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interactive controls
  const [countrySearch, setCountrySearch] = useState("");
  const [networkLayout, setNetworkLayout] = useState<"circular" | "force">("circular");
  const [vulnChartMode, setVulnChartMode] = useState<"matrix" | "treemap">("matrix");
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | "Urgent" | "High" | "Medium">("ALL");

  // Supply Chain Digital Twin state
  const [twinInput, setTwinInput] = useState<DigitalTwinInput>(INITIAL_TWIN_INPUT);
  const [twinResult, setTwinResult] = useState<DigitalTwinSimulationResult | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);

  // Optional Gemini AI focused research synthesis state
  const [aiTopic, setAiTopic] = useState(
    "Dampak eskalasi tarif resiprokal AS–Tiongkok dan gangguan Selat Malaka/Laut Merah terhadap rantai pasok manufaktur Indonesia"
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiBrief, setAiBrief] = useState<{
    researchTitle?: string;
    executiveBrief?: string;
    transmissionChain?: string[];
    hiddenRisks?: string[];
    strategicOpportunities?: string[];
    priorityActions?: string[];
    confidenceNote?: string;
    modelUsed?: string;
    generatedAt?: string;
  } | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = activeCompanyId ? `?companyId=${encodeURIComponent(activeCompanyId)}` : "";
      const payload = await apiFetch<GlobalIntelPayload>(
        `/api/v1/global-intelligence/overview${qs}`
      );
      setData(payload);
      setTwinResult(payload.layer3Predictive.defaultDigitalTwin);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat data Modul 01 Global Intelligence & Geoeconomic Risk."
      );
    } finally {
      setLoading(false);
    }
  }, [activeCompanyId]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const runDigitalTwin = async (customInput?: DigitalTwinInput) => {
    const payloadInput = customInput ?? twinInput;
    setSimulating(true);
    setSimError(null);
    try {
      const res = await apiFetch<{ simulation: DigitalTwinSimulationResult }>(
        "/api/v1/global-intelligence/digital-twin/simulate",
        {
          method: "POST",
          body: JSON.stringify({
            companyId: activeCompanyId ?? undefined,
            ...payloadInput,
          }),
        }
      );
      setTwinResult(res.simulation);
    } catch (err) {
      setSimError(
        err instanceof Error ? err.message : "Simulasi Supply Chain Digital Twin gagal."
      );
    } finally {
      setSimulating(false);
    }
  };

  const applyPresetAndSimulate = (preset: DigitalTwinInput) => {
    setTwinInput(preset);
    void runDigitalTwin(preset);
  };

  const runAiSynthesis = async () => {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await apiFetch<typeof aiBrief>(
        "/api/v1/global-intelligence/research/synthesize",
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
      setAiError(
        err instanceof Error ? err.message : "Sintesis riset AI gagal dijalankan."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleExportDossierMarkdown = () => {
    if (!data) return;
    const d = data.researchDossier;
    const lines = [
      `# ${d.researchTitle}`,
      `Research Timestamp: ${d.researchTimestamp}`,
      "",
      "## 2. Executive Summary",
      d.executiveSummary,
      "",
      "## 3. Descriptive Analysis (Layer 1)",
      d.descriptiveAnalysis.summary,
      "",
      "## 4. Diagnostic Analysis (Layer 2)",
      d.diagnosticAnalysis.summary,
      `Formula GCI: ${d.diagnosticAnalysis.gciMethodology.formula}`,
      "",
      "## 5. Predictive Analysis (Layer 3 — Model-Based Scenarios)",
      d.predictiveAnalysis.summary,
      ...d.predictiveAnalysis.scenarios.map(
        (s) =>
          `- **${s.nameId}** (Estimasi Probabilitas: ${s.probabilityEstimatePct}%, Horizon: ${s.expectedHorizon}): PDB IDN ${s.potentialEconomicImpact.indonesiaGdpDeltaPp} pp, CPI ${s.potentialEconomicImpact.indonesiaCpiDeltaPp} pp, USD/IDR +${s.potentialEconomicImpact.usdIdrDepreciationPct}%`
      ),
      "",
      "## 6. Prescriptive Recommendations (Layer 4)",
      ...d.prescriptiveRecommendations.map(
        (r, i) =>
          `${i + 1}. **[${r.priority}] ${r.titleId}** (${r.ownerRole}, ${r.horizon}) — Masalah: ${r.problemSolved} | Manfaat: ${r.expectedBenefit} | Trade-off: ${r.costOrTradeOff}`
      ),
      "",
      "## 7. Visual Dashboard Inventory",
      ...d.visualDashboardInventory.map((v) => `- ${v}`),
      "",
      "## 8. Strategic Insights & Key Findings",
      ...d.keyFindings.map((f, i) => `${i + 1}. ${f}`),
      "",
      "## 9. Data Source Register",
      ...d.dataSourceRegister.map(
        (s) =>
          `- ${s.sourceName} (${s.sourceUrl}) | Pub: ${s.publicationDate} | Obs: ${s.observationDate} | Quality: ${s.dataQualityStatus} | Class: ${s.factClassification}`
      ),
      "",
      "## 10. Methodology & Limitations",
      ...d.methodologyAndLimitations.limitations.map((l) => `- ${l}`),
      "",
      "## 11. Confidence Assessment",
      d.confidenceAssessment.overallConfidence,
      "",
      "## 12. Research Timestamp",
      d.researchTimestamp,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `module-01-global-intelligence-dossier-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Memoized ECharts options (all 8 required visualizations)
  const geoRiskMapOption = useMemo(
    () =>
      data
        ? buildGeopoliticalRiskMapOption(
            data.layer1Descriptive.countries,
            data.layer1Descriptive.chokepoints
          )
        : null,
    [data]
  );

  const dependencyHeatmapOption = useMemo(
    () =>
      data ? buildCountryDependencyHeatmapOption(data.layer1Descriptive.countries) : null,
    [data]
  );

  const tradeNetworkOption = useMemo(
    () =>
      data
        ? buildTradeNetworkGraphOption(
            data.layer2Diagnostic.tradeNetwork.nodes,
            data.layer2Diagnostic.tradeNetwork.edges,
            networkLayout
          )
        : null,
    [data, networkLayout]
  );

  const commoditySankeyOption = useMemo(
    () => (data ? buildCommoditySankeyOption(data.layer2Diagnostic.commoditySankey) : null),
    [data]
  );

  const supplyChainVulnOption = useMemo(() => {
    if (!data) return null;
    return vulnChartMode === "matrix"
      ? buildSupplyChainMatrixOption(data.layer2Diagnostic.supplyChainMatrix)
      : buildExposureTreemapOption(data.layer2Diagnostic.supplyChainMatrix);
  }, [data, vulnChartMode]);

  const gciTrajectoryOption = useMemo(
    () => (data ? buildGciTrajectoryOption(data.layer2Diagnostic.gciHistoricalSeries) : null),
    [data]
  );

  const climateMapOption = useMemo(
    () =>
      data ? buildClimateEconomicRiskMapOption(data.climateEconomicRisk.countryClimateTable) : null,
    [data]
  );

  const digitalTwinFanOption = useMemo(
    () => (twinResult ? buildDigitalTwinFanChartOption(twinResult) : null),
    [twinResult]
  );

  const filteredCountries = useMemo(() => {
    if (!data) return [];
    const q = countrySearch.trim().toLowerCase();
    if (!q) return data.layer1Descriptive.countries;
    return data.layer1Descriptive.countries.filter(
      (c) =>
        c.nameId.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
    );
  }, [data, countrySearch]);

  const filteredRecommendations = useMemo(() => {
    if (!data) return [];
    if (priorityFilter === "ALL") return data.layer4Prescriptive.recommendations;
    return data.layer4Prescriptive.recommendations.filter((r) => r.priority === priorityFilter);
  }, [data, priorityFilter]);

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <SectionHeader
          title="Modul 01 — Intelijen Global & Risiko Geoekonomi"
          subtitle="Memuat mesin Geopolitical Contagion Index, jaringan perdagangan global, risiko iklim, dan Supply Chain Digital Twin..."
        />
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <SectionHeader
          title="Modul 01 — Intelijen Global & Risiko Geoekonomi"
          subtitle="Pusat kecerdasan geopolitik, perdagangan internasional, rantai pasok, komoditas, dan risiko iklim."
        />
        <ErrorState
          message={error ?? "Data Modul 01 belum tersedia."}
          onRetry={() => void loadOverview()}
        />
      </div>
    );
  }

  const tabs: Array<{ id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "layer1_overview", label: "Lapisan 1 · Deskriptif & Peta Risiko", icon: Globe },
    { id: "layer2_diagnostic", label: "Lapisan 2 · Diagnostik, GCI & Jaringan", icon: Network },
    { id: "layer3_digital_twin", label: "Lapisan 3 · Skenario & Digital Twin", icon: Sliders },
    { id: "climate_risk", label: "Risiko Iklim Ekonomi", icon: CloudRain },
    { id: "layer4_prescriptive", label: "Lapisan 4 · Rekomendasi Strategis", icon: Compass },
    { id: "dossier_governance", label: "Dossier 12-Bagian & Sumber Data", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title={
          isEn
            ? "Module 01 — Global Intelligence & Geoeconomic Risk"
            : "Modul 01 — Intelijen Global & Risiko Geoekonomi"
        }
        subtitle={`${data.meta.activeCompany.name} · Baseline Aktual DB per ${data.meta.liveMacroAnchor.latestObservationDate} · Analisis 4-Lapisan (Deskriptif, Diagnostik, Prediktif, Preskriptif)`}
        actions={
          <>
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="btn-binance-secondary"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Segarkan Data</span>
            </button>
            <button
              type="button"
              onClick={handleExportDossierMarkdown}
              className="btn-binance-primary"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unduh Dossier 12-Bagian</span>
            </button>
          </>
        }
      />

      {/* Top Executive KPI Telemetry Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Geopolitical Contagion Index (Indonesia)"
          value={`${formatNumber(data.headlineMetrics.indonesiaGci, 1)} / 100`}
          deltaText={`${formatSignedNumber(data.headlineMetrics.indonesiaGciDeltaQoQ, 1)} QoQ · ${data.headlineMetrics.indonesiaGciCategory}`}
          deltaTone={data.headlineMetrics.indonesiaGci >= 65 ? "negative" : "warning"}
          meta={[
            `Ketidakpastian ±${formatNumber(data.headlineMetrics.indonesiaGciUncertainty, 1)}`,
            `Rata-rata Global ${formatNumber(data.headlineMetrics.globalAvgGci, 1)}`,
          ]}
        />
        <KpiCard
          title="Chokepoint Maritim Tertinggi"
          value={`${data.headlineMetrics.highestChokepointRisk.vulnerabilityScore} / 100`}
          deltaText={`+${data.headlineMetrics.highestChokepointRisk.avgRerouteDays} hari reroute`}
          deltaTone="negative"
          meta={[
            data.headlineMetrics.highestChokepointRisk.name,
            `Surcharge +${data.headlineMetrics.highestChokepointRisk.freightSurchargeEstimatePct}%`,
          ]}
        />
        <KpiCard
          title="Risiko Ekonomi Iklim (Indonesia)"
          value={`${data.headlineMetrics.indonesiaClimateRiskScore} / 100`}
          deltaText={`${data.headlineMetrics.criticalSupplyChainsCount} rantai pasok kritis`}
          deltaTone="warning"
          meta={[
            "Cuaca → Pangan → Energi → PDB",
            "Estimasi Institusional",
          ]}
        />
        <KpiCard
          title="Dampak EBITDA Skenario Adverse (Model)"
          value={formatRupiah(data.headlineMetrics.adverseEbitdaAtRiskIdr, { includeSign: true })}
          deltaText="Estimasi Model · GL Read-Only"
          deltaTone={data.headlineMetrics.adverseEbitdaAtRiskIdr < 0 ? "negative" : "positive"}
          meta={[
            data.meta.activeCompany.name,
            `USD/IDR ${formatRupiah(data.meta.liveMacroAnchor.usdIdr)}`,
          ]}
        />
      </div>

      {/* Single-row segmented sub-view navigation */}
      <div
        role="tablist"
        aria-label="Lapisan Analitik Modul 01"
        className="flex items-center gap-1.5 overflow-x-auto border-b border-[#2B3139] pb-2"
      >
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#FCD535] text-[#181A20]"
                  : "bg-[#1E2329] text-[#929AA5] hover:bg-[#2B3139] hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: LAYER 1 — DESCRIPTIVE INTELLIGENCE & STRATEGIC INSIGHTS     */}
      {/* ================================================================= */}
      {tab === "layer1_overview" && (
        <div className="space-y-6">
          {/* Executive Summary & 5 Key Findings */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5 lg:col-span-7">
              <div className="text-xs font-medium text-[#848E9C]">
                Ringkasan Eksekutif · Strategic Insight Engine · {new Date(data.meta.retrievalTimestamp).toLocaleDateString("id-ID")}
              </div>
              <h3 className="mt-1 text-base font-bold text-white">
                Kondisi Geoekonomi Global & Jalur Transmisi ke Indonesia
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#EAECEF]">
                {data.strategicInsights.executiveSummary}
              </p>

              <div className="mt-5 border-t border-[#2B3139] pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FCD535]">
                  Lima Temuan Terpenting (Key Findings)
                </h4>
                <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#EAECEF]">
                  {data.strategicInsights.keyFindings.map((finding, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="font-mono-tabular shrink-0 font-bold text-[#FCD535]">
                        0{idx + 1}.
                      </span>
                      <span>{finding}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Priority Alerts Table */}
            <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">Peringatan Prioritas (Priority Alerts)</h3>
                  <p className="mt-0.5 text-xs text-[#848E9C]">
                    Urutan berdasarkan tingkat keparahan, probabilitas & eksposur ekonomi (Estimasi Model)
                  </p>
                </div>
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F6465D]" aria-hidden="true" />
              </div>

              <div className="mt-4 divide-y divide-[#2B3139]">
                {data.strategicInsights.priorityAlerts.map((alert) => (
                  <div key={alert.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-semibold text-white">{alert.titleId}</div>
                      <span
                        className={`font-mono-tabular shrink-0 text-[11px] font-bold ${
                          alert.severity === "Critical"
                            ? "text-[#F6465D]"
                            : alert.severity === "High"
                            ? "text-[#FCD535]"
                            : "text-[#0ECB81]"
                        }`}
                      >
                        {alert.severity}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#848E9C]">
                      <span className="font-mono-tabular">Kemungkinan ~{alert.likelihoodPct}%</span>
                      <span aria-hidden="true">·</span>
                      <span>Horizon {alert.timeHorizon}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-[#EAECEF]">
                        EBITDA-at-Risk: {formatRupiah(alert.estimatedCompanyEbitdaAtRiskIdr)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#929AA5]">
                      {alert.transmissionSummary}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Chart #1: Global Geopolitical Risk Map */}
          <ChartContainer
            title="1. Global Geopolitical Risk Map & Maritime Chokepoints"
            subtitle="Peta intensitas Geopolitical Contagion Index (lingkaran) dan kerentanan 5 jalur maritim kritis (berlian) · Basis: Referensi Institusional & Live DB"
            option={geoRiskMapOption}
            height={380}
          />

          {/* Live Commodity Movements + Geopolitical Event Timeline */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5 lg:col-span-5">
              <h3 className="text-sm font-bold text-white">
                Pergerakan Komoditas Strategis & Deviasi Historis 5 Tahun
              </h3>
              <p className="mt-0.5 text-xs text-[#848E9C]">
                Data aktual terpusat dari PostgreSQL · Dibandingkan rata-rata historis 5 tahun
              </p>

              <div className="mt-4 divide-y divide-[#2B3139]">
                {data.layer1Descriptive.commodityMovements.map((cm) => (
                  <div key={cm.code} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{cm.name}</span>
                      <span className="font-mono-tabular text-sm font-bold text-[#FCD535]">
                        {cm.unit === "IDR/USD"
                          ? formatRupiah(cm.latestValue)
                          : `${formatNumber(cm.latestValue, 1)} ${cm.unit}`}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-[#848E9C]">
                      <span>
                        Rata-rata 5T:{" "}
                        <span className="font-mono-tabular text-[#EAECEF]">
                          {cm.unit === "IDR/USD"
                            ? formatRupiah(cm.historicalAvg5Y)
                            : `${formatNumber(cm.historicalAvg5Y, 1)} ${cm.unit}`}
                        </span>
                      </span>
                      <span
                        className={`font-mono-tabular font-semibold ${
                          cm.deviationPct > 0 ? "text-[#F6465D]" : "text-[#0ECB81]"
                        }`}
                      >
                        {formatSignedPct(cm.deviationPct, 1)} vs 5T
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#929AA5]">
                      {cm.geoeconomicDriver} · {cm.basis}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Geopolitical Event Timeline */}
            <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5 lg:col-span-7">
              <h3 className="text-sm font-bold text-white">
                Linimasa Peristiwa Geoekonomi & Pemisahan Fakta vs Media
              </h3>
              <p className="mt-0.5 text-xs text-[#848E9C]">
                Setiap peristiwa mencantumkan tanggal kejadian, tanggal publikasi, sumber verifikasi silang, dan status fakta
              </p>

              <div className="mt-4 divide-y divide-[#2B3139]">
                {data.layer1Descriptive.eventsTimeline.map((evt) => (
                  <div key={evt.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-xs font-bold text-white">{evt.titleId}</h4>
                      <span
                        className={`text-[11px] font-semibold ${
                          evt.classification === "verified_fact"
                            ? "text-[#0ECB81]"
                            : evt.classification === "media_report"
                            ? "text-[#F6465D]"
                            : "text-[#FCD535]"
                        }`}
                      >
                        {formatFactLabel(evt.classification)}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#848E9C]">
                      <span className="font-mono-tabular">Kejadian: {evt.eventDate}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">Publikasi: {evt.publicationDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>Negara: {evt.countriesInvolved.join(", ")}</span>
                      <span aria-hidden="true">·</span>
                      <span>Sektor: {evt.affectedSectors.join(", ")}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#EAECEF]">{evt.transmissionChannel}</p>
                    <div className="mt-1 text-[11px] text-[#929AA5]">
                      Perbandingan Historis: {evt.historicalComparison} · Sumber: {evt.corroboratingSources.join("; ")}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Country Exposure Profile Table */}
          <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Profil Eksposur Negara & Konsentrasi Perdagangan (10 Ekonomi Kunci)
                </h3>
                <p className="mt-0.5 text-xs text-[#848E9C]">
                  HHI mitra dagang, ketergantungan impor/ekspor, GCI, dan komoditas strategis terdampak
                </p>
              </div>
              <input
                type="search"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="Cari negara / kode ISO3 / kawasan..."
                aria-label="Cari negara"
                className="w-64 rounded-md border border-[#2B3139] bg-[#0B0E11] px-3 py-1.5 text-xs text-white placeholder-[#848E9C] outline-none focus:border-[#FCD535]"
              />
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[11px] text-[#848E9C]">
                    <th className="py-2.5 pr-3 font-semibold">Negara</th>
                    <th className="px-3 py-2.5 text-right font-semibold">GCI (±Ketidakpastian)</th>
                    <th className="px-3 py-2.5 text-right font-semibold">HHI Dagang</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Impor / Ekspor (% PDB)</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Risiko Iklim</th>
                    <th className="py-2.5 pl-3 font-semibold">Komoditas & Eksposur Strategis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]">
                  {filteredCountries.map((c) => (
                    <tr key={c.iso3} className="hover:bg-[#232931]/60">
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-white">
                          {c.nameId}{" "}
                          <span className="font-mono-tabular text-[#848E9C]">({c.iso3})</span>
                        </div>
                        <div className="text-[11px] text-[#848E9C]">{c.region}</div>
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right">
                        <span
                          className={`font-bold ${
                            c.gciScore >= 75
                              ? "text-[#F6465D]"
                              : c.gciScore >= 55
                              ? "text-[#FCD535]"
                              : "text-[#0ECB81]"
                          }`}
                        >
                          {formatNumber(c.gciScore, 1)}
                        </span>{" "}
                        <span className="text-[#848E9C]">
                          ±{formatNumber(c.gciUncertaintyPlusMinus, 1)}
                        </span>
                        <div className="text-[10.5px] text-[#848E9C]">{c.gciCategory}</div>
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right text-[#EAECEF]">
                        {c.tradeConcentrationHhi.toLocaleString("id-ID")}
                        <div className="text-[10.5px] text-[#848E9C]">
                          Top mitra {formatNumber(c.topTradePartnerSharePct, 1)}%
                        </div>
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right text-[#EAECEF]">
                        {formatNumber(c.importDependencyPct, 1)}% /{" "}
                        {formatNumber(c.exportDependencyPct, 1)}%
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right">
                        <span
                          className={
                            c.climateRiskScore >= 70 ? "font-bold text-[#F6465D]" : "text-[#FCD535]"
                          }
                        >
                          {c.climateRiskScore}/100
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 text-[11.5px] text-[#929AA5]">
                        {c.strategicCommodityExposure.join(" · ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: LAYER 2 — DIAGNOSTIC, GCI, HEATMAP, NETWORK & SANKEY        */}
      {/* ================================================================= */}
      {tab === "layer2_diagnostic" && (
        <div className="space-y-6">
          {/* GCI Methodology Disclosure + Chart #6 */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ChartContainer
                title="6. Geopolitical Contagion Index (GCI) — Tren Historis 12 Kuartal"
                subtitle="Skor 0–100 berbobot 6-komponen · Transmisi lintas negara dari pusat ketegangan menuju Indonesia"
                option={gciTrajectoryOption}
                height={330}
              />
            </div>

            <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5 lg:col-span-4">
              <h3 className="text-sm font-bold text-white">Metodologi & Bobot Resmi GCI</h3>
              <p className="font-mono-tabular mt-2 text-[11px] leading-relaxed text-[#FCD535]">
                {data.layer2Diagnostic.gciMethodology.formula}
              </p>
              <div className="mt-3 space-y-2 border-t border-[#2B3139] pt-3 text-xs">
                {[
                  ["Trade Exposure", "25%"],
                  ["Commodity Exposure", "20%"],
                  ["Financial Exposure", "18%"],
                  ["Strategic Dependency", "17%"],
                  ["Geographic Proximity", "10%"],
                  ["Historical Transmission", "10%"],
                ].map(([label, weight]) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-[#929AA5]">{label}</span>
                    <span className="font-mono-tabular font-semibold text-white">{weight}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-[#2B3139] pt-3">
                <div className="text-[11px] font-semibold text-[#EAECEF]">Keterbatasan Indeks:</div>
                <ul className="mt-1.5 space-y-1.5 text-[11px] leading-relaxed text-[#848E9C]">
                  {data.layer2Diagnostic.gciMethodology.limitations.map((lim, i) => (
                    <li key={i}>• {lim}</li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Chart #2: Country Dependency Heatmap */}
          <ChartContainer
            title="2. Country Dependency Heatmap (10 Ekonomi × 6 Kanal Struktural)"
            subtitle="Intensitas ketergantungan pada Perdagangan, Energi, Mineral, Pangan/Agri, Semikonduktor, dan Pembiayaan USD (Skala 0–100)"
            option={dependencyHeatmapOption}
            height={360}
          />

          {/* Chart #3: Global Trade Network Graph */}
          <ChartContainer
            title="3. Global Trade Network Graph (Negara · Kawasan · Komoditas · Industri)"
            subtitle="Relasi ekspor (hijau), impor (biru), ketergantungan pemasok (merah), dan perdagangan strategis (kuning) · Arahkan kursor untuk sorot node terhubung"
            option={tradeNetworkOption}
            height={420}
            rightSlot={
              <div className="flex items-center gap-1 rounded-md border border-[#2B3139] bg-[#0B0E11] p-0.5">
                <button
                  type="button"
                  onClick={() => setNetworkLayout("circular")}
                  className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                    networkLayout === "circular"
                      ? "bg-[#FCD535] text-[#181A20]"
                      : "text-[#929AA5] hover:text-white"
                  }`}
                >
                  Sirkular
                </button>
                <button
                  type="button"
                  onClick={() => setNetworkLayout("force")}
                  className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                    networkLayout === "force"
                      ? "bg-[#FCD535] text-[#181A20]"
                      : "text-[#929AA5] hover:text-white"
                  }`}
                >
                  Force Graph
                </button>
              </div>
            }
          />

          {/* Chart #4: Commodity Flow Sankey Diagram */}
          <ChartContainer
            title="4. Commodity Flow Sankey Diagram (Produsen → Komoditas → Koridor Maritim → Tujuan)"
            subtitle="Basis: Referensi Institusional UN Comtrade / WTO (Skala USD Miliar) · Memetakan konsentrasi jalur maritim strategis"
            option={commoditySankeyOption}
            height={370}
          />

          {/* Chart #5: Supply Chain Vulnerability Matrix + Exposure Treemap toggle */}
          <ChartContainer
            title={
              vulnChartMode === "matrix"
                ? "5. Supply Chain Vulnerability Matrix (HHI Pemasok vs Kerentanan Rute Maritim)"
                : "5. Distribusi Eksposur Rantai Pasok Global (Treemap · USD Miliar)"
            }
            subtitle="Kuadran kanan-atas menandakan konsentrasi pemasok tinggi (HHI > 2.500) dan kerentanan rute tinggi (>70)"
            option={supplyChainVulnOption}
            height={350}
            rightSlot={
              <div className="flex items-center gap-1 rounded-md border border-[#2B3139] bg-[#0B0E11] p-0.5">
                <button
                  type="button"
                  onClick={() => setVulnChartMode("matrix")}
                  className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                    vulnChartMode === "matrix"
                      ? "bg-[#FCD535] text-[#181A20]"
                      : "text-[#929AA5] hover:text-white"
                  }`}
                >
                  Matriks HHI
                </button>
                <button
                  type="button"
                  onClick={() => setVulnChartMode("treemap")}
                  className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                    vulnChartMode === "treemap"
                      ? "bg-[#FCD535] text-[#181A20]"
                      : "text-[#929AA5] hover:text-white"
                  }`}
                >
                  Treemap Eksposur
                </button>
              </div>
            }
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: LAYER 3 — PREDICTIVE SCENARIOS & SUPPLY CHAIN DIGITAL TWIN  */}
      {/* ================================================================= */}
      {tab === "layer3_digital_twin" && (
        <div className="space-y-6">
          {/* 3 Predictive Scenarios */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Analisis Prediktif — 3 Skenario Geoekonomi Prospektif
                </h3>
                <p className="mt-0.5 text-xs text-[#848E9C]">
                  Seluruh angka skenario berstatus Estimasi Berbasis Model / Skenario · Probabilitas bukan merupakan kepastian
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {data.layer3Predictive.scenarios.map((sc) => (
                <article
                  key={sc.id}
                  className="flex flex-col justify-between rounded-xl border border-[#2B3139] bg-[#1E2329] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-white">{sc.nameId}</h4>
                      <span
                        className={`font-mono-tabular shrink-0 text-sm font-bold ${
                          sc.id === "severe"
                            ? "text-[#F6465D]"
                            : sc.id === "adverse"
                            ? "text-[#FCD535]"
                            : "text-[#0ECB81]"
                        }`}
                      >
                        ~{sc.probabilityEstimatePct}%
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#848E9C]">
                      Horizon: {sc.expectedHorizon} · {sc.probabilityDisclaimer}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 border-y border-[#2B3139] py-3 text-xs">
                      <div>
                        <div className="text-[11px] text-[#848E9C]">PDB Indonesia</div>
                        <div className="font-mono-tabular font-bold text-[#EAECEF]">
                          {formatSignedNumber(sc.potentialEconomicImpact.indonesiaGdpDeltaPp, 2)} pp
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#848E9C]">Inflasi IHK IDN</div>
                        <div className="font-mono-tabular font-bold text-[#FCD535]">
                          {formatSignedNumber(sc.potentialEconomicImpact.indonesiaCpiDeltaPp, 2)} pp
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#848E9C]">Tekanan USD/IDR</div>
                        <div className="font-mono-tabular font-bold text-[#F6465D]">
                          +{formatNumber(sc.potentialEconomicImpact.usdIdrDepreciationPct, 1)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#848E9C]">Minyak / Freight</div>
                        <div className="font-mono-tabular font-bold text-[#EAECEF]">
                          +{sc.potentialEconomicImpact.brentOilDeltaPct}% / +{sc.potentialEconomicImpact.freightCostDeltaPct}%
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2 text-xs">
                      <div>
                        <div className="font-semibold text-[#EAECEF]">Asumsi Kunci</div>
                        <ul className="mt-1 space-y-1 text-[11.5px] text-[#929AA5]">
                          {sc.assumptions.map((a, i) => (
                            <li key={i}>• {a}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="font-semibold text-[#EAECEF]">Ketidakpastian Utama</div>
                        <ul className="mt-1 space-y-1 text-[11.5px] text-[#929AA5]">
                          {sc.keyUncertainties.map((u, i) => (
                            <li key={i}>• {u}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[#2B3139] pt-2.5 text-[11px] text-[#848E9C]">
                    Bukti Pendukung: {sc.supportingEvidence.join(" · ")}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Interactive Supply Chain Digital Twin Simulator */}
          <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#2B3139] pb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Supply Chain Digital Twin — Simulator Gangguan 3-Tingkat
                </h3>
                <p className="mt-1 text-xs text-[#929AA5]">
                  Uji 6 skenario disrupsi (penghentian ekspor pemasok, chokepoint, lonjakan komoditas, tarif impor, penurunan produksi, bencana alam) secara read-only tanpa menyentuh General Ledger aktual.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    applyPresetAndSimulate({
                      supplierHaltCountry: "NONE",
                      supplierHaltSeverityPct: 0,
                      disruptedChokepoint: "NONE",
                      chokepointDisruptionDays: 0,
                      commodityPriceSpikePct: 4,
                      importTariffShiftPp: 2,
                      commodityProductionDropPct: 0,
                      naturalDisasterSeverity: 15,
                    })
                  }
                  className="btn-binance-secondary"
                >
                  Preset Base
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetAndSimulate(INITIAL_TWIN_INPUT)}
                  className="btn-binance-secondary"
                >
                  Preset Adverse
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyPresetAndSimulate({
                      supplierHaltCountry: "TWN",
                      supplierHaltSeverityPct: 75,
                      disruptedChokepoint: "MALACCA",
                      chokepointDisruptionDays: 45,
                      commodityPriceSpikePct: 48,
                      importTariffShiftPp: 25,
                      commodityProductionDropPct: 30,
                      naturalDisasterSeverity: 75,
                    })
                  }
                  className="btn-binance-secondary"
                >
                  Preset Severe Stress
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: 6 Interactive Shock Controls */}
              <div className="space-y-4 lg:col-span-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#929AA5]">
                      1. Pemasok Hentikan Ekspor
                    </label>
                    <select
                      value={twinInput.supplierHaltCountry}
                      onChange={(e) =>
                        setTwinInput((s) => ({
                          ...s,
                          supplierHaltCountry: e.target.value as DigitalTwinInput["supplierHaltCountry"],
                        }))
                      }
                      className="mt-1.5 w-full rounded-md border border-[#2B3139] bg-[#0B0E11] px-2.5 py-2 text-xs text-white outline-none focus:border-[#FCD535]"
                    >
                      <option value="NONE">Tidak Ada Penghentian</option>
                      <option value="CHN">Tiongkok (CHN · Manufaktur/Kimia)</option>
                      <option value="TWN">Taiwan (TWN · Semikonduktor)</option>
                      <option value="SAU">Arab Saudi (SAU · Minyak Mentah)</option>
                      <option value="AUS">Australia (AUS · Gandum/Mineral)</option>
                      <option value="IND">India (IND · Pangan/Farmasi)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#929AA5]">
                      2. Jalur Perdagangan Terganggu
                    </label>
                    <select
                      value={twinInput.disruptedChokepoint}
                      onChange={(e) =>
                        setTwinInput((s) => ({
                          ...s,
                          disruptedChokepoint: e.target.value as DigitalTwinInput["disruptedChokepoint"],
                        }))
                      }
                      className="mt-1.5 w-full rounded-md border border-[#2B3139] bg-[#0B0E11] px-2.5 py-2 text-xs text-white outline-none focus:border-[#FCD535]"
                    >
                      <option value="NONE">Semua Jalur Normal</option>
                      <option value="MALACCA">Selat Malaka (68% Dagang IDN)</option>
                      <option value="SOUTH_CHINA_SEA">Laut Tiongkok Selatan (56%)</option>
                      <option value="HORMUZ">Selat Hormuz (Energi Teluk)</option>
                      <option value="RED_SEA">Laut Merah & Suez</option>
                      <option value="PANAMA">Terusan Panama</option>
                    </select>
                  </div>
                </div>

                {[
                  {
                    label: "Intensitas Penghentian Ekspor Pemasok",
                    key: "supplierHaltSeverityPct" as const,
                    min: 0,
                    max: 100,
                    suffix: "%",
                  },
                  {
                    label: "Durasi Gangguan Jalur Maritim",
                    key: "chokepointDisruptionDays" as const,
                    min: 0,
                    max: 90,
                    suffix: " hari",
                  },
                  {
                    label: "3. Kenaikan Harga Komoditas Strategis",
                    key: "commodityPriceSpikePct" as const,
                    min: -20,
                    max: 80,
                    suffix: "%",
                  },
                  {
                    label: "4. Perubahan Tarif Impor",
                    key: "importTariffShiftPp" as const,
                    min: 0,
                    max: 35,
                    suffix: " pp",
                  },
                  {
                    label: "5. Penurunan Produksi Komoditas Global",
                    key: "commodityProductionDropPct" as const,
                    min: 0,
                    max: 50,
                    suffix: "%",
                  },
                  {
                    label: "6. Intensitas Bencana Alam / Iklim Ekstrem",
                    key: "naturalDisasterSeverity" as const,
                    min: 0,
                    max: 100,
                    suffix: " / 100",
                  },
                ].map((ctrl) => (
                  <div key={ctrl.key}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#929AA5]">{ctrl.label}</span>
                      <span className="font-mono-tabular font-semibold text-white">
                        {twinInput[ctrl.key]}
                        {ctrl.suffix}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      value={twinInput[ctrl.key]}
                      onChange={(e) =>
                        setTwinInput((s) => ({ ...s, [ctrl.key]: Number(e.target.value) }))
                      }
                      className="mt-1 w-full accent-[#FCD535]"
                    />
                  </div>
                ))}

                <button
                  type="button"
                  disabled={simulating}
                  onClick={() => void runDigitalTwin()}
                  className="btn-binance-primary w-full"
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {simulating
                      ? "Menghitung Transmisi 3-Tingkat..."
                      : "Jalankan Simulasi Digital Twin"}
                  </span>
                </button>

                {simError && <ErrorState message={simError} />}
              </div>

              {/* Right: Order 1, Order 2, Order 3 Impact Breakdown */}
              {twinResult && (
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B3139] pb-3 text-xs">
                    <span className="font-semibold text-[#FCD535]">
                      {twinResult.basisLabel}
                    </span>
                    <span className="font-mono-tabular text-[#0ECB81]">
                      {twinResult.glMutationPolicy}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-[#2B3139] bg-[#0B0E11] p-3.5">
                      <div className="text-[11px] font-semibold text-[#FCD535]">
                        Order 1 · Dampak Langsung
                      </div>
                      <div className="font-mono-tabular mt-2 text-lg font-bold text-[#F6465D]">
                        +{formatNumber(twinResult.directOrder1.importCostSurgePct, 1)}% Impor
                      </div>
                      <div className="mt-1 space-y-0.5 text-[11px] text-[#929AA5]">
                        <div>
                          Lead time:{" "}
                          <span className="font-mono-tabular text-white">
                            +{formatNumber(twinResult.directOrder1.freightDelayDays, 1)} hari
                          </span>
                        </div>
                        <div>
                          Beban COGS:{" "}
                          <span className="font-mono-tabular text-white">
                            {formatRupiah(twinResult.directOrder1.cogsImpactIdr, { includeSign: true })}
                          </span>
                        </div>
                        <div>
                          Logistik:{" "}
                          <span className="font-mono-tabular text-white">
                            {formatRupiah(twinResult.directOrder1.logisticsImpactIdr, { includeSign: true })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#2B3139] bg-[#0B0E11] p-3.5">
                      <div className="text-[11px] font-semibold text-[#3B82F6]">
                        Order 2 · Dampak Tidak Langsung
                      </div>
                      <div className="font-mono-tabular mt-2 text-lg font-bold text-[#FCD535]">
                        +{formatNumber(twinResult.indirectOrder2.indonesiaCpiPassThroughPp, 2)} pp CPI
                      </div>
                      <div className="mt-1 space-y-0.5 text-[11px] text-[#929AA5]">
                        <div>
                          Tekanan USD/IDR:{" "}
                          <span className="font-mono-tabular text-white">
                            +{formatNumber(twinResult.indirectOrder2.usdIdrStressPct, 2)}%
                          </span>
                        </div>
                        <div>
                          Bottleneck Index:{" "}
                          <span className="font-mono-tabular text-white">
                            {formatNumber(twinResult.indirectOrder2.supplierBottleneckIndex, 1)}/100
                          </span>
                        </div>
                        <div>
                          Modal Kerja:{" "}
                          <span className="font-mono-tabular text-white">
                            {formatRupiah(twinResult.indirectOrder2.workingCapitalStrainIdr)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#2B3139] bg-[#0B0E11] p-3.5">
                      <div className="text-[11px] font-semibold text-[#F6465D]">
                        Order 3 · Dampak Lanjutan
                      </div>
                      <div className="font-mono-tabular mt-2 text-base font-bold text-[#F6465D]">
                        {formatRupiah(twinResult.spilloverOrder3.totalEbitdaImpactIdr, {
                          includeSign: true,
                        })}
                      </div>
                      <div className="mt-1 space-y-0.5 text-[11px] text-[#929AA5]">
                        <div>
                          PDB IDN:{" "}
                          <span className="font-mono-tabular text-white">
                            {formatSignedNumber(twinResult.spilloverOrder3.indonesiaGdpImpactPp, 2)} pp
                          </span>
                        </div>
                        <div>
                          Margin EBITDA:{" "}
                          <span className="font-mono-tabular text-white">
                            {formatSignedNumber(twinResult.spilloverOrder3.ebitdaMarginDeltaPp, 2)} pp
                          </span>
                        </div>
                        <div>
                          Estimasi Pulih:{" "}
                          <span className="font-mono-tabular text-white">
                            {twinResult.spilloverOrder3.recoveryQuarters} kuartal
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Node-by-Node Propagation Trail */}
                  <div className="divide-y divide-[#2B3139] rounded-lg border border-[#2B3139] bg-[#0B0E11] px-4 py-2">
                    {twinResult.affectedNodes.map((n, idx) => (
                      <div key={idx} className="py-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">{n.node}</span>
                          <span className="font-mono-tabular text-[11px] text-[#FCD535]">
                            {n.order} · Stress {formatNumber(n.stressPct, 1)}%
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#929AA5]">{n.mechanism}</p>
                      </div>
                    ))}
                  </div>

                  <p className="text-[11px] leading-relaxed text-[#848E9C]">
                    {twinResult.methodologyNote}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Chart #8: Supply Chain Digital Twin Scenario Fan Chart */}
          <ChartContainer
            title="8. Supply Chain Digital Twin — Scenario Fan Chart (Estimasi Berbasis Model)"
            subtitle="Indeks Ketahanan Rantai Pasok 8 Kuartal (100 = Baseline Pra-Guncangan) · P10 Optimis, P50 Median Skenario, P90 Severe Tail · BUKAN DATA AKTUAL"
            option={digitalTwinFanOption}
            height={340}
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: CLIMATE ECONOMIC RISK                                       */}
      {/* ================================================================= */}
      {tab === "climate_risk" && (
        <div className="space-y-6">
          {/* Chart #7: Climate Economic Risk Map */}
          <ChartContainer
            title="7. Climate Economic Risk Map — Kerentanan Iklim Lintas Kawasan"
            subtitle="Menghubungkan cuaca ekstrem, output agrikultur, harga pangan, pasokan energi, produktivitas industri, asuransi & pertumbuhan PDB (Estimasi Institusional/Model)"
            option={climateMapOption}
            height={380}
          />

          {/* 7-Stage Causal Climate Transmission Chain */}
          <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5">
            <h3 className="text-sm font-bold text-white">
              Rantai Transmisi 7-Tahap: Risiko Iklim ke Ekonomi Makro & Korporasi
            </h3>
            <p className="mt-0.5 text-xs text-[#848E9C]">
              Pemetaan jalur transmisi dari anomali iklim fisik menuju inflasi pangan, produktivitas, asuransi, dan PDB
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              {data.climateEconomicRisk.transmissionChain.map((step) => (
                <div
                  key={step.stage}
                  className="rounded-lg border border-[#2B3139] bg-[#0B0E11] p-3.5"
                >
                  <div className="flex items-center justify-between text-[11px] text-[#848E9C]">
                    <span className="font-mono-tabular font-bold text-[#FCD535]">
                      Tahap 0{step.stage}
                    </span>
                    <span className="font-mono-tabular text-[#EAECEF]">{step.metric}</span>
                  </div>
                  <div className="mt-1.5 text-xs font-bold text-white">{step.node}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#929AA5]">
                    {step.mechanism}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Regional Climate Risk Comparison Table */}
          <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5">
            <h3 className="text-sm font-bold text-white">
              Matriks Eksposur Ekonomi Iklim Antarnegara
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[11px] text-[#848E9C]">
                    <th className="py-2.5 pr-3 font-semibold">Negara</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Skor Iklim</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Output Agrikultur</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Harga Pangan</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Kerentanan Energi</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Produktivitas</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Eksposur Asuransi</th>
                    <th className="py-2.5 pl-3 text-right font-semibold">Estimasi Drag PDB</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]">
                  {data.climateEconomicRisk.countryClimateTable.map((row) => (
                    <tr key={row.iso3} className="hover:bg-[#232931]/60">
                      <td className="py-2.5 pr-3 font-semibold text-white">
                        {row.nameId} <span className="font-mono-tabular text-[#848E9C]">({row.iso3})</span>
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right font-bold text-[#FCD535]">
                        {row.climateRiskScore}/100
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right text-[#F6465D]">
                        {formatNumber(row.agriculturalOutputImpactPct, 1)}%
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right text-[#FCD535]">
                        +{formatNumber(row.foodPricePassThroughPct, 1)}%
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right text-[#EAECEF]">
                        {row.energySupplyVulnerability}/100
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right text-[#F6465D]">
                        {formatNumber(row.industrialProductivityRiskPct, 1)}%
                      </td>
                      <td className="font-mono-tabular px-3 py-2.5 text-right text-[#EAECEF]">
                        USD {formatNumber(row.insuranceExposureUsdBn, 1)} M
                      </td>
                      <td className="font-mono-tabular py-2.5 pl-3 text-right font-bold text-[#F6465D]">
                        {formatNumber(row.estimatedGdpDragPct, 2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: LAYER 4 — PRESCRIPTIVE RECOMMENDATIONS                      */}
      {/* ================================================================= */}
      {tab === "layer4_prescriptive" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Rekomendasi Preskriptif (8 Domain Strategis — Diurutkan Berdasarkan Urgensi & Dampak)
              </h3>
              <p className="mt-0.5 text-xs text-[#848E9C]">
                Setiap rekomendasi merinci masalah, alasan, manfaat, biaya/trade-off, risiko implementasi, dan KPI keberhasilan
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-md border border-[#2B3139] bg-[#1E2329] p-1">
              {(["ALL", "Urgent", "High", "Medium"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setPriorityFilter(lvl)}
                  className={`rounded px-3 py-1 text-xs font-semibold ${
                    priorityFilter === lvl
                      ? "bg-[#FCD535] text-[#181A20]"
                      : "text-[#929AA5] hover:text-white"
                  }`}
                >
                  {lvl === "ALL" ? "Semua (8)" : lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredRecommendations.map((rec, idx) => (
              <article
                key={rec.id}
                className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium text-[#848E9C]">
                      0{idx + 1}. {rec.domainLabelId} · Pemilik: {rec.ownerRole} · Horizon: {rec.horizon}
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-white">{rec.titleId}</h4>
                  </div>
                  <div className="text-right text-xs">
                    <span
                      className={`font-bold ${
                        rec.priority === "Urgent"
                          ? "text-[#F6465D]"
                          : rec.priority === "High"
                          ? "text-[#FCD535]"
                          : "text-[#0ECB81]"
                      }`}
                    >
                      Prioritas: {rec.priority}
                    </span>
                    <div className="font-mono-tabular text-[11px] text-[#848E9C]">
                      Urgensi {rec.urgencyScore} · Dampak {rec.impactScore}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#2B3139] pt-4 text-xs md:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <div className="font-semibold text-[#EAECEF]">Masalah yang Diselesaikan</div>
                    <p className="mt-1 leading-relaxed text-[#929AA5]">{rec.problemSolved}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#EAECEF]">Alasan Rekomendasi</div>
                    <p className="mt-1 leading-relaxed text-[#929AA5]">{rec.rationale}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#0ECB81]">Potensi Manfaat</div>
                    <p className="mt-1 leading-relaxed text-[#929AA5]">{rec.expectedBenefit}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#FCD535]">Biaya & Trade-off</div>
                    <p className="mt-1 leading-relaxed text-[#929AA5]">{rec.costOrTradeOff}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#F6465D]">Risiko Implementasi</div>
                    <p className="mt-1 leading-relaxed text-[#929AA5]">{rec.implementationRisk}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-white">Indikator Keberhasilan (KPI)</div>
                    <ul className="mt-1 space-y-1 text-[#929AA5]">
                      {rec.successMetrics.map((m, i) => (
                        <li key={i}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 6: 12-SECTION RESEARCH DOSSIER, SOURCE REGISTER & GOVERNANCE   */}
      {/* ================================================================= */}
      {tab === "dossier_governance" && (
        <div className="space-y-6">
          {/* Strategic Insights 5 Pillars */}
          <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B3139] pb-3">
              <div>
                <div className="text-[11px] text-[#848E9C]">
                  Output Standar 12-Bagian · Timestamp: {data.researchDossier.researchTimestamp}
                </div>
                <h3 className="mt-1 text-base font-bold text-white">
                  {data.researchDossier.researchTitle}
                </h3>
              </div>
              <ShieldCheck className="h-5 w-5 text-[#0ECB81]" aria-hidden="true" />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-xs md:grid-cols-2 lg:grid-cols-3">
              <div>
                <h4 className="font-bold text-[#FCD535]">Perubahan Struktural</h4>
                <ul className="mt-1.5 space-y-1.5 text-[#EAECEF]">
                  {data.strategicInsights.insights.structuralShifts.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-[#F6465D]">Risiko Belum Banyak Diperhatikan</h4>
                <ul className="mt-1.5 space-y-1.5 text-[#EAECEF]">
                  {data.strategicInsights.insights.underwatchedRisks.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-white">Ketergantungan Ekonomi Kritis</h4>
                <ul className="mt-1.5 space-y-1.5 text-[#EAECEF]">
                  {data.strategicInsights.insights.criticalDependencies.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-[#0ECB81]">Peluang Strategis</h4>
                <ul className="mt-1.5 space-y-1.5 text-[#EAECEF]">
                  {data.strategicInsights.insights.strategicOpportunities.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="md:col-span-2">
                <h4 className="font-bold text-[#3B82F6]">Potensi Efek Domino (Domino Effects)</h4>
                <ul className="mt-1.5 space-y-1.5 text-[#EAECEF]">
                  {data.strategicInsights.insights.dominoEffects.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Confidence Assessment & Fact vs Media Segregation */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5 lg:col-span-6">
              <h3 className="text-sm font-bold text-white">
                Penilaian Kepercayaan & Pemisahan Fakta vs Estimasi vs Media
              </h3>
              <p className="mt-1 text-xs text-[#FCD535]">
                {data.researchDossier.confidenceAssessment.overallConfidence}
              </p>
              <div className="mt-3 divide-y divide-[#2B3139] text-xs">
                {data.researchDossier.confidenceAssessment.segregationSummary.map((item) => (
                  <div key={item.category} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{item.category}</span>
                      <span className="font-mono-tabular font-bold text-[#FCD535]">
                        {item.count} register
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#929AA5]">{item.description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5 lg:col-span-6">
              <h3 className="text-sm font-bold text-white">
                Metodologi, Keterbatasan & Inventaris 8 Visualisasi
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-[#EAECEF]">
                {data.researchDossier.methodologyAndLimitations.methodsUsed.map((m, i) => (
                  <li key={i}>• {m}</li>
                ))}
              </ul>
              <div className="mt-3 border-t border-[#2B3139] pt-3">
                <div className="text-[11px] font-bold text-[#F6465D]">
                  Keterbatasan & Tata Kelola (Governance)
                </div>
                <ul className="mt-1.5 space-y-1 text-[11px] text-[#929AA5]">
                  {data.researchDossier.methodologyAndLimitations.limitations.map((l, i) => (
                    <li key={i}>• {l}</li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Data Source Register (All 10 Mandatory Metadata Fields) */}
          <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5">
            <h3 className="text-sm font-bold text-white">
              Register Sumber Data Institusional (Data Source Register — 10 Metadata Wajib)
            </h3>
            <p className="mt-0.5 text-xs text-[#848E9C]">
              Mencantumkan nama sumber, URL asli, tanggal publikasi, tanggal observasi, waktu pengambilan, cakupan geografis, satuan, frekuensi, metodologi, dan status kualitas
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2B3139] text-[11px] text-[#848E9C]">
                    <th className="py-2.5 pr-3 font-semibold">Sumber & URL</th>
                    <th className="px-3 py-2.5 font-semibold">Publikasi / Observasi</th>
                    <th className="px-3 py-2.5 font-semibold">Cakupan · Satuan · Frekuensi</th>
                    <th className="px-3 py-2.5 font-semibold">Metodologi & Keterbatasan</th>
                    <th className="py-2.5 pl-3 font-semibold">Kualitas & Klasifikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3139]">
                  {data.dataSourceRegister.map((src) => (
                    <tr key={src.id} className="align-top hover:bg-[#232931]/60">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-white">{src.sourceName}</div>
                        <a
                          href={src.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-0.5 block break-all text-[11px] text-[#3B82F6] hover:underline"
                        >
                          {src.sourceUrl}
                        </a>
                      </td>
                      <td className="font-mono-tabular px-3 py-3 text-[11px] text-[#EAECEF]">
                        <div>Pub: {src.publicationDate}</div>
                        <div>Obs: {src.observationDate}</div>
                        <div className="text-[#848E9C]">
                          Sync: {src.retrievalTimestamp.slice(0, 16).replace("T", " ")}Z
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[11px] text-[#929AA5]">
                        <div className="text-[#EAECEF]">{src.geographicCoverage}</div>
                        <div>{src.unit} · {src.frequency}</div>
                      </td>
                      <td className="px-3 py-3 text-[11px] text-[#929AA5]">
                        <div className="text-[#EAECEF]">{src.methodology}</div>
                        <div className="mt-1 text-[#848E9C]">{src.limitations}</div>
                      </td>
                      <td className="py-3 pl-3 text-[11px]">
                        <div className="font-semibold text-[#0ECB81]">
                          {src.dataQualityStatus}
                        </div>
                        <div className="mt-0.5 text-[#FCD535]">
                          {formatFactLabel(src.factClassification)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Optional Gemini AI Grounded Deep-Dive Synthesis */}
          <section className="rounded-xl border border-[#2B3139] bg-[#1E2329] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Sintesis Riset Geoekonomi Terfokus (Server-Side AI Grounded)
                </h3>
                <p className="mt-0.5 text-xs text-[#848E9C]">
                  Menghasilkan memo analitis tambahan yang sepenuhnya terikat pada angka terverifikasi Modul 01 di atas
                </p>
              </div>
              <Bot className="h-4 w-4 text-[#FCD535]" aria-hidden="true" />
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Masukkan pertanyaan atau topik geoekonomi spesifik..."
                className="flex-1 rounded-md border border-[#2B3139] bg-[#0B0E11] px-3 py-2 text-xs text-white placeholder-[#848E9C] outline-none focus:border-[#FCD535]"
              />
              <button
                type="button"
                disabled={aiLoading || aiTopic.trim().length < 4}
                onClick={() => void runAiSynthesis()}
                className="btn-binance-primary"
              >
                <span>{aiLoading ? "Menyusun Sintesis..." : "Jalankan Sintesis AI"}</span>
              </button>
            </div>

            {aiError && (
              <div className="mt-3">
                <ErrorState message={aiError} />
              </div>
            )}

            {aiBrief && (
              <div className="mt-4 space-y-3 rounded-lg border border-[#2B3139] bg-[#0B0E11] p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-white">{aiBrief.researchTitle}</h4>
                  <span className="font-mono-tabular text-[11px] text-[#848E9C]">
                    {aiBrief.modelUsed} · {aiBrief.generatedAt?.slice(0, 19).replace("T", " ")}Z
                  </span>
                </div>
                <p className="leading-relaxed text-[#EAECEF]">{aiBrief.executiveBrief}</p>
                {aiBrief.transmissionChain && aiBrief.transmissionChain.length > 0 && (
                  <div>
                    <div className="font-semibold text-[#FCD535]">Jalur Transmisi</div>
                    <ul className="mt-1 space-y-1 text-[#929AA5]">
                      {aiBrief.transmissionChain.map((t, i) => (
                        <li key={i}>• {t}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {aiBrief.priorityActions && aiBrief.priorityActions.length > 0 && (
                  <div>
                    <div className="font-semibold text-[#0ECB81]">Rekomendasi Prioritas</div>
                    <ul className="mt-1 space-y-1 text-[#929AA5]">
                      {aiBrief.priorityActions.map((a, i) => (
                        <li key={i}>• {a}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {aiBrief.confidenceNote && (
                  <p className="border-t border-[#2B3139] pt-2 text-[11px] text-[#848E9C]">
                    {aiBrief.confidenceNote}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
