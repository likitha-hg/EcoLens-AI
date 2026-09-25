import React, { useState } from 'react';
import { LocationData } from '../types';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  locations: LocationData[];
  currentLocationId: string;
  onSelectLocation: (locationId: string) => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  locations,
  currentLocationId,
  onSelectLocation
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const filteredLocations = locations.filter(loc =>
    loc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loc.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loc.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loc.shortCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-outline-variant/40 animate-scaleUp">
        {/* Header */}
        <div className="px-6 py-4 bg-surface-container-low flex items-center justify-between border-b border-outline-variant/30">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[22px]">location_on</span>
            <h3 className="font-title-lg text-title-lg font-semibold text-on-surface">
              Select Monitoring Canopy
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

        {/* Search */}
        <div className="p-4 border-b border-outline-variant/20">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-outline text-[18px]">
              search
            </span>
            <input
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search city, station code, or region..."
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-low text-on-surface text-body-sm focus:outline-none focus:ring-2 focus:ring-primary border border-outline-variant/30"
              autoFocus
            />
          </div>
        </div>

        {/* List of Locations */}
        <div className="p-4 max-h-80 overflow-y-auto flex flex-col gap-2">
          {filteredLocations.map(loc => {
            const isSelected = loc.id === currentLocationId;
            return (
              <button
                key={loc.id}
                onClick={() => {
                  onSelectLocation(loc.id);
                  onClose();
                }}
                className={`p-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-primary-container/20 border-primary text-on-surface'
                    : 'bg-surface-container-low hover:bg-surface-container border-outline-variant/20 text-on-surface'
                }`}
                type="button"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center font-mono font-bold text-xs text-primary">
                    {loc.shortCode}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-title-sm text-title-sm font-semibold">{loc.name}</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      {loc.activeStationsCount} Telemetry Nodes • {loc.country}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label-sm text-xs font-semibold ${
                      loc.condition === 'Good'
                        ? 'bg-emerald-50 text-emerald-800'
                        : loc.condition === 'Moderate'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-rose-50 text-rose-800'
                    }`}
                  >
                    AQI {loc.aqi} • {loc.condition}
                  </span>
                  {isSelected && (
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      check_circle
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 bg-surface-container-low text-xs text-on-surface-variant flex items-center justify-between border-t border-outline-variant/20">
          <span>Real-time CPCB, DPCC &amp; Sentinel satellite feed sync</span>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface font-medium cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
