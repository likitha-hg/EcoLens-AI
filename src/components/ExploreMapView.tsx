import React, { useState } from 'react';
import { TelemetryStation, CitizenReport, LocationData } from '../types';

interface ExploreMapViewProps {
  location: LocationData;
  stations: TelemetryStation[];
  reports: CitizenReport[];
  onOpenReportModalWithContext?: (coords?: { xPercent: number; yPercent: number; name?: string }) => void;
  onOpenReportModal: () => void;
}

export const ExploreMapView: React.FC<ExploreMapViewProps> = ({
  location,
  stations,
  reports,
  onOpenReportModalWithContext,
  onOpenReportModal
}) => {
  const [selectedStationId, setSelectedStationId] = useState<string>('btm');
  const [activeLayers, setActiveLayers] = useState({
    stations: true,
    citizen: true,
    wind: true,
    industrial: true
  });
  const [timeHorizon, setTimeHorizon] = useState<'Live' | '1h' | '6h' | '24h' | '+3h'>('Live');
  const [basemapMode, setBasemapMode] = useState<'carto' | 'sentinel'>('carto');
  const [searchQuery, setSearchQuery] = useState('BTM Layout 2nd Stage, Bengaluru');
  const [detailPanelOpen, setDetailPanelOpen] = useState(true);
  const [alertActive, setAlertActive] = useState(false);
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  const selectedStation = stations.find(s => s.id === selectedStationId) || stations[0];

  const handleStationClick = (stationId: string) => {
    setSelectedStationId(stationId);
    setDetailPanelOpen(true);
  };

  const showToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 3000);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.toLowerCase();
    const match = stations.find(
      s => s.name.toLowerCase().includes(query) || s.code.toLowerCase().includes(query)
    );
    if (match) {
      setSelectedStationId(match.id);
      setDetailPanelOpen(true);
      showToast(`Centered on ${match.name}`);
    } else {
      showToast(`Locating area: ${searchQuery}`);
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] overflow-hidden bg-surface-container-lowest select-none">
      {/* Toast Alert */}
      {notificationToast && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-inverse-surface text-inverse-on-surface rounded-xl shadow-lg font-body-sm text-body-sm flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-primary text-[18px]">info</span>
          <span>{notificationToast}</span>
        </div>
      )}

      {/* MAP ENGINE SVG CONTAINER */}
      <div
        id="interactive-map-viewport"
        className={`absolute inset-0 w-full h-full transition-colors duration-500 overflow-hidden cursor-grab active:cursor-grabbing ${
          basemapMode === 'sentinel' ? 'bg-[#061217]' : 'bg-[#0d161a]'
        }`}
      >
        <svg
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1600 1000"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Grid Pattern */}
            <pattern height="80" id="grid-pattern" patternUnits="userSpaceOnUse" width="80">
              <path
                d="M 80 0 L 0 0 0 80"
                fill="none"
                stroke={basemapMode === 'sentinel' ? '#143d4d' : '#1d2e35'}
                strokeOpacity="0.4"
                strokeWidth="0.75"
              ></path>
              <circle cx="80" cy="80" fill="#32505c" opacity="0.3" r="1.5"></circle>
            </pattern>

            {/* Heatmap Plume Gradients */}
            <radialGradient cx="50%" cy="50%" id="plume-silkboard" r="50%">
              <stop offset="0%" stopColor="#ff7544" stopOpacity="0.55"></stop>
              <stop offset="45%" stopColor="#ff9f43" stopOpacity="0.25"></stop>
              <stop offset="80%" stopColor="#57dffe" stopOpacity="0.08"></stop>
              <stop offset="100%" stopColor="#0d161a" stopOpacity="0"></stop>
            </radialGradient>
            <radialGradient cx="50%" cy="50%" id="plume-btm" r="50%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45"></stop>
              <stop offset="50%" stopColor="#57dffe" stopOpacity="0.18"></stop>
              <stop offset="100%" stopColor="#0d161a" stopOpacity="0"></stop>
            </radialGradient>
            <radialGradient cx="50%" cy="50%" id="plume-hebbal" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.35"></stop>
              <stop offset="60%" stopColor="#00685f" stopOpacity="0.12"></stop>
              <stop offset="100%" stopColor="#0d161a" stopOpacity="0"></stop>
            </radialGradient>

            {/* Sentinel false-color spectral filter */}
            <radialGradient cx="50%" cy="50%" id="sentinel-spectral" r="50%">
              <stop offset="0%" stopColor="#00ffff" stopOpacity="0.4"></stop>
              <stop offset="70%" stopColor="#004e5c" stopOpacity="0.15"></stop>
              <stop offset="100%" stopColor="#061217" stopOpacity="0"></stop>
            </radialGradient>

            {/* Wind vector marker */}
            <marker
              id="arrow"
              markerHeight="6"
              markerWidth="6"
              orient="auto-start-reverse"
              refX="5"
              refY="5"
              viewBox="0 0 10 10"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#57dffe" fillOpacity="0.6"></path>
            </marker>
          </defs>

          {/* Base Coordinates Grid */}
          <rect fill="url(#grid-pattern)" height="100%" width="100%"></rect>

          {/* Sentinel Infrared / Tropospheric Overlay if active */}
          {basemapMode === 'sentinel' && (
            <g opacity="0.6">
              <ellipse cx="800" cy="500" fill="url(#sentinel-spectral)" rx="700" ry="450"></ellipse>
              <text className="font-mono text-[11px] tracking-widest uppercase" fill="#6bd8cb" opacity="0.6" x="50" y="960">
                Sentinel-5P Level-3 NO₂ Tropospheric Column Absorption Layer Active
              </text>
            </g>
          )}

          {/* Water Reservoirs (Bengaluru Lakes) */}
          {/* Bellandur Lake */}
          <path
            d="M 980 580 C 1040 560, 1120 590, 1180 630 C 1210 650, 1220 690, 1170 710 C 1110 730, 1030 700, 970 660 C 940 640, 950 600, 980 580 Z"
            fill="#14323d"
            opacity="0.85"
          ></path>
          <text
            className="font-label-sm text-[10px] tracking-wider uppercase font-semibold select-none"
            fill="#4cd7f6"
            opacity="0.4"
            x="1050"
            y="650"
          >
            Bellandur Lake Basin
          </text>

          {/* Ulsoor Lake */}
          <path
            d="M 830 330 C 860 310, 895 320, 915 350 C 930 375, 910 405, 875 415 C 840 425, 815 400, 810 370 C 805 345, 820 335, 830 330 Z"
            fill="#14323d"
            opacity="0.85"
          ></path>
          <text
            className="font-label-sm text-[9px] tracking-wider uppercase font-semibold select-none"
            fill="#4cd7f6"
            opacity="0.4"
            x="835"
            y="375"
          >
            Ulsoor Lake
          </text>

          {/* Hebbal Lake */}
          <path
            d="M 720 120 C 760 110, 820 130, 840 160 C 850 180, 830 205, 790 215 C 750 220, 710 200, 700 170 C 695 145, 705 125, 720 120 Z"
            fill="#14323d"
            opacity="0.85"
          ></path>
          <text
            className="font-label-sm text-[9px] tracking-wider uppercase font-semibold select-none"
            fill="#4cd7f6"
            opacity="0.4"
            x="735"
            y="170"
          >
            Hebbal Reservoir
          </text>

          {/* Green Ecosystem Corridors */}
          {/* Cubbon Park */}
          <path
            d="M 740 410 C 770 395, 800 420, 815 450 C 825 480, 795 510, 765 505 C 735 500, 715 470, 725 440 Z"
            fill="#004e46"
            opacity="0.45"
          ></path>
          <text
            className="font-label-sm text-[10px] uppercase font-bold tracking-widest select-none"
            fill="#89f5e7"
            opacity="0.5"
            x="735"
            y="460"
          >
            Cubbon Park
          </text>

          {/* Lalbagh Botanical Gardens */}
          <path
            d="M 730 540 C 775 530, 810 560, 815 600 C 820 635, 785 665, 745 660 C 705 655, 685 620, 695 580 Z"
            fill="#004e46"
            opacity="0.45"
          ></path>
          <text
            className="font-label-sm text-[10px] uppercase font-bold tracking-widest select-none"
            fill="#89f5e7"
            opacity="0.5"
            x="725"
            y="605"
          >
            Lalbagh Reserve
          </text>

          {/* Major Highway / Arterial Road Grid */}
          {/* Outer Ring Road (North-East Arc) */}
          <path
            d="M 520 80 Q 860 140, 1140 380 T 1280 820"
            fill="none"
            opacity="0.75"
            stroke="#253842"
            strokeWidth="6"
          ></path>
          <path
            d="M 520 80 Q 860 140, 1140 380 T 1280 820"
            fill="none"
            opacity="0.9"
            stroke="#3b5664"
            strokeWidth="2"
          ></path>

          {/* Hosur Road / Silkboard Corridor */}
          <path
            d="M 750 480 L 890 680 L 1020 920"
            fill="none"
            opacity="0.75"
            stroke="#253842"
            strokeWidth="7"
          ></path>
          <path
            d="M 750 480 L 890 680 L 1020 920"
            fill="none"
            opacity="0.9"
            stroke="#48697a"
            strokeWidth="2.5"
          ></path>

          {/* Old Airport Road */}
          <path
            d="M 800 450 L 1260 520"
            fill="none"
            opacity="0.7"
            stroke="#253842"
            strokeWidth="5"
          ></path>
          <path
            d="M 800 450 L 1260 520"
            fill="none"
            opacity="0.85"
            stroke="#3b5664"
            strokeWidth="1.75"
          ></path>

          {/* Secondary Arteries */}
          <path
            d="M 640 280 L 980 340 M 610 650 L 940 680 M 890 680 L 680 780 M 680 340 L 690 750"
            fill="none"
            opacity="0.6"
            stroke="#1d2e38"
            strokeWidth="2"
          ></path>

          {/* Heatmap / Atmospheric Plume Dispersals */}
          {/* Silk Board Hotspot */}
          <ellipse
            cx="890"
            cy="690"
            fill="url(#plume-silkboard)"
            rx="160"
            ry="110"
            transform="rotate(-15 890 690)"
          ></ellipse>
          {/* BTM Corridor Dispersion */}
          <ellipse
            cx="820"
            cy="710"
            fill="url(#plume-btm)"
            rx="120"
            ry="85"
            transform="rotate(-25 820 710)"
          ></ellipse>
          {/* Hebbal Clear Air Pocket */}
          <circle cx="740" cy="180" fill="url(#plume-hebbal)" r="100"></circle>

          {/* Active Wind Vectors (ENE flow across city) */}
          {activeLayers.wind && (
            <g fill="none" stroke="#57dffe" strokeOpacity="0.35" strokeWidth="1.5">
              <path d="M 1200 240 Q 1120 255, 1040 270" markerEnd="url(#arrow)"></path>
              <path d="M 1060 410 Q 980 430, 900 445" markerEnd="url(#arrow)"></path>
              <path d="M 1150 560 Q 1070 580, 990 600" markerEnd="url(#arrow)"></path>
              <path d="M 980 730 Q 900 750, 820 770" markerEnd="url(#arrow)"></path>
              <path d="M 860 880 Q 780 900, 700 920" markerEnd="url(#arrow)"></path>
            </g>
          )}

          {/* Industrial Zone Overlays if active */}
          {activeLayers.industrial && (
            <g opacity="0.4">
              <rect x="420" y="280" width="80" height="60" rx="8" fill="#545c72" stroke="#6d7a77" strokeDasharray="3 3"></rect>
              <text x="430" y="315" fill="#bcc9c6" className="text-[9px] font-mono">PEENYA IND</text>
            </g>
          )}
        </svg>

        {/* HTML INTERACTIVE OVERLAY PINS */}
        {activeLayers.stations && (
          <>
            {/* Station 1: Silk Board (AQI 142) */}
            <div
              className="absolute left-[54%] top-[66%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
              onClick={() => handleStationClick('silkboard')}
            >
              <div className="relative flex items-center justify-center">
                {selectedStationId === 'silkboard' && (
                  <div className="absolute w-14 h-14 rounded-full bg-error/20 animate-ping"></div>
                )}
                <div
                  className={`w-9 h-9 rounded-full bg-surface-container-lowest shadow-xl flex items-center justify-center border-2 border-[#ff7544] z-10 transition-transform ${
                    selectedStationId === 'silkboard' ? 'scale-125 ring-4 ring-error/30' : 'group-hover:scale-110'
                  }`}
                >
                  <span className="font-metric-mono text-[12px] font-bold text-on-surface">142</span>
                </div>
                <div className="absolute top-10 flex flex-col items-center bg-surface/95 backdrop-blur-md px-2 py-1 rounded-md shadow-lg pointer-events-none whitespace-nowrap border border-outline-variant/30">
                  <span className="font-label-sm text-[10px] text-on-surface font-semibold">
                    Central Silk Board
                  </span>
                  <span className="font-label-sm text-[9px] text-[#ff7544] font-bold">
                    Unhealthy for Sensitive
                  </span>
                </div>
              </div>
            </div>

            {/* Station 2: City Railway (AQI 96) */}
            <div
              className="absolute left-[41%] top-[45%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
              onClick={() => handleStationClick('railway')}
            >
              <div className="relative flex items-center justify-center">
                {selectedStationId === 'railway' && (
                  <div className="absolute w-14 h-14 rounded-full bg-secondary-container/20 animate-ping"></div>
                )}
                <div
                  className={`w-8 h-8 rounded-full bg-surface-container-lowest shadow-lg flex items-center justify-center border-2 border-secondary-container z-10 transition-transform ${
                    selectedStationId === 'railway' ? 'scale-125 ring-4 ring-secondary-container/40' : 'group-hover:scale-110'
                  }`}
                >
                  <span className="font-metric-mono text-[11px] font-bold text-on-surface">96</span>
                </div>
                <div className="absolute top-9 flex flex-col items-center bg-surface/95 backdrop-blur-md px-2 py-0.5 rounded-md shadow-lg pointer-events-none whitespace-nowrap border border-outline-variant/30">
                  <span className="font-label-sm text-[10px] text-on-surface font-semibold">
                    City Railway Stn
                  </span>
                  <span className="font-label-sm text-[9px] text-secondary font-medium">Moderate AQI</span>
                </div>
              </div>
            </div>

            {/* Station 3: Hebbal Telemetry Node (AQI 74) */}
            <div
              className="absolute left-[46%] top-[17%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
              onClick={() => handleStationClick('hebbal')}
            >
              <div className="relative flex items-center justify-center">
                {selectedStationId === 'hebbal' && (
                  <div className="absolute w-14 h-14 rounded-full bg-primary-fixed/30 animate-ping"></div>
                )}
                <div
                  className={`w-8 h-8 rounded-full bg-surface-container-lowest shadow-lg flex items-center justify-center border-2 border-primary-fixed-dim z-10 transition-transform ${
                    selectedStationId === 'hebbal' ? 'scale-125 ring-4 ring-primary-fixed/40' : 'group-hover:scale-110'
                  }`}
                >
                  <span className="font-metric-mono text-[11px] font-bold text-on-surface">74</span>
                </div>
                <div className="absolute top-9 flex flex-col items-center bg-surface/95 backdrop-blur-md px-2 py-0.5 rounded-md shadow-lg pointer-events-none whitespace-nowrap border border-outline-variant/30">
                  <span className="font-label-sm text-[10px] text-on-surface font-semibold">
                    Hebbal Eco-Node
                  </span>
                  <span className="font-label-sm text-[9px] text-primary font-medium">Good Conditions</span>
                </div>
              </div>
            </div>

            {/* Station 4: BTM Layout Sensor (ACTIVE / SELECTED) */}
            <div
              className="absolute left-[49.5%] top-[69%] -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer"
              onClick={() => handleStationClick('btm')}
            >
              <div className="relative flex items-center justify-center">
                {/* Active Pulsing Target Rings */}
                <div className="absolute w-16 h-16 rounded-full bg-secondary-container/20 animate-ping"></div>
                <div className="absolute w-12 h-12 rounded-full border border-secondary-container/50 animate-pulse"></div>
                {/* Pin Surface */}
                <div
                  className={`w-10 h-10 rounded-full shadow-2xl flex items-center justify-center transition-all z-10 ${
                    selectedStationId === 'btm'
                      ? 'bg-primary text-on-primary ring-4 ring-secondary-container/50 scale-110'
                      : 'bg-surface-container-lowest text-on-surface border-2 border-primary'
                  }`}
                >
                  <span className="font-metric-mono text-[13px] font-bold">118</span>
                </div>
                <div className="absolute -top-7 px-2.5 py-0.5 bg-surface-container-lowest text-on-surface font-label-sm text-[10px] rounded-full shadow-md whitespace-nowrap flex items-center gap-1 border border-outline-variant/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary-container animate-pulse"></span>
                  Station #04 Focused
                </div>
              </div>
            </div>
          </>
        )}

        {/* CITIZEN VERIFIED REPORTS ON MAP */}
        {activeLayers.citizen && (
          <>
            {reports.map((rpt, idx) => {
              const icons = {
                'Open Burning': 'local_fire_department',
                'Construction Dust': 'construction',
                'Flaring & Emissions': 'factory',
                'Water Body Concern': 'water_damage',
                'Waste Accumulation': 'delete',
                'Odour / VOC Spike': 'air'
              };
              const icon = icons[rpt.category] || 'report_problem';
              const xPos = `${rpt.coords.xPercent}%`;
              const yPos = `${rpt.coords.yPercent}%`;

              return (
                <div
                  key={rpt.id}
                  style={{ left: xPos, top: yPos }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
                  onClick={() => {
                    showToast(`Report ${rpt.reportCode}: ${rpt.title}`);
                  }}
                  title={`${rpt.title} (${rpt.category})`}
                >
                  <div className="w-7 h-7 rounded-full bg-error-container text-on-error-container flex items-center justify-center shadow-lg transition-transform group-hover:scale-125 border border-error/40">
                    <span className="material-symbols-outlined text-[15px]">{icon}</span>
                  </div>
                  <div className="absolute top-8 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center bg-surface/95 backdrop-blur-md px-2 py-1 rounded shadow-lg whitespace-nowrap border border-outline-variant/30 pointer-events-none">
                    <span className="text-[10px] font-semibold text-on-surface">{rpt.title}</span>
                    <span className="text-[9px] text-error font-medium">{rpt.verifiedCount} verified</span>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* FLOATING MAP CONTROLS & FILTER BAR (Top Left) */}
      <div className="absolute top-4 left-4 z-30 w-full max-w-sm flex flex-col gap-2.5 pointer-events-auto">
        {/* Search Input Container */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative bg-surface/90 backdrop-blur-md p-1.5 rounded-xl shadow-lg border border-outline-variant/40 flex items-center"
        >
          <span className="material-symbols-outlined text-outline pl-2 text-[20px]">search</span>
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-transparent px-2.5 py-1 text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-none"
            placeholder="Search neighborhood, node ID, or landmark..."
            type="text"
          />
          <button
            type="button"
            onClick={() => {
              setSearchQuery('BTM Layout 2nd Stage, Bengaluru');
              handleStationClick('btm');
              showToast('Located near your position');
            }}
            className="p-1 rounded-lg hover:bg-surface-container text-outline hover:text-primary transition-colors cursor-pointer"
            title="Locate Near Me"
          >
            <span className="material-symbols-outlined text-[18px]">my_location</span>
          </button>
        </form>

        {/* Layer Toggle Chips & Time Machine Module */}
        <div className="bg-surface/90 backdrop-blur-md p-3 rounded-xl shadow-lg border border-outline-variant/40 flex flex-col gap-2.5">
          {/* Toggle Chips Row */}
          <div className="flex items-center justify-between pb-1">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
              Active Layers
            </span>
            <span className="font-label-sm text-[10px] text-primary font-semibold">
              {stations.length + reports.length} Telemetry Feeds
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {/* Sensor Toggle */}
            <button
              onClick={() => setActiveLayers({ ...activeLayers, stations: !activeLayers.stations })}
              className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                activeLayers.stations
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container text-outline opacity-60'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-primary-fixed"></span>
              AQI Stations ({stations.length})
            </button>

            {/* Citizen Reports Toggle */}
            <button
              onClick={() => setActiveLayers({ ...activeLayers, citizen: !activeLayers.citizen })}
              className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 transition-all cursor-pointer border border-outline-variant/30 ${
                activeLayers.citizen
                  ? 'bg-surface-container-high text-on-surface'
                  : 'bg-surface-container text-outline opacity-60'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-error"></span>
              Citizen Field ({reports.length})
            </button>

            {/* Wind Vector Toggle */}
            <button
              onClick={() => setActiveLayers({ ...activeLayers, wind: !activeLayers.wind })}
              className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                activeLayers.wind
                  ? 'bg-primary-container/15 text-primary'
                  : 'bg-surface-container text-outline opacity-60'
              }`}
            >
              <span className="material-symbols-outlined text-[13px]">air</span>
              Wind Flow
            </button>

            {/* Industrial Toggle */}
            <button
              onClick={() => setActiveLayers({ ...activeLayers, industrial: !activeLayers.industrial })}
              className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                activeLayers.industrial
                  ? 'bg-surface-container text-on-surface font-semibold'
                  : 'bg-surface-container text-outline opacity-60'
              }`}
            >
              <span className="material-symbols-outlined text-[13px]">domain</span>
              Industrial
            </button>
          </div>

          {/* Time Horizon Segmented Playback Control */}
          <div className="mt-1 pt-2 border-t border-outline-variant/20 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-[10px] uppercase tracking-wider text-outline font-medium">
                Temporal Horizon
              </span>
              <span className="font-label-sm text-[10px] font-semibold text-secondary flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
                {timeHorizon === 'Live' ? 'Live Synced' : `${timeHorizon} Model`}
              </span>
            </div>
            <div className="grid grid-cols-5 p-0.5 bg-surface-container-low rounded-lg gap-0.5 text-center">
              {(['Live', '1h', '6h', '24h', '+3h'] as const).map(horizon => (
                <button
                  key={horizon}
                  onClick={() => setTimeHorizon(horizon)}
                  className={`py-1 rounded font-label-sm text-[10px] transition-all cursor-pointer ${
                    timeHorizon === horizon
                      ? 'bg-surface text-on-surface font-bold shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  } ${horizon === '+3h' ? 'text-primary flex items-center justify-center gap-0.5' : ''}`}
                >
                  <span>{horizon}</span>
                  {horizon === '+3h' && (
                    <span className="material-symbols-outlined text-[11px]">auto_awesome</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PROMINENT SELECTED MARKER DETAIL CARD (Top Right Panel) */}
      {detailPanelOpen && selectedStation && (
        <div className="absolute top-4 right-4 z-30 w-full max-w-sm pointer-events-auto transition-all duration-300">
          <div className="bg-surface/95 backdrop-blur-md rounded-2xl shadow-xl border border-outline-variant/40 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-outline-variant/30 flex items-start justify-between bg-surface-container-low/60">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider font-mono">
                    {selectedStation.code}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  <span className="font-label-sm text-[11px] text-on-surface-variant">
                    Continuous CPCB Telemetry
                  </span>
                </div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface tracking-tight mt-0.5 font-bold">
                  {selectedStation.name}
                </h2>
              </div>
              <button
                className="text-outline hover:text-on-surface transition-colors p-1 cursor-pointer"
                onClick={() => setDetailPanelOpen(false)}
                title="Close detail panel"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* AQI Hero Row inside Card */}
            <div className="p-4 pb-2 flex items-center justify-between">
              <div>
                <span className="font-label-sm text-[11px] text-outline uppercase font-semibold">
                  Atmospheric Quality Index
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="font-metric-mono text-[36px] font-bold text-on-surface tracking-tighter">
                    {selectedStation.aqi}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${selectedStation.statusColor}`}
                  >
                    {selectedStation.status}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-label-sm text-[11px] text-outline uppercase">24h Variance</span>
                <div
                  className={`font-title-sm text-title-sm font-semibold flex items-center justify-end gap-0.5 mt-0.5 ${
                    selectedStation.variance.startsWith('+') ? 'text-error' : 'text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {selectedStation.variance.startsWith('+') ? 'trending_up' : 'trending_down'}
                  </span>
                  {selectedStation.variance}
                </div>
              </div>
            </div>

            {/* Micro Telemetry Grid */}
            <div className="px-4 py-2 grid grid-cols-3 gap-2">
              <div className="bg-surface-container-low p-2 rounded-xl border border-outline-variant/20">
                <span className="font-label-sm text-[10px] text-outline uppercase">PM2.5 Conc.</span>
                <div className="font-title-sm text-title-sm font-bold text-on-surface mt-0.5">
                  {selectedStation.pm25}{' '}
                  <span className="font-normal text-[10px] text-outline">µg/m³</span>
                </div>
                <div className="font-label-sm text-[9px] text-error font-medium">
                  {Math.round((selectedStation.pm25 / 15) * 10) / 10}x WHO max
                </div>
              </div>
              <div className="bg-surface-container-low p-2 rounded-xl border border-outline-variant/20">
                <span className="font-label-sm text-[10px] text-outline uppercase">PM10 Total</span>
                <div className="font-title-sm text-title-sm font-bold text-on-surface mt-0.5">
                  {selectedStation.pm10}{' '}
                  <span className="font-normal text-[10px] text-outline">µg/m³</span>
                </div>
                <div className="font-label-sm text-[9px] text-secondary font-medium">
                  {selectedStation.pm10 > 100 ? 'Elevated' : 'Within Limit'}
                </div>
              </div>
              <div className="bg-surface-container-low p-2 rounded-xl border border-outline-variant/20">
                <span className="font-label-sm text-[10px] text-outline uppercase">NO₂ Exhaust</span>
                <div className="font-title-sm text-title-sm font-bold text-on-surface mt-0.5">
                  {selectedStation.no2}{' '}
                  <span className="font-normal text-[10px] text-outline">ppb</span>
                </div>
                <div className="font-label-sm text-[9px] text-primary font-medium">Stable Line</div>
              </div>
            </div>

            {/* Ambient Weather Strip */}
            <div className="px-4 py-1.5 flex items-center justify-between text-on-surface-variant font-body-sm text-[11px] border-y border-outline-variant/20 bg-surface-container-lowest/50">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-primary">thermostat</span>
                {selectedStation.temp} ambient
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-secondary">air</span>
                {selectedStation.wind} wind
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-outline">humidity_mid</span>
                {selectedStation.rh} RH
              </span>
            </div>

            {/* AI Real-time Causal Diagnosis Box */}
            <div className="p-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-primary-fixed/20 to-secondary-container/10 border-l-2 border-primary flex flex-col gap-1">
                <div className="flex items-center gap-1 text-primary">
                  <span className="material-symbols-outlined text-[14px]">psychology</span>
                  <span className="font-label-sm text-[11px] font-bold uppercase tracking-wider">
                    EcoLens Neural Inference
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface leading-snug">
                  {selectedStation.aiText}
                </p>
              </div>
            </div>

            {/* Freshness Metadata & Actions */}
            <div className="p-4 pt-0 flex flex-col gap-2">
              <div className="flex items-center justify-between text-outline font-label-sm text-[10px]">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px] text-primary">verified</span>
                  Freshness: {selectedStation.freshness}
                </span>
                <span className="font-mono">ID: {selectedStation.code}</span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => showToast(`Historical logs loaded for ${selectedStation.name}`)}
                  className="flex-1 py-2 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-title-sm text-title-sm text-center transition-colors cursor-pointer font-medium"
                >
                  Sensor History →
                </button>
                <button
                  onClick={() => {
                    setAlertActive(!alertActive);
                    showToast(
                      alertActive
                        ? `Alert disabled for ${selectedStation.code}`
                        : `Alert enabled: You will be notified if AQI exceeds 120 at ${selectedStation.code}`
                    );
                  }}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    alertActive
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                  }`}
                  title="Configure Alert Notification"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {alertActive ? 'notifications_active' : 'notifications'}
                  </span>
                </button>
                <button
                  onClick={() => {
                    if (onOpenReportModalWithContext) {
                      onOpenReportModalWithContext({
                        xPercent: selectedStation.coords.xPercent,
                        yPercent: selectedStation.coords.yPercent,
                        name: selectedStation.name
                      });
                    } else {
                      onOpenReportModal();
                    }
                  }}
                  className="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant transition-colors cursor-pointer"
                  title="Report Local Discrepancy"
                >
                  <span className="material-symbols-outlined text-[18px]">flag</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING QUICK LEGEND & ATMOSPHERIC STATUS (Bottom Left) */}
      <div className="absolute bottom-6 left-4 z-30 pointer-events-auto max-w-sm w-full">
        <div className="bg-surface/90 backdrop-blur-md p-3.5 rounded-2xl shadow-lg border border-outline-variant/40 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-on-surface">
              AQI Severity Scale
            </span>
            <span className="font-label-sm text-[10px] text-outline">NAAQS Standards</span>
          </div>

          {/* AQI Multi-segment Bar */}
          <div className="flex flex-col gap-1">
            <div className="w-full h-2 rounded-full flex overflow-hidden">
              <div className="h-full w-1/4 bg-primary" title="0 - 50 Good"></div>
              <div className="h-full w-1/4 bg-secondary-container" title="51 - 100 Moderate"></div>
              <div className="h-full w-1/4 bg-[#f59e0b]" title="101 - 150 Sensitive"></div>
              <div className="h-full w-1/4 bg-error" title="151+ Unhealthy"></div>
            </div>
            <div className="flex justify-between text-outline font-label-sm text-[9px] uppercase font-medium">
              <span>0 Good</span>
              <span>50 Mod</span>
              <span>100 Unhealthy</span>
              <span>200+ Sev</span>
            </div>
          </div>

          {/* Boundary Layer Dynamics Strip */}
          <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between text-on-surface-variant font-label-sm text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px] text-primary">cyclone</span>
              <span>
                Surface Wind: <strong>{location.telemetry.windSpeed} km/h {location.telemetry.windDirection}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-fixed-dim"></span>
              <span>
                Inversion: <strong>Weak</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* FLOATING ACTION CTA & SATELLITE HUD SWITCH (Bottom Right) */}
      <div className="absolute bottom-6 right-4 z-30 pointer-events-auto flex items-center gap-3">
        {/* Basemap Toggle HUD */}
        <div className="bg-surface/90 backdrop-blur-md p-1 rounded-xl shadow-lg border border-outline-variant/40 flex items-center gap-1">
          <button
            onClick={() => setBasemapMode('carto')}
            className={`px-2.5 py-1.5 rounded-lg font-label-sm text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              basemapMode === 'carto'
                ? 'bg-surface-container text-on-surface shadow-xs'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[14px] text-primary">layers</span>
            Carto
          </button>
          <button
            onClick={() => setBasemapMode('sentinel')}
            className={`px-2.5 py-1.5 rounded-lg font-label-sm text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              basemapMode === 'sentinel'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">satellite_alt</span>
            Sentinel-5P
          </button>
        </div>

        {/* Quick Geo-tagged Report CTA */}
        <button
          onClick={onOpenReportModal}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-title-sm text-title-sm shadow-xl transition-all hover:scale-105 active:scale-95 group cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px] transition-transform group-hover:rotate-45">
            add_location_alt
          </span>
          <span className="font-semibold tracking-wide">Report Incident Here</span>
        </button>
      </div>
    </div>
  );
};
