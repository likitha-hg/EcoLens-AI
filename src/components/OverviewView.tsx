import React, { useState } from 'react';
import { ScreenTab, LocationData, CitizenReport, SynthesizedIntelligence } from '../types';

interface OverviewViewProps {
  location: LocationData;
  reports: CitizenReport[];
  synthesizedAi: SynthesizedIntelligence;
  onNavigateTab: (tab: ScreenTab) => void;
  onOpenReportModal: () => void;
  onOpenLocationModal: () => void;
  onOpenShareModal: () => void;
  onOpenHistoricalModal: () => void;
  onAskAIQuestion: (question: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  location,
  reports,
  synthesizedAi,
  onNavigateTab,
  onOpenReportModal,
  onOpenLocationModal,
  onOpenShareModal,
  onOpenHistoricalModal,
  onAskAIQuestion
}) => {
  const [aiInputQuery, setAiInputQuery] = useState('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [inlineAiResponse, setInlineAiResponse] = useState<string | null>(null);
  const [hoveredTrendIndex, setHoveredTrendIndex] = useState<number | null>(null);

  // Dynamic Needle percentage along AQI spectrum bar (0 to 500 mapped to 0% to 100%)
  const needlePercent = Math.min(100, Math.max(5, (location.aqi / 300) * 100));

  const handleAnalyze = (queryText: string) => {
    const q = queryText.trim();
    if (!q) return;
    setAiAnalyzing(true);
    setInlineAiResponse(null);

    setTimeout(() => {
      setAiAnalyzing(false);
      if (q.toLowerCase().includes('run') || q.toLowerCase().includes('jog') || q.toLowerCase().includes('safe')) {
        setInlineAiResponse(
          `AI Analysis for ${location.city}: Moderate particulate concentration (${location.telemetry.pm25.value} µg/m³) makes morning high-intensity cardio suboptimal. Solar convection post 2:00 PM is projected to disperse ground smog by ~35%. Safe running window: 2:30 PM – 5:30 PM.`
        );
      } else if (q.toLowerCase().includes('pm2.5') || q.toLowerCase().includes('why')) {
        setInlineAiResponse(
          `AI Diagnostic: Primary particulate surge is driven by boundary-layer compression (${location.inversionLayer}) trapping ${location.primaryEmissionDriver}. Dispersion rate is restricted by low surface wind (${location.telemetry.windSpeed} km/h).`
        );
      } else if (q.toLowerCase().includes('rain') || q.toLowerCase().includes('weather')) {
        setInlineAiResponse(
          `Atmospheric Moisture Projection: Current barometric pressure is ${location.telemetry.barometric} hPa. Precipitation probability remains low (${location.telemetry.precipitation}) with potential evening convective cloud buildup.`
        );
      } else {
        setInlineAiResponse(
          `EcoLens Synthesized Intelligence: Ambient telemetry across ${location.activeStationsCount} monitoring nodes indicates ${location.condition.toLowerCase()} conditions. Inversion ceiling will lift as solar radiation peaks this afternoon.`
        );
      }
    }, 700);
  };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 flex flex-col gap-8 max-w-[1560px] mx-auto">
      {/* 1. Header Bar Within Page */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              Live Telemetry: Active
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-[14px] text-primary">verified</span>
              Data Freshness: {location.dataFreshness}%
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-[14px]">sensors</span>
              {location.activeStationsCount} Stations Reporting
            </span>
            <span className="font-body-sm text-body-sm text-outline hidden xl:inline">
              {location.lastUpdatedText}
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight mt-1 font-bold">
            Your Environment
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            Real-time atmospheric intelligence and contextual multi-sensor synthesis for the metropolitan canopy.
          </p>
        </div>

        {/* Quick Action Controls */}
        <div className="flex items-center gap-2 self-start lg:self-end">
          <button
            onClick={onOpenLocationModal}
            className="group flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface transition-all shadow-xs cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-primary text-[18px]">near_me</span>
            <span className="font-title-sm text-title-sm font-semibold">Switch City</span>
            <span className="text-outline text-label-sm font-label-sm uppercase bg-surface-container-lowest px-1.5 py-0.5 rounded font-mono">
              {location.shortCode}
            </span>
          </button>
          <button
            onClick={onOpenShareModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface transition-all shadow-xs border border-outline-variant/30 cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-secondary text-[18px]">share</span>
            <span className="font-title-sm text-title-sm font-semibold">Share Briefing</span>
          </button>
        </div>
      </div>

      {/* 2. Dominant Overall Status Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 p-6 lg:p-8">
        {/* Ambient Atmospheric Glows */}
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-secondary-fixed/25 blur-3xl pointer-events-none"></div>
        <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-primary-fixed/20 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-8">
          <div className="flex-1 flex flex-col gap-2.5">
            <div className="flex items-center gap-3 flex-wrap">
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-label-sm text-label-sm font-bold ${
                  location.condition === 'Good'
                    ? 'bg-emerald-50 text-emerald-900'
                    : location.condition === 'Moderate'
                    ? 'bg-amber-50 text-amber-900'
                    : 'bg-rose-50 text-rose-900'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    location.condition === 'Good'
                      ? 'bg-emerald-500'
                      : location.condition === 'Moderate'
                      ? 'bg-amber-500'
                      : 'bg-rose-600'
                  }`}
                ></span>
                {location.condition} Condition • AQI {location.aqi}
              </span>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-medium">
                {location.inversionLayer}
              </span>
            </div>

            <h2 className="font-headline-md text-headline-md text-on-surface tracking-tight font-bold">
              Environmental Conditions: <span className="text-secondary">{location.conditionText}</span>
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-4xl leading-relaxed">
              {location.summary}
            </p>
          </div>

          {/* Metric Gauge Spectrum Widget */}
          <div className="w-full xl:w-96 flex flex-col gap-2 p-4 rounded-xl bg-surface-container-low shrink-0 border border-outline-variant/30">
            <div className="flex items-baseline justify-between">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                Air Quality Index
              </span>
              <span className="font-metric-mono text-metric-mono text-on-surface">
                {location.aqi}{' '}
                <span className="text-body-sm font-body-sm font-normal text-outline">
                  / {location.maxAqi}
                </span>
              </span>
            </div>

            {/* Color segmented track with active needle indicator */}
            <div className="relative w-full h-3 rounded-full overflow-hidden flex gap-0.5 bg-surface-container-high my-1">
              <div className="h-full w-[20%] bg-emerald-500" title="Good (0-50)"></div>
              <div className="h-full w-[30%] bg-amber-400" title="Moderate (51-100)"></div>
              <div className="h-full w-[25%] bg-orange-400" title="Sensitive (101-150)"></div>
              <div className="h-full w-[15%] bg-rose-500" title="Unhealthy (151-200)"></div>
              <div className="h-full w-[10%] bg-purple-700" title="Severe (201+)"></div>
            </div>

            {/* Needle positioning marker */}
            <div className="relative w-full h-3">
              <div
                className="absolute -top-1 -translate-x-1/2 flex flex-col items-center transition-all duration-500"
                style={{ left: `${needlePercent}%` }}
              >
                <span className="material-symbols-outlined text-[16px] text-on-surface rotate-180">
                  arrow_drop_down
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 text-center font-label-sm text-label-sm text-on-surface-variant">
              <span className={location.aqi <= 50 ? 'font-bold text-emerald-800' : ''}>
                Good<br />
                <span className="text-outline text-[10px]">0–50</span>
              </span>
              <span
                className={location.aqi > 50 && location.aqi <= 100 ? 'font-bold text-amber-800' : ''}
              >
                Moderate<br />
                <span className="text-outline text-[10px]">51–100</span>
              </span>
              <span
                className={location.aqi > 100 && location.aqi <= 150 ? 'font-bold text-orange-800' : ''}
              >
                Sensitive<br />
                <span className="text-outline text-[10px]">101–150</span>
              </span>
              <span className={location.aqi > 150 ? 'font-bold text-rose-800' : ''}>
                Severe<br />
                <span className="text-outline text-[10px]">200+</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Core Telemetry Triple Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CARD A: AIR QUALITY & PARTICULATE AUDIT */}
        <div className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-sm border border-outline-variant/30 hover:shadow-md transition-all">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[20px]">air</span>
                </span>
                <div>
                  <h3 className="font-title-md text-title-md text-on-surface font-semibold">
                    Air Composition
                  </h3>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {location.stationName}
                  </span>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold ${
                  location.condition === 'Good'
                    ? 'bg-emerald-50 text-emerald-900'
                    : location.condition === 'Moderate'
                    ? 'bg-amber-50 text-amber-900'
                    : 'bg-rose-50 text-rose-900'
                }`}
              >
                {location.condition}
              </span>
            </div>

            {/* Micro Metric Array */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="p-3 rounded-xl bg-surface-container-low flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant">PM2.5</span>
                <span className="font-metric-mono text-headline-sm text-on-surface mt-1">
                  {location.telemetry.pm25.value}
                </span>
                <span className="font-body-sm text-[11px] text-error font-medium">
                  {location.telemetry.pm25.comparison}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant">PM10</span>
                <span className="font-metric-mono text-headline-sm text-on-surface mt-1">
                  {location.telemetry.pm10.value}
                </span>
                <span className="font-body-sm text-[11px] text-amber-800 font-medium">
                  {location.telemetry.pm10.comparison}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant">NO₂</span>
                <span className="font-metric-mono text-headline-sm text-on-surface mt-1">
                  {location.telemetry.no2.value}
                </span>
                <span className="font-body-sm text-[11px] text-secondary font-medium">
                  {location.telemetry.no2.comparison}
                </span>
              </div>
            </div>

            {/* Trend Sparkline Interactive SVG */}
            <div className="flex flex-col gap-1 pt-1">
              <div className="flex justify-between items-center text-label-sm font-label-sm text-on-surface-variant">
                <span>Past 12-Hour AQI Trend</span>
                <span className="text-error font-medium">{location.peakTrendLabel}</span>
              </div>
              <div className="w-full h-16 pt-1 relative">
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 320 60">
                  <defs>
                    <linearGradient id="aqiGrad" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#00687a" stopOpacity="0.25"></stop>
                      <stop offset="100%" stopColor="#00687a" stopOpacity="0.0"></stop>
                    </linearGradient>
                  </defs>
                  {/* Area Fill */}
                  <path
                    d="M 0,42 Q 30,38 60,32 T 120,12 T 180,26 T 240,36 T 320,30 L 320,60 L 0,60 Z"
                    fill="url(#aqiGrad)"
                  ></path>
                  {/* Trend Stroke */}
                  <path
                    d="M 0,42 Q 30,38 60,32 T 120,12 T 180,26 T 240,36 T 320,30"
                    fill="none"
                    stroke="#00687a"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                  ></path>
                  {/* Interactive points */}
                  {location.trend12h.map((pt, i) => {
                    const x = (i / (location.trend12h.length - 1)) * 320;
                    const y = pt.isPeak ? 12 : 30 + (i % 2 === 0 ? 8 : -4);
                    return (
                      <circle
                        key={pt.time}
                        cx={x}
                        cy={y}
                        r={pt.isPeak ? 5 : 3.5}
                        className={`${
                          pt.isPeak
                            ? 'fill-rose-500 stroke-white stroke-2'
                            : 'fill-primary stroke-white stroke-1.5'
                        } cursor-pointer hover:r-6 transition-all`}
                        onMouseEnter={() => setHoveredTrendIndex(i)}
                        onMouseLeave={() => setHoveredTrendIndex(null)}
                      />
                    );
                  })}
                </svg>

                {hoveredTrendIndex !== null && location.trend12h[hoveredTrendIndex] && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface px-2 py-0.5 rounded text-[11px] shadow-md pointer-events-none">
                    {location.trend12h[hoveredTrendIndex].time}: AQI{' '}
                    <strong>{location.trend12h[hoveredTrendIndex].aqi}</strong>
                  </div>
                )}
              </div>
              <div className="flex justify-between text-[11px] font-label-sm text-outline px-0.5">
                {location.trend12h.map(pt => (
                  <span key={pt.time} className={pt.isPeak ? 'font-bold text-error' : ''}>
                    {pt.time} {pt.isPeak ? '(Peak)' : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-2.5 rounded-xl bg-surface-container-low p-2.5 flex items-start gap-2 border border-outline-variant/20">
            <span className="material-symbols-outlined text-[16px] text-outline mt-0.5">info</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Primary emission driver:{' '}
              <span className="font-semibold text-on-surface">{location.primaryEmissionDriver}</span>
            </span>
          </div>
        </div>

        {/* CARD B: ATMOSPHERIC & WEATHER DYNAMICS */}
        <div className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-sm border border-outline-variant/30 hover:shadow-md transition-all">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[20px]">thermostat</span>
                </span>
                <div>
                  <h3 className="font-title-md text-title-md text-on-surface font-semibold">
                    Atmospheric State
                  </h3>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Micrometeorology Model
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-semibold">
                Calm Horizon
              </span>
            </div>

            {/* Main Metric Row */}
            <div className="flex items-baseline justify-between p-4 rounded-xl bg-surface-container-low border border-outline-variant/20">
              <div className="flex items-baseline gap-2">
                <span className="font-metric-mono text-[36px] leading-none text-on-surface font-bold">
                  {location.telemetry.temp}°C
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Feels like {location.telemetry.feelsLike}°
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-on-surface">
                <span className="material-symbols-outlined text-secondary text-[22px]">sunny</span>
                <span className="font-title-sm text-title-sm font-semibold">
                  UV Index: {location.telemetry.uvIndex}
                </span>
              </div>
            </div>

            {/* Detailed Telemetry Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                <span className="material-symbols-outlined text-primary text-[20px]">humidity_mid</span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Humidity</span>
                  <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                    {location.telemetry.humidity}% RH
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                <span className="material-symbols-outlined text-primary text-[20px]">air</span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Wind Vector</span>
                  <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                    {location.telemetry.windSpeed} km/h {location.telemetry.windDirection}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                <span className="material-symbols-outlined text-secondary text-[20px]">rainy</span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Precipitation (6h)
                  </span>
                  <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                    {location.telemetry.precipitation}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                <span className="material-symbols-outlined text-secondary text-[20px]">compress</span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Barometric</span>
                  <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                    {location.telemetry.barometric} hPa
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Ventilation Warning Pill */}
          <div className="mt-4 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/60 flex items-center justify-between text-amber-900">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-amber-700">
                slow_motion_video
              </span>
              <span className="font-title-sm text-title-sm font-semibold">
                Ventilation Index: {location.telemetry.ventilationIndex}
              </span>
            </div>
            <span className="font-body-sm text-[11px] text-amber-800">
              {location.telemetry.ventilationSubtext}
            </span>
          </div>
        </div>

        {/* CARD C: LOCAL CITIZEN OBSERVATIONS */}
        <div className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-sm border border-outline-variant/30 hover:shadow-md transition-all">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[20px]">groups</span>
                </span>
                <div>
                  <h3 className="font-title-md text-title-md text-on-surface font-semibold">
                    Field Observations
                  </h3>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Verified Citizen Feed
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold">
                {reports.length} Active ({location.city})
              </span>
            </div>

            {/* Micro Ticker Feed */}
            <div className="flex flex-col gap-2.5">
              {reports.slice(0, 3).map(rpt => (
                <div
                  key={rpt.id}
                  onClick={() => onNavigateTab('environmental-reports')}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer border border-outline-variant/20"
                >
                  <img
                    className="w-12 h-12 rounded-lg object-cover shrink-0"
                    alt={rpt.title}
                    src={rpt.photoUrl}
                    onError={e => {
                      // Fallback SVG container if external url fails
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-title-sm text-title-sm font-semibold truncate text-on-surface">
                        {rpt.title}
                      </span>
                      <span className="font-body-sm text-[11px] text-outline shrink-0 ml-1">
                        {rpt.timeAgo}
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {rpt.locationName}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-2.5 mt-4">
            <button
              onClick={() => onNavigateTab('explore-map')}
              className="flex-1 py-2 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-title-sm text-title-sm font-semibold text-center transition-colors cursor-pointer"
              type="button"
            >
              View on Map →
            </button>
            <button
              onClick={onOpenReportModal}
              className="py-2 px-3.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-title-sm text-title-sm font-semibold transition-all shadow-xs cursor-pointer active:scale-95"
              type="button"
            >
              + Submit
            </button>
          </div>
        </div>
      </div>

      {/* 4. Visually Dominant AI Environmental Insight Panel */}
      <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest p-6 lg:p-8 shadow-sm border border-outline-variant/30">
        {/* Auroral Glow Accent Gradient */}
        <div className="absolute -top-32 right-1/4 w-96 h-64 rounded-full bg-secondary-fixed/30 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col gap-6">
          {/* AI Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-outline-variant/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shadow-xs">
                <span className="material-symbols-outlined text-[24px]">auto_awesome</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">
                    EcoLens Synthesized Intelligence
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                    {synthesizedAi.modelVersion}
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Atmospheric Deep Learning • Bayesian Confidence: {synthesizedAi.bayesianConfidence}%
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-outline">
              <span className="text-label-sm font-label-sm">Simulated 48h Forecast</span>
              <span className="material-symbols-outlined text-primary text-[18px]">neurology</span>
            </div>
          </div>

          {/* AI Narrative Body (Two clean analytical columns) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 rounded-xl bg-surface-container-low border border-outline-variant/20">
            <div className="flex flex-col gap-1.5">
              <span className="font-title-sm text-title-sm font-bold text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">troubleshoot</span>
                What's Happening in the Atmospheric Column
              </span>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {synthesizedAi.atmosphericColumnAnalysis}
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-title-sm text-title-sm font-bold text-secondary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">clinical_notes</span>
                Health Impact &amp; Biomechanical Context
              </span>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {synthesizedAi.healthImpactContext}
              </p>
            </div>
          </div>

          {/* Actionable AI Recommendations (3 Distinct Horizontal Action Cards) */}
          <div className="flex flex-col gap-3">
            <h3 className="font-title-md text-title-md font-semibold text-on-surface">
              Prescriptive Guidance for Next 8 Hours
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {synthesizedAi.guidance.map(item => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-surface-container flex flex-col justify-between gap-3 hover:bg-surface-container-high transition-colors border border-outline-variant/20"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        item.badgeType === 'emerald'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.badgeType === 'amber'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-teal-100 text-teal-900'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                    </span>
                    <div className="flex flex-col">
                      <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                        {item.title}
                      </span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-normal">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-label-sm text-[11px] font-semibold uppercase tracking-wider ${
                      item.badgeType === 'emerald'
                        ? 'text-emerald-800'
                        : item.badgeType === 'amber'
                        ? 'text-amber-800'
                        : 'text-teal-800'
                    }`}
                  >
                    {item.badgeText}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive AI Query Input Field & Chips */}
          <div className="flex flex-col gap-2 pt-1">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleAnalyze(aiInputQuery);
              }}
              className="relative flex items-center w-full"
            >
              <span className="material-symbols-outlined absolute left-3.5 text-primary text-[20px]">
                psychology
              </span>
              <input
                value={aiInputQuery}
                onChange={e => setAiInputQuery(e.target.value)}
                className="w-full pl-11 pr-28 py-3 rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all border border-outline-variant/30"
                placeholder={`Ask EcoLens AI about environmental conditions in ${location.city}...`}
                type="text"
              />
              <button
                type="submit"
                disabled={aiAnalyzing}
                className="absolute right-2 px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-title-sm text-title-sm transition-all cursor-pointer font-semibold"
              >
                {aiAnalyzing ? 'Analyzing...' : 'Analyze'}
              </button>
            </form>

            {/* Inline AI Response Banner if query ran */}
            {inlineAiResponse && (
              <div className="p-4 rounded-xl bg-primary-fixed/20 border border-primary-fixed-dim/40 flex items-start justify-between gap-3 animate-fadeIn">
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-primary text-[20px] mt-0.5">
                    auto_awesome
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-label-sm text-label-sm font-bold text-primary uppercase">
                      EcoLens Contextual Response
                    </span>
                    <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                      {inlineAiResponse}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      onAskAIQuestion(aiInputQuery || 'Tell me more about atmospheric conditions');
                      onNavigateTab('ai-assistant');
                    }}
                    className="px-2.5 py-1 rounded bg-primary text-on-primary font-label-sm text-label-sm hover:bg-primary-container transition-colors cursor-pointer"
                  >
                    Open in Assistant →
                  </button>
                  <button
                    onClick={() => setInlineAiResponse(null)}
                    className="text-outline hover:text-on-surface text-[18px] material-symbols-outlined"
                  >
                    close
                  </button>
                </div>
              </div>
            )}

            {/* Suggested Prompt Chips */}
            <div className="flex items-center gap-1.5 flex-wrap mt-1">
              <span className="font-label-sm text-label-sm text-outline mr-1">
                Suggested inquiries:
              </span>
              {[
                `Why is PM2.5 high today in ${location.city}?`,
                `Is it safe for children to run outdoors this afternoon?`,
                `Compare air quality in ${location.city} today with yesterday`,
                `What will rain projection be over the next 48 hours?`
              ].map((suggestion, idx) => {
                const shortLabel = [
                  'Why is PM2.5 high?',
                  'Is it safe to run outdoors?',
                  'Compare with yesterday',
                  'Rain projection next 48h'
                ][idx];
                return (
                  <button
                    key={shortLabel}
                    onClick={() => {
                      setAiInputQuery(suggestion);
                      handleAnalyze(suggestion);
                    }}
                    className="px-3 py-1 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm text-label-sm transition-colors cursor-pointer border border-outline-variant/20"
                    type="button"
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Deep Dive Exploration Tiles (Footer Anchors) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
        {/* Anchor 1: Interactive Map */}
        <button
          onClick={() => onNavigateTab('explore-map')}
          className="group flex flex-col sm:flex-row items-center gap-4 p-6 rounded-2xl bg-surface-container-lowest hover:bg-surface-container shadow-xs hover:shadow-md transition-all text-left border border-outline-variant/30 cursor-pointer"
          type="button"
        >
          <div
            className="w-full sm:w-36 h-28 rounded-xl bg-cover bg-center shrink-0 border border-outline-variant/30"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDvNQjsH5cWfUa1GsMz3eitGRp_K9NOQ744fBdntScSCofEXhYOMfL6SRm-CHb09SC1QGv6Z9FdBWPlobntqJL3D35dPYcYgp2CSl0wjCJ8flZFs0Ul98yll0PozXbUfjy3ZFfckevVjAk6KG_K5Il7tbpmmH3hvhoNS0OWZfa-HPfKvZRPN_2V3AAPUEwmVLSgpkMoF7ZbabJadaChuTAyGaWoO5nMImCT9iRjPV9BI0Ij1T0_H-97OQ')`
            }}
          ></div>
          <div className="flex flex-col justify-between flex-1 gap-1 w-full">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider">
                  Geospatial Explorer
                </span>
                <span className="material-symbols-outlined text-outline group-hover:text-primary group-hover:translate-x-1 transition-all">
                  arrow_forward
                </span>
              </div>
              <h4 className="font-title-lg text-title-lg text-on-surface font-semibold mt-0.5">
                Explore Interactive Satellite Map
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-1">
                Visualize 4 telemetry stations, plume dispersion vectors, and {reports.length} active citizen reports layered over topography.
              </p>
            </div>
            <span className="font-label-sm text-label-sm text-secondary font-semibold mt-2">
              Open GIS Heatmap Layer →
            </span>
          </div>
        </button>

        {/* Anchor 2: Historical Analysis */}
        <button
          onClick={onOpenHistoricalModal}
          className="group flex flex-col sm:flex-row items-center gap-4 p-6 rounded-2xl bg-surface-container-lowest hover:bg-surface-container shadow-xs hover:shadow-md transition-all text-left border border-outline-variant/30 cursor-pointer"
          type="button"
        >
          <div className="w-full sm:w-36 h-28 rounded-xl bg-surface-container-high flex flex-col items-center justify-center p-3 shrink-0 border border-outline-variant/30">
            <span className="material-symbols-outlined text-[36px] text-primary">analytics</span>
            <span className="font-label-sm text-[11px] text-on-surface-variant mt-1 font-semibold">
              Historical Trends
            </span>
          </div>
          <div className="flex flex-col justify-between flex-1 gap-1 w-full">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-wider">
                  Data Analytics
                </span>
                <span className="material-symbols-outlined text-outline group-hover:text-secondary group-hover:translate-x-1 transition-all">
                  arrow_forward
                </span>
              </div>
              <h4 className="font-title-lg text-title-lg text-on-surface font-semibold mt-0.5">
                Full 48-Hour Historical Analysis
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-1">
                Review multi-pollutant cross-correlation tables, WHO exceedance benchmarks, and regional sensor calibration telemetry.
              </p>
            </div>
            <span className="font-label-sm text-label-sm text-primary font-semibold mt-2">
              Download Telemetry CSV &amp; PDF →
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};
