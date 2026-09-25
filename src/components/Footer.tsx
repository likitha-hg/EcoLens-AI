import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-surface-container-lowest border-t border-outline-variant/30 py-8 mt-auto">
      <div className="w-full px-4 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-4 max-w-[1560px] mx-auto">
        <div className="flex items-center gap-2">
          <span className="font-title-sm text-title-sm text-on-surface font-semibold">
            EcoLens AI
          </span>
          <span className="text-outline text-body-sm">•</span>
          <span className="font-body-sm text-body-sm text-on-surface-variant">
            Atmospheric &amp; Environmental Observability Platform
          </span>
        </div>
        <div className="flex items-center gap-6">
          <button
            onClick={() => alert('Telemetry Nodes: 14 active ground sensors connected across metropolitan canopy.')}
            className="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            Telemetry Nodes
          </button>
          <button
            onClick={() => alert('Satellite Ingestion: Level-3 Sentinel-5P TROPOMI column data calibrated every 3 hours.')}
            className="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            Satellite Ingestion API
          </button>
          <button
            onClick={() => alert('EcoLens AI is committed to open civic environmental data and privacy compliance.')}
            className="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            Privacy &amp; Compliance
          </button>
        </div>
        <div className="font-label-sm text-label-sm text-on-surface-variant">
          © 2025 EcoLens AI Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
