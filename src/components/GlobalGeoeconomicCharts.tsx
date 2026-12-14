import * as echarts from "echarts";
import { TERMINAL_CHART_BASE } from "./ChartContainer";
import type {
  CommoditySankeyFlow,
  CountryGeoeconomicProfile,
  DigitalTwinSimulationResult,
  SupplyChainVulnerabilityNode,
  TradeNetworkEdge,
  TradeNetworkNode,
  TradeRouteChokepoint,
} from "../engines/globalGeoeconomicEngine";
import { formatNumber } from "../lib/formatters";

// 100% offline simplified world continental GeoJSON so geo maps render cleanly in web & Electron .exe
const WORLD_OFFLINE_GEOJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "North America" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-168, 66], [-140, 70], [-95, 70], [-60, 52], [-66, 44], [-75, 35],
            [-81, 25], [-97, 26], [-90, 16], [-78, 8], [-86, 12], [-105, 20],
            [-117, 32], [-125, 49], [-152, 60], [-168, 66],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: { name: "South America" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-78, 9], [-62, 10], [-50, 2], [-35, -6], [-40, -22], [-53, -34],
            [-68, -54], [-75, -46], [-71, -18], [-81, -4], [-78, 9],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: { name: "Europe" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-10, 36], [-9, 43], [-2, 48], [6, 54], [10, 58], [26, 70],
            [42, 66], [42, 47], [29, 41], [23, 37], [15, 38], [5, 43], [-10, 36],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: { name: "Africa" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-17, 15], [-6, 35], [10, 37], [32, 31], [43, 12], [51, 11],
            [40, -10], [33, -26], [19, -35], [12, -16], [9, 4], [-8, 5], [-17, 15],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: { name: "Asia" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [35, 42], [43, 47], [60, 68], [135, 70], [170, 66], [142, 46],
            [130, 35], [122, 31], [116, 22], [108, 12], [102, 2], [96, 16],
            [88, 22], [78, 8], [68, 24], [56, 25], [48, 29], [36, 36], [35, 42],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: { name: "Arabian Peninsula" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [35, 29], [48, 30], [59, 22], [52, 15], [43, 13], [35, 29],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: { name: "Indonesia Archipelago" },
      geometry: {
        type: "MultiPolygon",
        coordinates: [
          [[[95, 5], [104, -1], [106, -6], [101, -4], [95, 5]]],
          [[[106, -6], [114, -8], [115, -7], [106, -6]]],
          [[[109, 2], [118, 4], [118, -3], [110, -3], [109, 2]]],
          [[[119, 1], [125, 1], [122, -5], [119, -4], [119, 1]]],
          [[[131, -1], [141, -3], [140, -8], [133, -4], [131, -1]]],
        ],
      },
    },
    {
      type: "Feature",
      properties: { name: "Japan" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [[130, 31], [136, 34], [141, 38], [145, 44], [140, 42], [135, 36], [130, 31]],
        ],
      },
    },
    {
      type: "Feature",
      properties: { name: "Australia" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [114, -22], [129, -12], [142, -11], [153, -26], [149, -37],
            [138, -35], [115, -34], [114, -22],
          ],
        ],
      },
    },
  ],
};

let worldMapRegistered = false;
export function ensureWorldMapRegistered(): void {
  if (worldMapRegistered) return;
  echarts.registerMap("world_offline_v1", WORLD_OFFLINE_GEOJSON as never);
  worldMapRegistered = true;
}

