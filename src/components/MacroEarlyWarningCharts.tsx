import * as echarts from "echarts";
import { TERMINAL_CHART_BASE } from "./ChartContainer";
import type {
  CrisisProbabilityAssessment,
  EwsSignalItem,
  MacroDataCenterIndicator,
  NarrativeDivergencePoint,
} from "../engines/macroEarlyWarningEngine";
import { formatNumber } from "../lib/formatters";

const AXIS_LABEL = { color: "#848E9C", fontSize: 11, fontFamily: "IBM Plex Mono, monospace" };
const SPLIT_LINE = { lineStyle: { color: "#2B3139", type: "dashed" as const } };
const TOOLTIP_BASE = {
  backgroundColor: "#181A20",
  borderColor: "#2B3139",
  borderWidth: 1,
  textStyle: { color: "#EAECEF", fontSize: 12 },
};

/**
 * 1. Macroeconomic Dashboard Chart (Actual vs 5Y Avg vs Consensus across Key Indicators)
 */
export function buildMacroDashboardTrendOption(
  indicators: MacroDataCenterIndicator[]
): echarts.EChartsOption {
  const keyCodes = [
    "IDN_GDP_YOY",
    "IDN_CPI_YOY",
    "IDN_CORE_CPI_YOY",
    "IDN_BI_RATE",
    "IDN_SBN_10Y",
    "IDN_UNEMPLOYMENT",
  ];
  const selected = keyCodes
    .map((c) => indicators.find((i) => i.code === c))
    .filter((i): i is MacroDataCenterIndicator => Boolean(i));

  const labels = selected.map((i) => {
    if (i.code === "IDN_GDP_YOY") return "PDB YoY";
    if (i.code === "IDN_CPI_YOY") return "IHK YoY";
    if (i.code === "IDN_CORE_CPI_YOY") return "Inflasi Inti";
    if (i.code === "IDN_BI_RATE") return "BI-Rate";
    if (i.code === "IDN_SBN_10Y") return "SBN 10Y";
    return "TPT";
  });

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "axis",
      axisPointer: { type: "shadow" },
      valueFormatter: (v) => `${formatNumber(Number(v), 2)}%`,
    },
    legend: {
      top: 4,
      textStyle: { color: "#B7BDC6", fontSize: 11 },
    },
    grid: { left: 46, right: 20, top: 38, bottom: 32 },
    xAxis: {
      type: "category",
      data: labels,
      axisLabel: { color: "#B7BDC6", fontSize: 11 },
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    yAxis: {
      type: "value",
      axisLabel: { ...AXIS_LABEL, formatter: "{value}%" },
      splitLine: SPLIT_LINE,
    },
    series: [
      {
        name: "Aktual Terkini",
        type: "bar",
        barMaxWidth: 22,
        itemStyle: { color: "#FCD535", borderRadius: [3, 3, 0, 0] },
        data: selected.map((i) => i.currentValue),
      },
      {
        name: "Konsensus Pasar",
        type: "bar",
        barMaxWidth: 22,
        itemStyle: { color: "#3861FB", borderRadius: [3, 3, 0, 0] },
        data: selected.map((i) => i.consensusForecast),
      },
      {
        name: "Rata-Rata 5 Tahun",
        type: "line",
        smooth: false,
        symbol: "circle",
        symbolSize: 7,
        lineStyle: { color: "#0ECB81", width: 2, type: "dashed" },
        itemStyle: { color: "#0ECB81" },
        data: selected.map((i) => i.historicalAvg5Y),
      },
    ],
  };
}

/**
 * 2. Economic Cycle Indicator (4-Quadrant Business Cycle Clock)
 */
