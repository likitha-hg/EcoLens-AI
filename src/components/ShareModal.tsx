import React, { useState } from 'react';
import { LocationData } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: LocationData;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, location }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const briefingText = `EcoLens AI Environmental Intelligence Briefing for ${location.name}:
- Air Quality Index: ${location.aqi} / 500 (${location.condition} Impact)
- PM2.5: ${location.telemetry.pm25.value} µg/m³ (${location.telemetry.pm25.comparison})
- Atmospheric State: ${location.telemetry.temp}°C, Humidity: ${location.telemetry.humidity}%, Wind: ${location.telemetry.windSpeed} km/h ${location.telemetry.windDirection}
- Ventilation Index: ${location.telemetry.ventilationIndex}
- Inversion Status: ${location.inversionLayer}
- Key Driver: ${location.primaryEmissionDriver}
Access live telemetry & citizen reports on EcoLens AI.`;

  const handleCopy = () => {
    navigator.clipboard?.writeText?.(briefingText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-outline-variant/40 animate-scaleUp">
        {/* Header */}
        <div className="px-6 py-4 bg-surface-container-low flex items-center justify-between border-b border-outline-variant/30">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[22px]">share</span>
            <h3 className="font-title-lg text-title-lg font-semibold text-on-surface">
              Share Environmental Briefing
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col gap-4">
          <p className="font-body-md text-body-md text-on-surface-variant">
            Export a snapshot of the current atmospheric telemetry and synthesized health guidance for {location.name}.
          </p>

          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 font-mono text-xs text-on-surface whitespace-pre-wrap leading-relaxed">
            {briefingText}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={handleCopy}
              className="flex-1 py-2.5 px-4 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-title-sm text-title-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Briefing Copied to Clipboard!' : 'Copy Formatted Briefing'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-surface-container-low text-xs text-on-surface-variant flex items-center justify-between border-t border-outline-variant/20">
          <span>Compliant with open data &amp; civic observation protocols</span>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface font-medium cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