// 1. Global Geopolitical Risk Map
export function buildGeopoliticalRiskMapOption(
  countries: CountryGeoeconomicProfile[],
  chokepoints: TradeRouteChokepoint[]
): echarts.EChartsCoreOption {
  ensureWorldMapRegistered();

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TERMINAL_CHART_BASE.tooltip,
      trigger: "item",
      formatter: (params: any) => {
        if (params.seriesName === "Chokepoint Maritim") {
          const cp = params.data.raw as TradeRouteChokepoint;
          return [
            `<div style="font-weight:700;color:#FCD535;margin-bottom:4px">${cp.name}</div>`,
            `Kerentanan Rute: <b>${cp.vulnerabilityScore}/100</b>`,
            `Relevansi Dagang IDN: <b>${cp.indonesiaTradeRelevancePct}%</b>`,
            `Pangsa Minyak Laut Global: <b>${cp.globalOilSharePct}%</b>`,
            `Estimasi Reroute: <b>+${cp.avgRerouteDays} hari</b> · Surcharge <b>+${cp.freightSurchargeEstimatePct}%</b>`,
          ].join("<br/>");
        }
        const c = params.data.raw as CountryGeoeconomicProfile;
        return [
          `<div style="font-weight:700;color:#FFFFFF;margin-bottom:4px">${c.nameId} (${c.iso3})</div>`,
          `Skor Risiko Geopolitik: <b>${formatNumber(c.geopoliticalRiskScore, 1)}/100</b>`,
          `Geopolitical Contagion Index: <b>${formatNumber(c.gciScore, 1)} ± ${formatNumber(c.gciUncertaintyPlusMinus, 1)}</b> (${c.gciCategory})`,
          `HHI Konsentrasi Dagang: <b>${c.tradeConcentrationHhi.toLocaleString("id-ID")}</b>`,
          `Ketergantungan Impor / Ekspor: <b>${formatNumber(c.importDependencyPct, 1)}% / ${formatNumber(c.exportDependencyPct, 1)}%</b>`,
        ].join("<br/>");
      },
    },
    legend: {
      top: 4,
      left: 8,
      textStyle: { color: "#929AA5", fontSize: 11 },
    },
    geo: {
      map: "world_offline_v1",
      roam: true,
      zoom: 1.18,
      center: [45, 16],
      itemStyle: {
        areaColor: "#161B22",
        borderColor: "#2B3139",
        borderWidth: 1,
      },
      emphasis: {
        itemStyle: { areaColor: "#232931" },
        label: { show: false },
      },
    },
    series: [
      {
        name: "Eksposur Negara (GCI)",
        type: "scatter",
        coordinateSystem: "geo",
        symbolSize: (val: number[]) => Math.max(12, Math.min(30, (val[2] ?? 50) * 0.34)),
        label: {
          show: true,
          formatter: (p: any) => p.data.iso3,
          position: "top",
          color: "#EAECEF",
          fontSize: 10,
          fontFamily: "IBM Plex Mono",
        },
        data: countries.map((c) => ({
          name: c.nameId,
          iso3: c.iso3,
          value: [c.lon, c.lat, c.gciScore],
          raw: c,
          itemStyle: {
            color:
              c.gciScore >= 75
                ? "#F6465D"
                : c.gciScore >= 60
                ? "#FCD535"
                : c.gciScore >= 45
                ? "#3B82F6"
                : "#0ECB81",
            borderColor: "#0B0E11",
            borderWidth: 1.5,
          },
        })),
      },
      {
        name: "Chokepoint Maritim",
        type: "scatter",
        coordinateSystem: "geo",
        symbol: "diamond",
        symbolSize: (val: number[]) => Math.max(11, (val[2] ?? 60) * 0.2),
        data: chokepoints.map((cp) => ({
          name: cp.name,
          value: [cp.lon, cp.lat, cp.vulnerabilityScore],
          raw: cp,
          itemStyle: {
            color: "#F6465D",
            borderColor: "#FCD535",
            borderWidth: 1.5,
          },
        })),
      },
    ],
  };
}