export function buildEconomicCycleClockOption(
  points: Array<{ period: string; growthMomentum: number; outputGap: number; phase: string }>
): echarts.EChartsOption {
  const coords = points.map((p, idx) => ({
    value: [p.outputGap, p.growthMomentum],
    name: p.period,
    phase: p.phase,
    isLatest: idx === points.length - 1,
  }));

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "item",
      formatter: (params: unknown) => {
        const p = params as { data?: { name: string; phase: string; value: [number, number] } };
        if (!p.data) return "";
        return `
          <div style="font-weight:600;margin-bottom:4px;">${p.data.name} (${p.data.phase})</div>
          <div>Output Gap: <b>${formatNumber(p.data.value[0], 2)}σ</b></div>
          <div>Momentum Pertumbuhan: <b>${formatNumber(p.data.value[1], 2)}σ</b></div>
        `;
      },
    },
    grid: { left: 52, right: 24, top: 30, bottom: 40 },
    xAxis: {
      type: "value",
      name: "Output Gap (vs Potensial)",
      nameLocation: "middle",
      nameGap: 24,
      nameTextStyle: { color: "#848E9C", fontSize: 11 },
      min: -0.8,
      max: 0.8,
      axisLabel: AXIS_LABEL,
      splitLine: SPLIT_LINE,
      axisLine: { lineStyle: { color: "#474D57" } },
    },
    yAxis: {
      type: "value",
      name: "Momentum",
      nameTextStyle: { color: "#848E9C", fontSize: 11 },
      min: -0.6,
      max: 0.6,
      axisLabel: AXIS_LABEL,
      splitLine: SPLIT_LINE,
      axisLine: { lineStyle: { color: "#474D57" } },
    },
    graphic: [
      { type: "text", right: 32, top: 38, style: { text: "EKSPANSI (+/+)", fill: "#0ECB81", fontSize: 10, fontWeight: 600 } },
      { type: "text", right: 32, bottom: 52, style: { text: "PERLAMBATAN (+/-)", fill: "#F0B90B", fontSize: 10, fontWeight: 600 } },
      { type: "text", left: 60, bottom: 52, style: { text: "KONTRAKSI (-/-)", fill: "#F6465D", fontSize: 10, fontWeight: 600 } },
      { type: "text", left: 60, top: 38, style: { text: "PEMULIHAN (-/+)", fill: "#3861FB", fontSize: 10, fontWeight: 600 } },
    ],
    series: [
      {
        name: "Lintasan Siklus",
        type: "line",
        smooth: 0.25,
        showSymbol: true,
        symbolSize: (val: unknown, params: { dataIndex: number }) =>
          params.dataIndex === coords.length - 1 ? 14 : 7,
        lineStyle: { color: "#FCD535", width: 2 },
        itemStyle: {
          color: (params: { dataIndex: number }) =>
            params.dataIndex === coords.length - 1 ? "#0ECB81" : "#FCD535",
          borderColor: "#0B0E11",
          borderWidth: 1.5,
        },
        label: {
          show: true,
          position: "top",
          formatter: (p: unknown) => {
            const d = (p as { data?: { name?: string } })?.data;
            return d?.name ?? "";
          },
          color: "#B7BDC6",
          fontSize: 10,
        },
        data: coords,
      },
    ],
  };
}

/**
 * 3. Inflation and Interest Rate Chart (CPI, Core CPI, BI-Rate, Real Rate)
 */
export function buildInflationInterestRateOption(
  series: Array<{ date: string; cpiYoy: number; coreCpi: number; biRate: number; realRate: number }>
): echarts.EChartsOption {
  const dates = series.map((s) => s.date.slice(0, 7));

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "axis",
      valueFormatter: (v) => `${formatNumber(Number(v), 2)}%`,
    },
    legend: {
      top: 4,
      textStyle: { color: "#B7BDC6", fontSize: 11 },
    },
    grid: { left: 46, right: 20, top: 38, bottom: 30 },
    xAxis: {
      type: "category",
      data: dates,
      axisLabel: AXIS_LABEL,
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    yAxis: {
      type: "value",
      axisLabel: { ...AXIS_LABEL, formatter: "{value}%" },
      splitLine: SPLIT_LINE,
    },
    series: [
      {
        name: "BI-Rate",
        type: "line",
        step: "end",
        lineStyle: { color: "#FCD535", width: 2.4 },
        itemStyle: { color: "#FCD535" },
        data: series.map((s) => s.biRate),
      },
      {
        name: "IHK Utama (YoY)",
        type: "line",
        smooth: true,
        lineStyle: { color: "#F6465D", width: 2 },
        itemStyle: { color: "#F6465D" },
        data: series.map((s) => s.cpiYoy),
      },
      {
        name: "Inflasi Inti (Core)",
        type: "line",
        smooth: true,
        lineStyle: { color: "#3861FB", width: 1.8, type: "dashed" },
        itemStyle: { color: "#3861FB" },
        data: series.map((s) => s.coreCpi),
      },
      {
        name: "Suku Bunga Riil (Fisher)",
        type: "bar",
        barMaxWidth: 14,
        itemStyle: { color: "rgba(14, 203, 129, 0.35)", borderColor: "#0ECB81", borderWidth: 1 },
        data: series.map((s) => s.realRate),
      },
    ],
  };
}

