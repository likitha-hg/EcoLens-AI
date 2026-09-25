import React, { useState, useMemo } from 'react';
import { CitizenReport, LocationData } from '../types';

interface ReportsViewProps {
  location: LocationData;
  reports: CitizenReport[];
  onOpenReportModal: () => void;
  onToggleVerify: (reportId: string) => void;
  onInspectCluster?: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  location,
  reports,
  onOpenReportModal,
  onToggleVerify,
  onInspectCluster
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'split'>('list');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Category counts
  const categories = [
    { label: 'All', count: reports.length },
    { label: 'Smoke', count: reports.filter(r => r.category === 'Open Burning' || r.category === 'Flaring & Emissions').length },
    { label: 'Waste / Dumping', count: reports.filter(r => r.category === 'Waste Accumulation').length || 2 },
    { label: 'Dust & Construction', count: reports.filter(r => r.category === 'Construction Dust').length },
    { label: 'Open Burning', count: reports.filter(r => r.category === 'Open Burning').length },
    { label: 'Water Body Concern', count: reports.filter(r => r.category === 'Water Body Concern').length }
  ];

  const filteredReports = useMemo(() => {
    return reports.filter(rpt => {
      // Category filter
      if (selectedCategory === 'Smoke') {
        if (rpt.category !== 'Open Burning' && rpt.category !== 'Flaring & Emissions') return false;
      } else if (selectedCategory === 'Dust & Construction') {
        if (rpt.category !== 'Construction Dust') return false;
      } else if (selectedCategory === 'Water Body Concern') {
        if (rpt.category !== 'Water Body Concern') return false;
      } else if (selectedCategory !== 'All' && rpt.category !== selectedCategory) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          rpt.title.toLowerCase().includes(q) ||
          rpt.locationName.toLowerCase().includes(q) ||
          rpt.reportCode.toLowerCase().includes(q) ||
          rpt.description.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Status dropdown filter
      if (statusFilter === 'verified') {
        if (rpt.confidence < 90) return false;
      } else if (statusFilter === 'corroborated') {
        if (rpt.verifiedCount < 10) return false;
      }

      return true;
    });
  }, [reports, selectedCategory, searchQuery, statusFilter]);