// 2. Country Dependency Heatmap
export function buildCountryDependencyHeatmapOption(
  countries: CountryGeoeconomicProfile[]
): echarts.EChartsCoreOption {
  const channels = ["Perdagangan", "Energi", "Mineral", "Pangan/Agri", "Semikonduktor", "Keuangan USD"];
  const countryNames = countries.map((c) => `${c.iso3} · ${c.nameId}`);
  const data: Array<[number, number, number]> = [];

  countries.forEach((c, yIdx) => {
    const vec = [
      c.dependencyVector.trade,
      c.dependencyVector.energy,
      c.dependencyVector.minerals,
      c.dependencyVector.foodAgri,
      c.dependencyVector.semiconductors,
      c.dependencyVector.financialUsd,
    ];
    vec.forEach((v, xIdx) => {
      data.push([xIdx, yIdx, v]);
    });
  });

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TERMINAL_CHART_BASE.tooltip,
      trigger: "item",
      formatter: (p: any) => {
        const [x, y, val] = p.value as [number, number, number];
        return `<b>${countryNames[y]}</b><br/>Kanal: ${channels[x]}<br/>Intensitas Ketergantungan: <b>${val}/100</b>`;
      },
    },
    grid: { top: 18, left: 122, right: 24, bottom: 56 },
    xAxis: {
      type: "category",
      data: channels,
      axisLabel: { color: "#929AA5", fontSize: 11 },
      axisLine: { lineStyle: { color: "#2B3139" } },
      splitArea: { show: false },
    },
    yAxis: {
      type: "category",
      data: countryNames,
      axisLabel: { color: "#EAECEF", fontSize: 11, fontFamily: "IBM Plex Mono" },
      axisLine: { lineStyle: { color: "#2B3139" } },
      splitArea: { show: false },
    },
    visualMap: {
      min: 25,
      max: 96,
      calculable: false,
      orient: "horizontal",
      left: "center",
      bottom: 4,
      text: ["Kritis (96)", "Rendah (25)"],
      textStyle: { color: "#929AA5", fontSize: 10 },
      inRange: {
        color: ["#16262E", "#2DBDB6", "#FCD535", "#F6465D"],
      },
    },
    series: [
      {
        name: "Ketergantungan Struktural",
        type: "heatmap",
        data,
        label: {
          show: true,
          color: "#0B0E11",
          fontWeight: 700,
          fontSize: 10.5,
          fontFamily: "IBM Plex Mono",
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

// 3. Global Trade Network Graph
export function buildTradeNetworkGraphOption(
  nodes: TradeNetworkNode[],
  edges: TradeNetworkEdge[],
  layout: "force" | "circular" = "circular"
): echarts.EChartsCoreOption {
  const categories = [
    { name: "Negara", itemStyle: { color: "#FCD535" } },
    { name: "Kawasan", itemStyle: { color: "#3B82F6" } },
    { name: "Komoditas", itemStyle: { color: "#0ECB81" } },
    { name: "Industri", itemStyle: { color: "#F6465D" } },
  ];
  const typeToCat: Record<TradeNetworkNode["nodeType"], number> = {
    country: 0,
    region: 1,
    commodity: 2,
    industry: 3,
  };
  const edgeColors: Record<TradeNetworkEdge["edgeType"], string> = {
    export: "#0ECB81",
    import: "#3B82F6",
    supplier_dependency: "#F6465D",
    strategic_trade: "#FCD535",
  };

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TERMINAL_CHART_BASE.tooltip,
      trigger: "item",
      formatter: (params: any) => {
        if (params.dataType === "edge") {
          const e = params.data.raw as TradeNetworkEdge;
          return [
            `<b>${e.source} → ${e.target}</b>`,
            `Tipe Relasi: <b>${e.edgeType.replace("_", " ")}</b>`,
            `Pangsa Struktural: <b>${e.sharePct}%</b>`,
            e.label,
          ].join("<br/>");
        }
        const n = params.data.raw as TradeNetworkNode;
        return `<b>${n.name}</b><br/>Kategori: ${n.nodeType}<br/>Skor Risiko Transmisi: <b>${n.riskScore}/100</b>`;
      },
    },
    legend: {
      top: 4,
      textStyle: { color: "#929AA5", fontSize: 11 },
    },
    series: [
      {
        name: "Jaringan Perdagangan Global",
        type: "graph",
        layout,
        roam: true,
        draggable: true,
        top: 38,
        bottom: 16,
        circular: { rotateLabel: true },
        force: {
          repulsion: 260,
          edgeLength: [65, 130],
        },
        categories,
        edgeSymbol: ["none", "arrow"],
        edgeSymbolSize: [4, 8],
        emphasis: {
          focus: "adjacency",
          lineStyle: { width: 3.5 },
        },
        label: {
          show: true,
          position: "right",
          color: "#EAECEF",
          fontSize: 10.5,
        },
        data: nodes.map((n) => ({
          id: n.id,
          name: n.name,
          value: n.riskScore,
          symbolSize: Math.max(16, Math.min(34, n.value * 0.44)),
          category: typeToCat[n.nodeType],
          raw: n,
        })),
        links: edges.map((e) => ({
          source: e.source,
          target: e.target,
          value: e.sharePct,
          raw: e,
          lineStyle: {
            color: edgeColors[e.edgeType],
            width: Math.max(1.2, Math.min(4, e.weight / 9)),
            opacity: 0.72,
            curveness: 0.16,
          },
        })),
      },
    ],
  };
}

// 4. Commodity Flow Sankey Diagram
export function buildCommoditySankeyOption(
  flows: CommoditySankeyFlow[]
): echarts.EChartsCoreOption {
  const nodeNames = Array.from(
    new Set(flows.flatMap((f) => [f.source, f.target]))
  );
  const palette = ["#FCD535", "#0ECB81", "#3B82F6", "#2DBDB6", "#F6465D", "#929AA5"];

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TERMINAL_CHART_BASE.tooltip,
      trigger: "item",
      formatter: (params: any) => {
        if (params.dataType === "edge") {
          return `<b>${params.data.source} → ${params.data.target}</b><br/>Arus Referensi: <b>USD ${params.data.value} Miliar</b><br/><span style="color:#929AA5">Basis: UN Comtrade / WTO Institutional Reference</span>`;
        }
        return `<b>${params.name}</b><br/>Total Arus Terhubung: <b>USD ${params.value} Miliar</b>`;
      },
    },
    series: [
      {
        type: "sankey",
        left: 12,
        right: 150,
        top: 14,
        bottom: 14,
        nodeWidth: 14,
        nodeGap: 12,
        emphasis: { focus: "adjacency" },
        lineStyle: { color: "gradient", curveness: 0.45, opacity: 0.42 },
        label: { color: "#EAECEF", fontSize: 11 },
        data: nodeNames.map((name, i) => ({
          name,
          itemStyle: { color: palette[i % palette.length], borderColor: "#0B0E11" },
        })),
        links: flows.map((f) => ({
          source: f.source,
          target: f.target,
          value: f.value,
        })),
      },
    ],
  };
}