/**
 * 4. Yield Curve Visualization (SBN Current vs Prior Quarter vs US Treasury)
 */
export function buildYieldCurveOption(yieldCurve: {
  tenors: string[];
  indonesiaCurrent: number[];
  indonesiaPriorQuarter: number[];
  usTreasuryCurrent: number[];
}): echarts.EChartsOption {
  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "axis",
      valueFormatter: (v) => `${formatNumber(Number(v), 2)}%`,
    },
    legend: {
      top: 4,
      textStyle: { color: "#B7BDC6", fontSize: 11 },
    },
    grid: { left: 46, right: 20, top: 38, bottom: 30 },
    xAxis: {
      type: "category",
      data: yieldCurve.tenors,
      axisLabel: { color: "#B7BDC6", fontSize: 11 },
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    yAxis: {
      type: "value",
      min: 3.5,
      axisLabel: { ...AXIS_LABEL, formatter: "{value}%" },
      splitLine: SPLIT_LINE,
    },
    series: [
      {
        name: "SBN Indonesia (Terkini)",
        type: "line",
        smooth: true,
        symbolSize: 7,
        lineStyle: { color: "#FCD535", width: 2.5 },
        itemStyle: { color: "#FCD535" },
        data: yieldCurve.indonesiaCurrent,
      },
      {
        name: "SBN Indonesia (Kuartal Lalu)",
        type: "line",
        smooth: true,
        symbolSize: 5,
        lineStyle: { color: "#848E9C", width: 1.6, type: "dashed" },
        itemStyle: { color: "#848E9C" },
        data: yieldCurve.indonesiaPriorQuarter,
      },
      {
        name: "US Treasury (Terkini)",
        type: "line",
        smooth: true,
        symbolSize: 6,
        lineStyle: { color: "#3861FB", width: 2 },
        itemStyle: { color: "#3861FB" },
        data: yieldCurve.usTreasuryCurrent,
      },
    ],
  };
}

/**
 * 5. Economic Stress Heatmap (9 EWS Signals x 8 Quarters)
 */
export function buildEconomicStressHeatmapOption(
  signals: EwsSignalItem[],
  quarters: string[]
): echarts.EChartsOption {
  const yLabels = signals.map((s) =>
    s.nameId.length > 28 ? `${s.nameId.slice(0, 27)}…` : s.nameId
  );

  const data: Array<[number, number, number]> = [];
  signals.forEach((sig, yIdx) => {
    sig.trend8Q.forEach((score, xIdx) => {
      data.push([xIdx, yIdx, score]);
    });
  });

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      position: "top",
      formatter: (params: unknown) => {
        const p = params as { value: [number, number, number] };
        const sig = signals[p.value[1]];
        const q = quarters[p.value[0]];
        return `
          <div style="font-weight:600;margin-bottom:3px;">${sig?.nameId ?? ""}</div>
          <div>Periode: <b>${q}</b></div>
          <div>Skor Tekanan EWS: <b>${p.value[2]}/100</b></div>
        `;
      },
    },
    grid: { left: 190, right: 64, top: 16, bottom: 32 },
    xAxis: {
      type: "category",
      data: quarters,
      axisLabel: { color: "#B7BDC6", fontSize: 10 },
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    yAxis: {
      type: "category",
      data: yLabels,
      axisLabel: { color: "#B7BDC6", fontSize: 10 },
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    visualMap: {
      min: 10,
      max: 90,
      calculable: false,
      orient: "vertical",
      right: 6,
      top: "center",
      itemWidth: 10,
      itemHeight: 140,
      textStyle: { color: "#848E9C", fontSize: 10 },
      inRange: {
        color: ["#163B2C", "#0ECB81", "#F0B90B", "#E67E22", "#F6465D"],
      },
    },
    series: [
      {
        name: "EWS Stress Score",
        type: "heatmap",
        data,
        label: {
          show: true,
          color: "#0B0E11",
          fontSize: 10,
          fontFamily: "IBM Plex Mono, monospace",
          fontWeight: 600,
        },
        itemStyle: {
          borderColor: "#0B0E11",
          borderWidth: 2,
          borderRadius: 3,
        },
      },
    ],
  };
}

