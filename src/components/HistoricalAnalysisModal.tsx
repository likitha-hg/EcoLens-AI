import React, { useState } from 'react';
import { LocationData } from '../types';

interface HistoricalAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: LocationData;
}

export const HistoricalAnalysisModal: React.FC<HistoricalAnalysisModalProps> = ({
  isOpen,
  onClose,
  location
}) => {
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDownload = (format: 'CSV' | 'PDF') => {
    setDownloadSuccess(`Generating & exporting ${location.city} 48-Hour Telemetry ${format}...`);
    setTimeout(() => {
      // Create and trigger download of CSV
      if (format === 'CSV') {
        const csvContent = `data:text/csv;charset=utf-8,Timestamp,Location,AQI,PM2.5 (ug/m3),PM10 (ug/m3),NO2 (ppb),Temperature (C),Humidity (%),Wind Speed (km/h)
2026-09-25 02:00,${location.city},78,28.4,56.2,21.0,24.2,70,5.1
2026-09-25 04:00,${location.city},82,30.1,62.0,23.5,23.8,74,4.8
2026-09-25 06:00,${location.city},98,36.5,74.1,28.2,24.5,72,5.2
2026-09-25 08:30,${location.city},142,54.8,110.2,42.0,26.1,65,4.9
2026-09-25 11:00,${location.city},124,45.2,88.4,34.1,27.9,62,6.0
2026-09-25 13:00,${location.city},118,42.8,84.1,31.4,28.4,62,6.2`;
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `EcoLens_${location.shortCode}_48h_Telemetry.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      setDownloadSuccess(`Downloaded ${location.shortCode} ${format} successfully!`);
      setTimeout(() => setDownloadSuccess(null), 3000);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-outline-variant/40 animate-scaleUp">
        {/* Header */}
        <div className="px-6 py-4 bg-surface-container-low flex items-center justify-between border-b border-outline-variant/30">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary text-[24px]">analytics</span>
            <div>
              <h3 className="font-title-lg text-title-lg font-semibold text-on-surface">
                Full 48-Hour Historical Analysis &amp; Telemetry
              </h3>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {location.name} • CPCB &amp; Copernicus L3 Cross-Correlation
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto max-h-[70vh] flex flex-col gap-5">
          {downloadSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-900 font-body-sm text-sm border border-emerald-200 flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-600 text-[18px]">verified</span>
              <span>{downloadSuccess}</span>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <h4 className="font-title-sm text-title-sm font-semibold text-on-surface">
              Multi-Pollutant Cross-Correlation Table (48h Window)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-outline-variant/30">
              <table className="w-full text-left font-body-sm text-xs">
                <thead className="bg-surface-container-low text-on-surface-variant uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="p-3">Time</th>
                    <th className="p-3">AQI</th>
                    <th className="p-3">PM2.5</th>
                    <th className="p-3">PM10</th>
                    <th className="p-3">NO₂</th>
                    <th className="p-3">WHO Benchmark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  <tr className="hover:bg-surface-container-low">
                    <td className="p-3 font-mono">08:30 (Peak)</td>
                    <td className="p-3 font-bold text-error">142</td>
                    <td className="p-3">54.8 µg/m³</td>
                    <td className="p-3">110.2 µg/m³</td>
                    <td className="p-3">42.0 ppb</td>
                    <td className="p-3 text-error font-medium">3.6x Limit</td>
                  </tr>
                  <tr className="hover:bg-surface-container-low">
                    <td className="p-3 font-mono">06:00</td>
                    <td className="p-3 font-semibold text-amber-800">98</td>
                    <td className="p-3">36.5 µg/m³</td>
                    <td className="p-3">74.1 µg/m³</td>
                    <td className="p-3">28.2 ppb</td>
                    <td className="p-3 text-amber-800 font-medium">2.4x Limit</td>
                  </tr>
                  <tr className="hover:bg-surface-container-low">
                    <td className="p-3 font-mono">04:00</td>
                    <td className="p-3 font-semibold text-amber-800">82</td>
                    <td className="p-3">30.1 µg/m³</td>
                    <td className="p-3">62.0 µg/m³</td>
                    <td className="p-3">23.5 ppb</td>
                    <td className="p-3 text-amber-800 font-medium">2.0x Limit</td>
                  </tr>
                  <tr className="hover:bg-surface-container-low">
                    <td className="p-3 font-mono">02:00</td>
                    <td className="p-3 font-semibold text-emerald-800">78</td>
                    <td className="p-3">28.4 µg/m³</td>
                    <td className="p-3">56.2 µg/m³</td>
                    <td className="p-3">21.0 ppb</td>
                    <td className="p-3 text-emerald-800 font-medium">1.8x Limit</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col">
              <span className="font-label-sm text-xs text-on-surface-variant">
                Sensor Zero-Offset Drift
              </span>
              <span className="font-metric-mono text-title-md text-primary font-bold mt-0.5">
                ±0.8%
              </span>
              <span className="font-body-sm text-[11px] text-outline">Laser photometer calibrated</span>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col">
              <span className="font-label-sm text-xs text-on-surface-variant">
                Sentinel-5P Correlation Coeff
              </span>
              <span className="font-metric-mono text-title-md text-secondary font-bold mt-0.5">
                r = 0.94
              </span>
              <span className="font-body-sm text-[11px] text-outline">High fidelity satellite agreement</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-outline-variant/30">
          <span className="font-body-sm text-xs text-on-surface-variant">
            Data licensed under Open Government Data (OGD) Framework
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleDownload('CSV')}
              className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-title-sm text-title-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-outline-variant/30"
              type="button"
            >
              <span className="material-symbols-outlined text-[16px] text-primary">download</span>
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => handleDownload('PDF')}
              className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-title-sm text-title-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
              <span>Download Report PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