// 5A. Supply Chain Vulnerability Matrix (Scatter Quadrant)
export function buildSupplyChainMatrixOption(
  items: SupplyChainVulnerabilityNode[]
): echarts.EChartsCoreOption {
  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TERMINAL_CHART_BASE.tooltip,
      trigger: "item",
      formatter: (params: any) => {
        const item = params.data.raw as SupplyChainVulnerabilityNode;
        return [
          `<div style="font-weight:700;color:#FFFFFF;margin-bottom:4px">${item.commodityOrInput}</div>`,
          `Sektor: ${item.sector}`,
          `HHI Konsentrasi Pemasok: <b>${item.supplierHhi.toLocaleString("id-ID")}</b>`,
          `Kerentanan Rute Maritim: <b>${item.routeVulnerability}/100</b>`,
          `Risiko Substitusi: <b>${item.substitutabilityRisk}/100</b>`,
          `Eksposur Global Tahunan: <b>USD ${item.annualExposureUsdBn} Miliar</b>`,
          `Posisi Indonesia: <b>${item.indonesiaPosition}</b>`,
        ].join("<br/>");
      },
    },
    grid: { top: 26, left: 54, right: 24, bottom: 44, containLabel: true },
    xAxis: {
      type: "value",
      name: "HHI Konsentrasi Pemasok (0–10.000)",
      nameLocation: "middle",
      nameGap: 28,
      nameTextStyle: { color: "#929AA5", fontSize: 11 },
      min: 1400,
      max: 4600,
      axisLabel: { color: "#929AA5", fontSize: 11, fontFamily: "IBM Plex Mono" },
      splitLine: { lineStyle: { color: "#2B3139", type: "dashed" } },
    },
    yAxis: {
      type: "value",
      name: "Kerentanan Rute (0–100)",
      nameTextStyle: { color: "#929AA5", fontSize: 11 },
      min: 48,
      max: 92,
      axisLabel: { color: "#929AA5", fontSize: 11, fontFamily: "IBM Plex Mono" },
      splitLine: { lineStyle: { color: "#2B3139", type: "dashed" } },
    },
    series: [
      {
        name: "Kerentanan Rantai Pasok",
        type: "scatter",
        symbolSize: (val: number[]) => Math.max(18, Math.min(48, Math.sqrt(val[2] ?? 100) * 1.2)),
        label: {
          show: true,
          position: "top",
          formatter: (p: any) => p.data.shortName,
          color: "#EAECEF",
          fontSize: 10.5,
        },
        markLine: {
          silent: true,
          symbol: "none",
          lineStyle: { color: "#474D57", type: "dashed" },
          data: [
            { xAxis: 2500, label: { formatter: "HHI Kritis 2.500", color: "#FCD535", fontSize: 10 } },
            { yAxis: 70, label: { formatter: "Rute Tinggi 70", color: "#F6465D", fontSize: 10 } },
          ],
        },
        data: items.map((item) => ({
          shortName: item.commodityOrInput.split(" & ")[0],
          value: [item.supplierHhi, item.routeVulnerability, item.annualExposureUsdBn],
          raw: item,
          itemStyle: {
            color:
              item.riskTier === "Critical"
                ? "#F6465D"
                : item.riskTier === "High"
                ? "#FCD535"
                : "#0ECB81",
            opacity: 0.85,
            borderColor: "#0B0E11",
            borderWidth: 1.5,
          },
        })),
      },
    ],
  };
}