/**
 * 6. Crisis Probability Timeline (Historical OOS + P10/P50/P90 Fan Chart)
 */
export function buildCrisisProbabilityTimelineOption(
  assessment: CrisisProbabilityAssessment
): echarts.EChartsOption {
  const periods = assessment.timelineSeries.map((t) => t.period);
  const actual = assessment.timelineSeries.map((t) => t.actualHistoricalProb);
  const p50 = assessment.timelineSeries.map((t) => t.p50Forecast);
  const p10 = assessment.timelineSeries.map((t) => t.p10Forecast);
  const p90 = assessment.timelineSeries.map((t) => t.p90Forecast);
  const threshold = assessment.timelineSeries.map((t) => t.crisisThreshold);

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "axis",
      valueFormatter: (v) => (v == null ? "—" : `${formatNumber(Number(v), 1)}%`),
    },
    legend: {
      top: 4,
      textStyle: { color: "#B7BDC6", fontSize: 11 },
    },
    grid: { left: 46, right: 20, top: 38, bottom: 32 },
    xAxis: {
      type: "category",
      data: periods,
      axisLabel: AXIS_LABEL,
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    yAxis: {
      type: "value",
      min: 0,
      max: 100,
      axisLabel: { ...AXIS_LABEL, formatter: "{value}%" },
      splitLine: SPLIT_LINE,
    },
    series: [
      {
        name: "Historis Terkalibrasi (OOS)",
        type: "line",
        smooth: true,
        lineStyle: { color: "#3861FB", width: 2.2 },
        itemStyle: { color: "#3861FB" },
        data: actual,
      },
      {
        name: "Proyeksi Median (P50)",
        type: "line",
        smooth: true,
        lineStyle: { color: "#FCD535", width: 2.5 },
        itemStyle: { color: "#FCD535" },
        data: p50,
      },
      {
        name: "Batas Atas Risiko (P90)",
        type: "line",
        smooth: true,
        lineStyle: { color: "#F6465D", width: 1.5, type: "dashed" },
        itemStyle: { color: "#F6465D" },
        data: p90,
      },
      {
        name: "Batas Bawah (P10)",
        type: "line",
        smooth: true,
        lineStyle: { color: "#0ECB81", width: 1.5, type: "dashed" },
        itemStyle: { color: "#0ECB81" },
        data: p10,
      },
      {
        name: "Ambang Siaga (35%)",
        type: "line",
        symbol: "none",
        lineStyle: { color: "#F6465D", width: 1.2, type: "dotted" },
        data: threshold,
      },
    ],
  };
}

/**
 * 6b. Crisis Probability Contributing Variables (Horizontal Contribution Bar)
 */