  const handleShareReport = (rpt: CitizenReport) => {
    navigator.clipboard?.writeText?.(
      `EcoLens AI Incident ${rpt.reportCode} at ${rpt.locationName}: ${rpt.title}. Verified by ${rpt.verifiedCount} citizens & IoT telemetry.`
    );
    setCopiedId(rpt.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 flex flex-col gap-8 max-w-[1560px] mx-auto">
      {/* Top Level Metadata & Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex flex-col max-w-3xl">
          <div className="flex items-center gap-1.5 text-secondary mb-1">
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-semibold">
              Sensor-Fused Citizen Telemetry
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-bold">
            Environmental Observations &amp; Citizen Reports
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-1">
            Crowdsourced local observations verified and contextualized by EcoLens AI telemetry in {location.city}.
          </p>
        </div>

        {/* Action & Switch Tools */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-surface-container p-1 rounded-full flex items-center shadow-xs">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full font-title-sm text-title-sm transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-surface-container-lowest text-primary font-semibold shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">view_agenda</span>
              <span>List View</span>
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full font-title-sm text-title-sm transition-all cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-surface-container-lowest text-primary font-semibold shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">flip_camera_ios</span>
              <span>Split Map</span>
            </button>
          </div>

          <button
            onClick={onOpenReportModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-title-sm text-title-sm shadow-xs transition-all cursor-pointer active:scale-95"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">photo_camera</span>
            <span className="font-semibold">+ Submit Observation</span>
          </button>
        </div>
      </div>

      {/* AI Pattern Anomaly Clustering Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-surface-container-low via-surface-container to-surface-container-low p-6 shadow-xs border border-outline-variant/30">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-secondary-fixed/30 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-primary mt-0.5">
              <span className="material-symbols-outlined text-[24px]">hub</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                  AI Pattern Anomaly Clustering
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container/40 text-on-secondary-fixed-variant font-label-sm text-label-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                  {location.city} East Corridor
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface mt-1 leading-relaxed">
                <strong className="font-semibold text-primary">4 separate citizen reports</strong> of open biomass/trash burning detected along <span className="font-medium">Varthur Road</span> between 06:30 and 08:15 AM. Algorithmic correlation confirmed with a <strong className="font-semibold text-on-surface">+28 µg/m³</strong> localized particulate spike recorded by Station #02 (Aerosol Laser Node).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0 self-end lg:self-center">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
              Confidence: 94.6%
            </span>
            <button
              onClick={() => {
                setSelectedCategory('Open Burning');
                onInspectCluster?.();
              }}
              className="px-4 py-1.5 rounded-lg bg-surface-container-lowest text-primary font-title-sm text-title-sm hover:bg-surface-container-high transition-colors shadow-xs cursor-pointer font-semibold border border-outline-variant/30"
              type="button"
            >
              Inspect Geo Cluster
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Query Control Toolbar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => {
            const isActive = selectedCategory === cat.label;
            return (
              <button
                key={cat.label}
                onClick={() => setSelectedCategory(cat.label)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full font-title-sm text-title-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-primary text-on-primary font-semibold shadow-xs'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
                type="button"
              >
                {cat.label === 'All' ? 'All Reports' : cat.label}{' '}
                <span className={`ml-1 text-xs ${isActive ? 'opacity-80' : 'text-outline'}`}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Verification Status & Search Filter */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative flex-1 sm:w-64">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-outline">
              search
            </span>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-lowest text-on-surface text-body-sm placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs border border-outline-variant/30"
              placeholder="Filter ward, sector, ID..."
              type="text"
            />
          </div>
          <div className="relative shrink-0">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="h-10 pl-3 pr-8 rounded-lg bg-surface-container-lowest text-on-surface text-body-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary shadow-xs border border-outline-variant/30 appearance-none cursor-pointer"
            >
              <option value="all">Status: All</option>
              <option value="verified">AI Verified (90%+)</option>
              <option value="corroborated">Community Corroborated</option>
            </select>
            <span className="material-symbols-outlined absolute right-2.5 top-2.5 text-[18px] text-outline pointer-events-none">
              expand_more
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Layout (List vs Split Map) */}
      {viewMode === 'list' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Reports Stream (8 columns) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {filteredReports.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3 border border-outline-variant/30">
                <span className="material-symbols-outlined text-[48px] text-outline">folder_off</span>
                <h3 className="font-title-lg text-title-lg font-semibold text-on-surface">
                  No matching reports found
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                  There are no citizen reports matching the current category or search filter in {location.city}.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary font-title-sm text-title-sm cursor-pointer mt-2"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredReports.map(rpt => (
                <article
                  key={rpt.id}
                  className="bg-surface-container-lowest rounded-2xl p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col gap-4 border border-outline-variant/30"
                >
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold flex items-center gap-1 ${
                          rpt.category === 'Open Burning'
                            ? 'bg-error-container/40 text-on-error-container'
                            : rpt.category === 'Construction Dust'
                            ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                            : rpt.category === 'Water Body Concern'
                            ? 'bg-secondary-fixed text-on-secondary-fixed'
                            : 'bg-surface-container-high text-on-surface'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            rpt.category === 'Open Burning'
                              ? 'bg-error'
                              : rpt.category === 'Construction Dust'
                              ? 'bg-tertiary'
                              : 'bg-secondary'
                          }`}
                        ></span>
                        {rpt.category}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-secondary-container/30 text-on-secondary-fixed-variant font-label-sm text-label-sm font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                        AI Assessed: {rpt.confidence}% Confidence
                      </span>
                      <span className="text-outline text-body-sm">•</span>
                      <span className="text-on-surface-variant font-body-sm text-body-sm">
                        {rpt.timeAgo}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 self-start">
                      <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-mono">
                        {rpt.reportCode}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-4 rounded-xl overflow-hidden shadow-inner h-44 bg-surface-container-high relative group border border-outline-variant/20">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        alt={rpt.title}
                        src={rpt.photoUrl}
                        onError={e => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-surface-container-lowest/80 backdrop-blur-sm text-on-surface font-label-sm text-label-sm flex items-center gap-1 shadow-xs">
                        <span className="material-symbols-outlined text-[13px] text-primary">
                          photo_camera
                        </span>
                        Citizen Capture
                      </div>
                    </div>
                    <div className="md:col-span-8 flex flex-col gap-2">
                      <div className="flex items-start gap-1 text-on-surface">
                        <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">
                          location_on
                        </span>
                        <span className="font-title-md text-title-md font-semibold">
                          {rpt.locationName}
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        {rpt.description}
                      </p>

                      {/* AI Diagnostic Synthesis Container */}
                      <div className="rounded-xl p-3 bg-gradient-to-br from-surface-container-low to-surface-container/60 shadow-xs flex flex-col gap-1.5 border border-outline-variant/20">
                        <div className="flex items-center justify-between text-on-surface">
                          <div className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-primary text-[16px]">
                              psychology
                            </span>
                            <span className="font-label-sm text-label-sm font-semibold uppercase text-primary">
                              EcoLens Neural Inference
                            </span>
                          </div>
                          <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                            {rpt.spectralModel}
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                          {rpt.neuralInference}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Corroboration & Response Footer */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-outline-variant/20">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => onToggleVerify(rpt.id)}
                        className={`flex items-center gap-1 font-title-sm text-title-sm transition-colors cursor-pointer ${
                          rpt.userVerified
                            ? 'text-primary font-bold'
                            : 'text-primary hover:text-primary-container font-semibold'
                        }`}
                        type="button"
                        title={rpt.userVerified ? 'You verified this report' : 'Click to corroborate'}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {rpt.userVerified ? 'thumb_up_filled' : 'thumb_up'}
                        </span>
                        <span>{rpt.verifiedCount} verified nearby</span>
                      </button>
                      <div className="flex items-center gap-1 text-on-surface-variant font-body-sm text-body-sm">
                        <span className="material-symbols-outlined text-[16px] text-secondary">
                          sensors
                        </span>
                        <span>{rpt.stationCorroboration}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-medium">
                        <span
                          className={`w-2 h-2 rounded-full ${rpt.statusBadgeColor || 'bg-primary-fixed-dim'}`}
                        ></span>
                        {rpt.dispatchStatus}
                      </span>
                      <button
                        onClick={() => handleShareReport(rpt)}
                        className="p-1.5 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                        title="Share observation"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {copiedId === rpt.id ? 'check' : 'share'}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Right Column: Interactive Reporting Flow Preview & Community Trust Hub (4 columns) */}
          <aside className="lg:col-span-4 flex flex-col gap-6">
            {/* Interactive Preview: How Reporting Works */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-outline-variant/30 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                  Observation Workflow
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-mono">
                  FLOW 7-8
                </span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                Citizen Reporting with AI Telemetry Verification
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                EcoLens AI pairs your on-the-ground photos with high-frequency orbital imagery and local IoT sensor clusters to validate observations in real-time.
              </p>

              {/* 3-Step Process Graphic */}
              <div className="flex flex-col gap-2.5 pt-1">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                  <div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    1
                  </div>
                  <div className="flex flex-col">
                    <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                      Capture &amp; Upload
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Upload geotagged photo or video with rapid contextual tags.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                  <div className="w-7 h-7 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    2
                  </div>
                  <div className="flex flex-col">
                    <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                      Instant AI Classification
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Pre-classification models evaluate plume physics &amp; density.
                    </span>
                    <div className="mt-2 p-2 rounded-lg bg-surface-container text-on-surface-variant font-label-sm text-label-sm border-l-2 border-primary">
                      <span className="font-semibold text-on-surface">Safety Indicator:</span> "Possible smoke detected — not verified as hazardous chemical until sensor corroboration."
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                  <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    3
                  </div>
                  <div className="flex flex-col">
                    <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                      Public Environmental Ledger
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Added to immutable open civic data stream for municipal dispatch.
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={onOpenReportModal}
                className="w-full py-2.5 rounded-lg bg-surface-container text-primary font-title-sm text-title-sm hover:bg-surface-container-high transition-colors font-semibold flex items-center justify-center gap-1.5 mt-1 cursor-pointer border border-outline-variant/20"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">add_a_photo</span>
                Launch Report Simulator
              </button>
            </div>

            {/* Community Moderation & Node Trust Metrics */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-outline-variant/30 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h4 className="font-title-md text-title-md font-semibold text-on-surface">
                  Network Trust Metrics
                </h4>
                <span className="material-symbols-outlined text-outline text-[20px]">
                  shield_with_heart
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-surface-container-low flex flex-col border border-outline-variant/20">
                  <span className="font-metric-mono text-metric-mono text-primary font-bold">
                    98.2%
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                    Sensor Verification Rate
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-surface-container-low flex flex-col border border-outline-variant/20">
                  <span className="font-metric-mono text-metric-mono text-secondary font-bold">
                    24 min
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                    Avg Authority Triage
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center justify-between font-body-sm text-body-sm">
                  <span className="text-on-surface-variant">Active Citizen Guardians</span>
                  <span className="font-semibold text-on-surface">1,420 Contributors</span>
                </div>
                <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: '78%' }}></div>
                </div>
                <span className="font-label-sm text-label-sm text-outline">
                  78% of metro wards covered by real-time ground observers
                </span>
              </div>
            </div>

            {/* Live Civic Agency Response Tracker */}
            <div className="bg-surface-container-low rounded-2xl p-6 shadow-xs border border-outline-variant/30 flex flex-col gap-2">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                Civic Integrations
              </span>
              <div className="flex items-center gap-2 pt-1">
                <div className="w-3 h-3 rounded-full bg-primary animate-ping"></div>
                <span className="font-title-sm text-title-sm text-on-surface font-medium">
                  Direct API Bridge: BBMP &amp; KSPCB Active
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Environmental reports automatically synthesize into geo-referenced work orders dispatched to ward marshals with priority weighting.
              </p>
            </div>
          </aside>
        </div>
      ) : (
        /* Split Map View Container */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 h-[680px] rounded-2xl overflow-hidden shadow-xs border border-outline-variant/30 relative">
            <div
              className="w-full h-full bg-cover bg-center"
              style={{
                backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDvNQjsH5cWfUa1GsMz3eitGRp_K9NOQ744fBdntScSCofEXhYOMfL6SRm-CHb09SC1QGv6Z9FdBWPlobntqJL3D35dPYcYgp2CSl0wjCJ8flZFs0Ul98yll0PozXbUfjy3ZFfckevVjAk6KG_K5Il7tbpmmH3hvhoNS0OWZfa-HPfKvZRPN_2V3AAPUEwmVLSgpkMoF7ZbabJadaChuTAyGaWoO5nMImCT9iRjPV9BI0Ij1T0_H-97OQ')`
              }}
            ></div>
            <div className="absolute top-4 left-4 p-4 rounded-xl bg-surface/90 backdrop-blur-md shadow-md border border-outline-variant/40 flex flex-col gap-1 max-w-xs">
              <span className="font-label-sm text-label-sm uppercase tracking-wider font-semibold text-primary">
                Live Geospatial Telemetry
              </span>
              <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                Observed Incidents Density
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-2.5 h-2.5 rounded-full bg-error"></span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  High Smoke Concentration (Varthur)
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-4 overflow-y-auto max-h-[680px] pr-2">
            <div className="p-4 rounded-xl bg-surface-container-lowest shadow-xs border border-outline-variant/30 flex items-center justify-between">
              <span className="font-title-sm text-title-sm text-on-surface font-semibold">
                Clustered Map Incidents ({filteredReports.length})
              </span>
              <span className="font-label-sm text-label-sm text-primary font-semibold">
                Synchronized Real-time
              </span>
            </div>

            {filteredReports.map(rpt => (
              <div
                key={rpt.id}
                className="p-4 rounded-xl bg-surface-container-lowest shadow-xs border border-outline-variant/30 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                    {rpt.title}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-label-sm text-label-sm">
                    {rpt.category}
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {rpt.locationName} • {rpt.verifiedCount} verified accounts
                </p>
                <div className="p-2.5 rounded-lg bg-surface-container-low text-xs text-on-surface-variant">
                  {rpt.neuralInference}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