// 5B. Exposure Distribution Treemap
export function buildExposureTreemapOption(
  items: SupplyChainVulnerabilityNode[]
): echarts.EChartsCoreOption {
  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TERMINAL_CHART_BASE.tooltip,
      trigger: "item",
      formatter: (p: any) => {
        const raw = p.data.raw as SupplyChainVulnerabilityNode | undefined;
        if (!raw) return p.name;
        return `<b>${raw.commodityOrInput}</b><br/>Eksposur Global: <b>USD ${raw.annualExposureUsdBn} Miliar</b><br/>HHI: <b>${raw.supplierHhi.toLocaleString("id-ID")}</b> · Tier: <b>${raw.riskTier}</b>`;
      },
    },
    series: [
      {
        type: "treemap",
        roam: false,
        breadcrumb: { show: false },
        label: {
          show: true,
          formatter: (p: any) => `${p.name}\nUSD ${p.value}M`,
          color: "#0B0E11",
          fontWeight: 700,
          fontSize: 11,
        },
        itemStyle: {
          borderColor: "#0B0E11",
          borderWidth: 2,
          gapWidth: 2,
        },
        data: items.map((item) => ({
          name: item.commodityOrInput,
          value: item.annualExposureUsdBn,
          raw: item,
          itemStyle: {
            color:
              item.riskTier === "Critical"
                ? "#F6465D"
                : item.riskTier === "High"
                ? "#FCD535"
                : "#0ECB81",
          },
        })),
      },
    ],
  };
}

// 6. Geopolitical Contagion Index (GCI) Historical Line Chart
export function buildGciTrajectoryOption(
  history: Array<{
    quarter: string;
    globalAvg: number;
    indonesia: number;
    china: number;
    taiwan: number;
    usa: number;
  }>
): echarts.EChartsCoreOption {
  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TERMINAL_CHART_BASE.tooltip,
      trigger: "axis",
      valueFormatter: (v: unknown) => `${formatNumber(Number(v), 1)} / 100`,
    },
    legend: {
      top: 0,
      textStyle: { color: "#929AA5", fontSize: 11 },
    },
    grid: { top: 38, left: 44, right: 20, bottom: 28, containLabel: true },
    xAxis: {
      type: "category",
      data: history.map((h) => h.quarter),
      axisLabel: { color: "#929AA5", fontSize: 10.5, fontFamily: "IBM Plex Mono" },
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    yAxis: {
      type: "value",
      min: 40,
      max: 92,
      axisLabel: { color: "#929AA5", fontSize: 11, fontFamily: "IBM Plex Mono" },
      splitLine: { lineStyle: { color: "#2B3139", type: "dashed" } },
    },
    series: [
      {
        name: "Indonesia (IDN)",
        type: "line",
        smooth: 0.25,
        data: history.map((h) => h.indonesia),
        lineStyle: { color: "#FCD535", width: 3 },
        itemStyle: { color: "#FCD535" },
      },
      {
        name: "Rata-rata Global (10 Ekonomi)",
        type: "line",
        smooth: 0.25,
        data: history.map((h) => h.globalAvg),
        lineStyle: { color: "#2DBDB6", width: 2, type: "dashed" },
        itemStyle: { color: "#2DBDB6" },
      },
      {
        name: "Taiwan (TWN)",
        type: "line",
        smooth: 0.25,
        data: history.map((h) => h.taiwan),
        lineStyle: { color: "#F6465D", width: 2 },
        itemStyle: { color: "#F6465D" },
      },
      {
        name: "Tiongkok (CHN)",
        type: "line",
        smooth: 0.25,
        data: history.map((h) => h.china),
        lineStyle: { color: "#3B82F6", width: 2 },
        itemStyle: { color: "#3B82F6" },
      },
      {
        name: "Amerika Serikat (USA)",
        type: "line",
        smooth: 0.25,
        data: history.map((h) => h.usa),
        lineStyle: { color: "#0ECB81", width: 2 },
        itemStyle: { color: "#0ECB81" },
      },
    ],
  };
}