export function buildCrisisContributionBarOption(
  assessment: CrisisProbabilityAssessment
): echarts.EChartsOption {
  const vars = [...assessment.contributingVariables].reverse();
  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params: unknown) => {
        const arr = params as Array<{ dataIndex: number }>;
        const item = vars[arr[0]?.dataIndex ?? 0];
        if (!item) return "";
        return `
          <div style="font-weight:600;margin-bottom:3px;">${item.variable}</div>
          <div>Nilai Saat Ini: <b>${item.currentValueLabel}</b></div>
          <div>Kontribusi Probabilitas: <b>${item.contributionPp > 0 ? "+" : ""}${formatNumber(item.contributionPp, 1)} pp</b></div>
        `;
      },
    },
    grid: { left: 170, right: 24, top: 14, bottom: 28 },
    xAxis: {
      type: "value",
      axisLabel: { ...AXIS_LABEL, formatter: "{value} pp" },
      splitLine: SPLIT_LINE,
    },
    yAxis: {
      type: "category",
      data: vars.map((v) => v.variable),
      axisLabel: { color: "#B7BDC6", fontSize: 10 },
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    series: [
      {
        name: "Kontribusi (pp)",
        type: "bar",
        barMaxWidth: 16,
        data: vars.map((v) => ({
          value: v.contributionPp,
          itemStyle: {
            color: v.direction === "risk_increasing" ? "#F6465D" : "#0ECB81",
            borderRadius: v.contributionPp >= 0 ? [0, 3, 3, 0] : [3, 0, 0, 3],
          },
        })),
      },
    ],
  };
}

/**
 * 7. Policy Impact Transmission Diagram (Sankey Flow)
 */
export function buildPolicyTransmissionDiagramOption(
  flows: Array<{ source: string; target: string; value: number }>
): echarts.EChartsOption {
  const nodeNames = Array.from(new Set(flows.flatMap((f) => [f.source, f.target])));
  const palette = ["#FCD535", "#3861FB", "#0ECB81", "#F0B90B", "#F6465D", "#22D3EE", "#A78BFA"];

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "item",
      formatter: (params: unknown) => {
        const p = params as { data?: { source?: string; target?: string; value?: number; name?: string } };
        if (p.data?.source && p.data?.target) {
          return `<div><b>${p.data.source}</b> → <b>${p.data.target}</b></div><div>Bobot Transmisi Relatif: <b>${p.data.value}</b></div>`;
        }
        return `<div><b>${p.data?.name ?? ""}</b></div>`;
      },
    },
    series: [
      {
        type: "sankey",
        left: 16,
        right: 170,
        top: 16,
        bottom: 16,
        nodeWidth: 14,
        nodeGap: 14,
        emphasis: { focus: "adjacency" },
        label: {
          color: "#EAECEF",
          fontSize: 11,
        },
        lineStyle: {
          color: "gradient",
          curveness: 0.45,
          opacity: 0.45,
        },
        data: nodeNames.map((name, idx) => ({
          name,
          itemStyle: { color: palette[idx % palette.length], borderColor: "#0B0E11" },
        })),
        links: flows,
      },
    ],
  };
}

/**
 * 8. Sentiment Trend Chart (12M Composite Economic Sentiment Index)
 */
export function buildSentimentTrendOption(
  series: NarrativeDivergencePoint[]
): echarts.EChartsOption {
  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "axis",
      valueFormatter: (v) => `${formatNumber(Number(v), 1)} / 100`,
    },
    grid: { left: 44, right: 20, top: 24, bottom: 30 },
    xAxis: {
      type: "category",
      data: series.map((s) => s.period),
      axisLabel: AXIS_LABEL,
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    yAxis: {
      type: "value",
      min: 30,
      max: 80,
      axisLabel: AXIS_LABEL,
      splitLine: SPLIT_LINE,
    },
    series: [
      {
        name: "Indeks Sentimen Komposit",
        type: "line",
        smooth: true,
        lineStyle: { color: "#FCD535", width: 2.2 },
        itemStyle: { color: "#FCD535" },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(252, 213, 53, 0.25)" },
            { offset: 1, color: "rgba(252, 213, 53, 0.02)" },
          ]),
        },
        markLine: {
          silent: true,
          symbol: "none",
          lineStyle: { color: "#848E9C", type: "dashed" },
          label: { color: "#848E9C", formatter: "Netral (50)", fontSize: 10 },
          data: [{ yAxis: 50 }],
        },
        data: series.map((s) => s.sentimentComposite),
      },
    ],
  };
}

/**
 * 9. Narrative Divergence Chart (Market Narrative vs Actual Data Surprise vs Model Expectations)
 */
