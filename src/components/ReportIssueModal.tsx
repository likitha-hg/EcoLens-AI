import React, { useState } from 'react';
import { CitizenReport, LocationData } from '../types';
import { environmentalService } from '../services/environmentalService';

interface ReportIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: LocationData;
  initialCoords?: { xPercent: number; yPercent: number; name?: string };
  onReportCreated: (report: CitizenReport) => void;
}

export const ReportIssueModal: React.FC<ReportIssueModalProps> = ({
  isOpen,
  onClose,
  currentLocation,
  initialCoords,
  onReportCreated
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CitizenReport['category']>('Open Burning');
  const [locationText, setLocationText] = useState(
    initialCoords?.name || `${currentLocation.city} Outer Ring Road, Near Ward 150`
  );
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string>(
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAkfCHUPNXIiW4KuE6zzDY0ko13lbDH2SIbLCXIZm_nBkQmu_DlL4W38pjNc6rF_igqGpoGodEedv-ohFT-qIhrQLU9H6IbIJ3nlzksRf8W-bn-lYgPhG01jhwPoxgByJgurV2F6WQJ2hW1z_70Ze6p8zXx5c1z9iTcnzVGvnteckO5b82rANvuhOt9Ezelrd0BWizmg1nXSdlclpShe9En-DV1OtbPDgU_p3GRv3Vwi9l9Ee5NP4mRDA'
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiDiagnostic, setAiDiagnostic] = useState<{
    hazard: string;
    confidence: number;
    physics: string;
  }>({
    hazard: 'Hydrocarbon & Biomass combustion plume',
    confidence: 91,
    physics:
      'Computer vision confirms biomass combustion signature. Atmospheric wind vector is advecting elevated PM2.5 towards nearby residential sectors.'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const categories: CitizenReport['category'][] = [
    'Open Burning',
    'Construction Dust',
    'Flaring & Emissions',
    'Water Body Concern',
    'Waste Accumulation',
    'Odour / VOC Spike'
  ];

  const presetImages = [
    {
      name: 'Smoke Plume',
      category: 'Open Burning' as const,
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAkfCHUPNXIiW4KuE6zzDY0ko13lbDH2SIbLCXIZm_nBkQmu_DlL4W38pjNc6rF_igqGpoGodEedv-ohFT-qIhrQLU9H6IbIJ3nlzksRf8W-bn-lYgPhG01jhwPoxgByJgurV2F6WQJ2hW1z_70Ze6p8zXx5c1z9iTcnzVGvnteckO5b82rANvuhOt9Ezelrd0BWizmg1nXSdlclpShe9En-DV1OtbPDgU_p3GRv3Vwi9l9Ee5NP4mRDA'
    },
    {
      name: 'Construction Dust',
      category: 'Construction Dust' as const,
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDAspULyTw6FLKWtViVmdQ_NfkHSPmuOM5hjr_qP-5VNnFyzy9BJ92FjSgKOcSbFl0_zryUfDK8KPXWSNCGCPp5fZp4YJ4Ki7rKnqCbDFZgzEuYsZie5fumZpW82dFMABJrpUHio6XMNUKjgPxTAfbYtyZdSQvalY0rG04MMMgr7EQFDHvdCNhI25l6P1HepJmwfFMpzK4tGRMk13wMl4w7CSFelNArEqPFyz9HO7X4t8y6y51tU1mmUQ'
    },
    {
      name: 'Water Froth',
      category: 'Water Body Concern' as const,
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBwPobUxxven0-3uRsZw61X0Z436xh3a9MtWF4uvRIW3O6rVwj7JFOm1GV-TCeinp4BjoOOHk3ruZG9_BtAfUMXKl7GAORCipx0cPeA-apTLOR2oUnXDCRZ8kyauNmQbDLxj8ckNIIf5tnG3I_8npXYfd-VGzFlVUBLdrkvcNd4a63P-vclxWVZniF8a30oYxcbm9J9ZIDcx-X9wlRw-W3fAhbq0Fex3fcqvR37FRyS_oms4g_gtxz19A'
    }
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async event => {
        const dataUrl = event.target?.result as string;
        setImagePreview(dataUrl);
        setIsAnalyzing(true);
        const res = await environmentalService.analyzeUploadedImage(dataUrl, selectedCategory);
        setIsAnalyzing(false);
        setAiDiagnostic({
          hazard: res.hazardDetected,
          confidence: res.confidence,
          physics: res.physicsAssessment
        });
        setSelectedCategory(res.recommendedCategory);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePresetSelect = async (preset: (typeof presetImages)[0]) => {
    setImagePreview(preset.url);
    setSelectedCategory(preset.category);
    setIsAnalyzing(true);
    const res = await environmentalService.analyzeUploadedImage(preset.url, preset.category);
    setIsAnalyzing(false);
    setAiDiagnostic({
      hazard: res.hazardDetected,
      confidence: res.confidence,
      physics: res.physicsAssessment
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      const newReport = environmentalService.addCitizenReport({
        title: `${selectedCategory} Observation`,
        category: selectedCategory,
        locationName: locationText || `${currentLocation.city} Metropolitan Area`,
        description:
          description.trim() ||
          `Citizen reported ${selectedCategory.toLowerCase()} incident near ${locationText}. Visible aerosol plumes present in immediate boundary layer.`,
        photoUrl: imagePreview,
        neuralInference: aiDiagnostic.physics,
        spectralModel: `Spectral Model v4.2`,
        stationCorroboration: `Station #${Math.floor(1 + Math.random() * 4)} Corroborated`,
        dispatchStatus: `Dispatched: ${currentLocation.shortCode} Environmental Cell`,
        statusBadgeColor: 'bg-primary-fixed-dim',
        confidence: aiDiagnostic.confidence,
        coords: initialCoords
          ? { xPercent: initialCoords.xPercent, yPercent: initialCoords.yPercent }
          : { xPercent: 50 + (Math.random() * 20 - 10), yPercent: 50 + (Math.random() * 20 - 10) }
      });

      setIsSubmitting(false);
      onReportCreated(newReport);
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-surface-container-lowest w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-outline-variant/40 animate-scaleUp">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-surface-container-low flex items-center justify-between border-b border-outline-variant/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">add_a_photo</span>
            </div>
            <div>
              <h3 className="font-title-lg text-title-lg font-semibold text-on-surface">
                Submit Environmental Observation
              </h3>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Automated Sensor Corroboration Pipeline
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

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex flex-col gap-5">
          {/* Step 1: Visual Documentation */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="font-title-sm text-title-sm font-semibold text-on-surface">
                1. Visual Documentation &amp; Image Capture
              </label>
              <span className="font-label-sm text-[11px] text-primary">Required for AI Validation</span>
            </div>

            {/* Upload Zone */}
            <div className="relative p-5 rounded-xl bg-surface-container border border-dashed border-outline-variant flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-surface-container-high transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
                title="Upload image"
              />
              <span className="material-symbols-outlined text-primary text-[32px]">cloud_upload</span>
              <span className="font-title-sm text-title-sm text-on-surface font-semibold">
                Drop photo or tap to browse camera/files
              </span>
              <span className="font-body-sm text-body-sm text-outline text-center">
                Geo-coordinates and EXIF timestamp extracted automatically
              </span>
            </div>

            {/* Quick Presets for Demo */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <span className="text-[11px] font-label-sm text-outline">Or test sample capture:</span>
              {presetImages.map(preset => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-xs font-medium text-on-surface flex items-center gap-1 cursor-pointer"
                >
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>

            {/* Image Preview & AI Scan Status */}
            {imagePreview && (
              <div className="relative rounded-xl overflow-hidden h-36 bg-surface-container-high border border-outline-variant/30 mt-1">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-inverse-surface/60 backdrop-blur-xs flex items-center justify-center text-on-primary gap-2">
                    <span className="material-symbols-outlined animate-spin text-[24px]">refresh</span>
                    <span className="font-title-sm text-title-sm font-semibold">
                      Running Spectral Neural Analysis...
                    </span>
                  </div>
                )}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-surface-container-lowest/90 text-primary font-label-sm text-xs font-semibold flex items-center gap-1 shadow-xs">
                  <span className="material-symbols-outlined text-[14px]">verified</span>
                  Attached
                </div>
              </div>
            )}
          </div>

          {/* Real-Time AI Inference Diagnostic Box */}
          <div className="p-4 rounded-xl bg-secondary-container/20 border border-secondary-container/40 flex flex-col gap-2">
            <div className="flex items-center justify-between text-secondary">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider">
                  Real-Time AI Inference Diagnostic
                </span>
              </div>
              <span className="font-label-sm text-label-sm bg-surface-container-lowest px-2 py-0.5 rounded text-on-surface font-mono shadow-2xs font-semibold">
                Confidence: {aiDiagnostic.confidence}%
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface leading-snug">
              <strong>Detected Hazard:</strong> {aiDiagnostic.hazard}
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
              {aiDiagnostic.physics}
            </p>
            <div className="p-2 rounded-lg bg-surface-container text-on-surface-variant font-label-sm text-label-sm border-l-2 border-primary">
              <span className="font-semibold text-on-surface">Uncertainty Protocol:</span> Observation is logged tentatively until corroborated by local IoT station spikes.
            </div>
          </div>

          {/* Step 2: Observation Classification */}
          <div className="flex flex-col gap-2">
            <label className="font-title-sm text-title-sm font-semibold text-on-surface">
              2. Observation Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map(cat => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`p-2.5 rounded-lg text-body-sm transition-all text-left flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-primary text-on-primary font-semibold shadow-xs'
                        : 'bg-surface-container text-on-surface-variant font-medium hover:bg-surface-container-high'
                    }`}
                  >
                    <span className="truncate">{cat}</span>
                    {isSelected && (
                      <span className="material-symbols-outlined text-[16px] shrink-0 ml-1">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Location & Ground Context */}
          <div className="flex flex-col gap-2">
            <label className="font-title-sm text-title-sm font-semibold text-on-surface">
              3. Location &amp; Ground Context
            </label>
            <div className="relative">
              <input
                value={locationText}
                onChange={e => setLocationText(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container text-on-surface text-body-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary shadow-xs border border-outline-variant/30"
                type="text"
                placeholder="Street address, intersection, or ward..."
              />
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-primary">
                my_location
              </span>
            </div>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full p-3 rounded-lg bg-surface-container text-on-surface text-body-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-xs resize-none border border-outline-variant/30 placeholder:text-outline"
              placeholder="Describe the source, odor, scale, or immediate health hazards to nearby pedestrians..."
              rows={3}
            ></textarea>
          </div>

          {/* Modal Footer */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-outline-variant/30">
            <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
              Data secured to civic public ledger
            </span>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-on-surface-variant hover:text-on-surface font-title-sm text-title-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-container disabled:opacity-50 text-on-primary font-title-sm text-title-sm font-semibold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                {isSubmitting ? (
                  <>
                    <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>
                    <span>Processing Ingestion...</span>
                  </>
                ) : (
                  <span>Corroborate &amp; Broadcast</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