// 7. Climate Economic Risk Map
export function buildClimateEconomicRiskMapOption(
  rows: Array<{
    iso3: string;
    nameId: string;
    region: string;
    lon: number;
    lat: number;
    climateRiskScore: number;
    extremeWeatherSeverity: number;
    agriculturalOutputImpactPct: number;
    foodPricePassThroughPct: number;
    energySupplyVulnerability: number;
    industrialProductivityRiskPct: number;
    insuranceExposureUsdBn: number;
    estimatedGdpDragPct: number;
  }>
): echarts.EChartsCoreOption {
  ensureWorldMapRegistered();

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TERMINAL_CHART_BASE.tooltip,
      trigger: "item",
      formatter: (params: any) => {
        const r = params.data.raw;
        return [
          `<div style="font-weight:700;color:#FFFFFF;margin-bottom:4px">${r.nameId} (${r.iso3}) — Risiko Iklim</div>`,
          `Skor Risiko Iklim Ekonomi: <b>${r.climateRiskScore}/100</b>`,
          `Cuaca Ekstrem: <b>${r.extremeWeatherSeverity}/100</b>`,
          `Dampak Output Agrikultur: <b>${formatNumber(r.agriculturalOutputImpactPct, 1)}%</b>`,
          `Pass-Through Harga Pangan: <b>+${formatNumber(r.foodPricePassThroughPct, 1)}%</b>`,
          `Eksposur Asuransi: <b>USD ${formatNumber(r.insuranceExposureUsdBn, 1)} Miliar</b>`,
          `Estimasi Drag PDB: <b>${formatNumber(r.estimatedGdpDragPct, 2)}%</b> (Estimasi Model)`,
        ].join("<br/>");
      },
    },
    geo: {
      map: "world_offline_v1",
      roam: true,
      zoom: 1.18,
      center: [55, 14],
      itemStyle: {
        areaColor: "#161B22",
        borderColor: "#2B3139",
        borderWidth: 1,
      },
      emphasis: {
        itemStyle: { areaColor: "#232931" },
        label: { show: false },
      },
    },
    series: [
      {
        name: "Climate Economic Risk",
        type: "scatter",
        coordinateSystem: "geo",
        symbolSize: (val: number[]) => Math.max(14, Math.min(34, (val[2] ?? 50) * 0.4)),
        label: {
          show: true,
          formatter: (p: any) => `${p.data.iso3} (${p.data.value[2]})`,
          position: "top",
          color: "#EAECEF",
          fontSize: 10,
          fontFamily: "IBM Plex Mono",
        },
        data: rows.map((r) => ({
          name: r.nameId,
          iso3: r.iso3,
          value: [r.lon, r.lat, r.climateRiskScore],
          raw: r,
          itemStyle: {
            color:
              r.climateRiskScore >= 75
                ? "#F6465D"
                : r.climateRiskScore >= 65
                ? "#FCD535"
                : "#2DBDB6",
            borderColor: "#0B0E11",
            borderWidth: 1.5,
          },
        })),
      },
    ],
  };
}