export function buildNarrativeDivergenceOption(
  series: NarrativeDivergencePoint[]
): echarts.EChartsOption {
  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "axis",
      valueFormatter: (v) => `${Number(v) > 0 ? "+" : ""}${formatNumber(Number(v), 1)}`,
    },
    legend: {
      top: 4,
      textStyle: { color: "#B7BDC6", fontSize: 11 },
    },
    grid: { left: 46, right: 20, top: 38, bottom: 30 },
    xAxis: {
      type: "category",
      data: series.map((s) => s.period),
      axisLabel: AXIS_LABEL,
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    yAxis: {
      type: "value",
      min: -45,
      max: 45,
      axisLabel: AXIS_LABEL,
      splitLine: SPLIT_LINE,
    },
    series: [
      {
        name: "Gap Divergensi (Narasi − Aktual)",
        type: "bar",
        barMaxWidth: 16,
        data: series.map((s) => ({
          value: s.divergenceGap,
          itemStyle: {
            color:
              s.divergenceGap <= -20
                ? "rgba(246, 70, 93, 0.45)"
                : s.divergenceGap >= 20
                ? "rgba(240, 185, 11, 0.45)"
                : "rgba(132, 142, 156, 0.3)",
            borderColor:
              s.divergenceGap <= -20
                ? "#F6465D"
                : s.divergenceGap >= 20
                ? "#F0B90B"
                : "#848E9C",
            borderWidth: 1,
          },
        })),
      },
      {
        name: "Narasi Pasar (Media & Analis)",
        type: "line",
        smooth: true,
        lineStyle: { color: "#F6465D", width: 2.2 },
        itemStyle: { color: "#F6465D" },
        data: series.map((s) => s.marketNarrativeIndex),
      },
      {
        name: "Kejutan Data Makro Aktual",
        type: "line",
        smooth: true,
        lineStyle: { color: "#0ECB81", width: 2.2 },
        itemStyle: { color: "#0ECB81" },
        data: series.map((s) => s.actualDataSurpriseIndex),
      },
      {
        name: "Ekspektasi Model Ekonometrika",
        type: "line",
        smooth: true,
        lineStyle: { color: "#3861FB", width: 1.8, type: "dashed" },
        itemStyle: { color: "#3861FB" },
        data: series.map((s) => s.modelExpectationIndex),
      },
    ],
  };
}

/**
 * 10. Country Macro Comparison Radar Chart (Indonesia vs Regional & Global Peers)
 */
export function buildCountryMacroRadarOption(
  peers: Array<{ country: string; radar: number[] }>
): echarts.EChartsOption {
  const colors = ["#FCD535", "#0ECB81", "#3861FB", "#F6465D", "#A78BFA", "#848E9C"];
  const selectedPeers = peers.slice(0, 4);

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TOOLTIP_BASE,
      trigger: "item",
    },
    legend: {
      bottom: 0,
      textStyle: { color: "#B7BDC6", fontSize: 11 },
    },
    radar: {
      radius: "62%",
      center: ["50%", "45%"],
      indicator: [
        { name: "Pertumbuhan", max: 100 },
        { name: "Stabilitas Harga", max: 100 },
        { name: "Bantalan Moneter", max: 100 },
        { name: "Ketahanan Eksternal", max: 100 },
        { name: "Disiplin Fiskal", max: 100 },
        { name: "Stabilitas Keuangan", max: 100 },
      ],
      axisName: { color: "#B7BDC6", fontSize: 10 },
      splitArea: { areaStyle: { color: ["rgba(30, 35, 41, 0.35)", "rgba(11, 14, 17, 0.35)"] } },
      splitLine: { lineStyle: { color: "#2B3139" } },
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    series: [
      {
        name: "Perbandingan Makro Lintas Negara",
        type: "radar",
        data: selectedPeers.map((p, idx) => ({
          name: p.country,
          value: p.radar,
          lineStyle: { color: colors[idx % colors.length], width: idx === 0 ? 2.4 : 1.5 },
          itemStyle: { color: colors[idx % colors.length] },
          areaStyle: { color: idx === 0 ? "rgba(252, 213, 53, 0.16)" : "transparent" },
        })),
      },
    ],
  };
}