// 8. Supply Chain Digital Twin Scenario Fan Chart (Explicitly Model-Based Scenario)
export function buildDigitalTwinFanChartOption(
  sim: DigitalTwinSimulationResult
): echarts.EChartsCoreOption {
  const quarters = sim.fanChartQuarters.map((q) => q.quarter);
  const p90 = sim.fanChartQuarters.map((q) => q.p90SevereTail);
  const bandSpan = sim.fanChartQuarters.map((q) =>
    Number((q.p10Optimistic - q.p90SevereTail).toFixed(2))
  );

  return {
    ...TERMINAL_CHART_BASE,
    tooltip: {
      ...TERMINAL_CHART_BASE.tooltip,
      trigger: "axis",
      formatter: (items: any[]) => {
        if (!Array.isArray(items) || items.length === 0) return "";
        const idx = items[0].dataIndex as number;
        const row = sim.fanChartQuarters[idx];
        return [
          `<div style="font-weight:700;color:#FCD535;margin-bottom:4px">${row.quarter} — ESTIMASI SKENARIO MODEL</div>`,
          `Baseline Pra-Guncangan: <b>100,0</b>`,
          `P10 Optimis (Pemulihan Cepat): <b>${formatNumber(row.p10Optimistic, 1)}</b>`,
          `P50 Median Skenario: <b>${formatNumber(row.p50MedianScenario, 1)}</b>`,
          `P90 Tail Stress: <b>${formatNumber(row.p90SevereTail, 1)}</b>`,
          `<span style="color:#929AA5;font-size:10px">Indeks Ketahanan Rantai Pasok (100 = normal · bukan data aktual)</span>`,
        ].join("<br/>");
      },
    },
    legend: {
      top: 0,
      data: ["Baseline (100)", "P10 Optimis (Model)", "P50 Median Skenario (Model)", "P90 Severe Tail (Model)"],
      textStyle: { color: "#929AA5", fontSize: 11 },
    },
    grid: { top: 38, left: 48, right: 20, bottom: 28, containLabel: true },
    xAxis: {
      type: "category",
      data: quarters,
      axisLabel: { color: "#929AA5", fontSize: 11, fontFamily: "IBM Plex Mono" },
      axisLine: { lineStyle: { color: "#2B3139" } },
    },
    yAxis: {
      type: "value",
      min: 35,
      max: 108,
      axisLabel: { color: "#929AA5", fontSize: 11, fontFamily: "IBM Plex Mono" },
      splitLine: { lineStyle: { color: "#2B3139", type: "dashed" } },
    },
    series: [
      {
        name: "Baseline (100)",
        type: "line",
        data: sim.fanChartQuarters.map((q) => q.baseIndex),
        symbol: "none",
        lineStyle: { color: "#848E9C", width: 1.5, type: "dotted" },
      },
      {
        name: "_fan_base",
        type: "line",
        stack: "fan_band",
        data: p90,
        symbol: "none",
        lineStyle: { opacity: 0 },
        areaStyle: { opacity: 0 },
        silent: true,
        tooltip: { show: false },
      },
      {
        name: "_fan_span",
        type: "line",
        stack: "fan_band",
        data: bandSpan,
        symbol: "none",
        lineStyle: { opacity: 0 },
        areaStyle: { color: "rgba(252, 213, 53, 0.16)" },
        silent: true,
        tooltip: { show: false },
      },
      {
        name: "P10 Optimis (Model)",
        type: "line",
        smooth: 0.25,
        data: sim.fanChartQuarters.map((q) => q.p10Optimistic),
        lineStyle: { color: "#0ECB81", width: 1.8, type: "dashed" },
        itemStyle: { color: "#0ECB81" },
      },
      {
        name: "P50 Median Skenario (Model)",
        type: "line",
        smooth: 0.25,
        data: sim.fanChartQuarters.map((q) => q.p50MedianScenario),
        lineStyle: { color: "#FCD535", width: 3 },
        itemStyle: { color: "#FCD535" },
      },
      {
        name: "P90 Severe Tail (Model)",
        type: "line",
        smooth: 0.25,
        data: sim.fanChartQuarters.map((q) => q.p90SevereTail),
        lineStyle: { color: "#F6465D", width: 2, type: "dashed" },
        itemStyle: { color: "#F6465D" },
      },
    ],
  };
}
