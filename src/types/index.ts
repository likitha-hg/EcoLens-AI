export type ScreenTab = 'overview' | 'explore-map' | 'environmental-reports' | 'ai-assistant';

export interface LocationData {
  id: string;
  name: string;
  shortCode: string;
  city: string;
  state: string;
  country: string;
  aqi: number;
  maxAqi: number;
  condition: 'Good' | 'Moderate' | 'Sensitive' | 'Unhealthy' | 'Severe';
  conditionText: string;
  inversionLayer: string;
  summary: string;
  primaryEmissionDriver: string;
  activeStationsCount: number;
  dataFreshness: number;
  lastUpdatedText: string;
  coords: { lat: number; lng: number };
  telemetry: {
    pm25: { value: number; unit: string; comparison: string };
    pm10: { value: number; unit: string; comparison: string };
    no2: { value: number; unit: string; comparison: string };
    temp: number;
    feelsLike: number;
    uvIndex: number;
    humidity: number;
    windSpeed: number;
    windDirection: string;
    precipitation: string;
    barometric: number;
    ventilationIndex: 'Low' | 'Moderate' | 'Good';
    ventilationSubtext: string;
  };
  trend12h: Array<{ time: string; aqi: number; isPeak?: boolean }>;
  peakTrendLabel: string;
  stationName: string;
}

export interface TelemetryStation {
  id: string;
  code: string;
  name: string;
  aqi: number;
  status: string;
  statusColor: string;
  variance: string;
  pm25: number;
  pm10: number;
  no2: number;
  temp: string;
  wind: string;
  rh: string;
  aiText: string;
  coords: { xPercent: number; yPercent: number };
  freshness: string;
}

export interface CitizenReport {
  id: string;
  reportCode: string;
  title: string;
  category: 'Open Burning' | 'Construction Dust' | 'Flaring & Emissions' | 'Water Body Concern' | 'Waste Accumulation' | 'Odour / VOC Spike';
  timeAgo: string;
  timestamp: string;
  locationName: string;
  description: string;
  photoUrl: string;
  neuralInference: string;
  spectralModel: string;
  verifiedCount: number;
  userVerified?: boolean;
  stationCorroboration: string;
  dispatchStatus: string;
  statusBadgeColor?: string;
  confidence: number;
  coords: { xPercent: number; yPercent: number };
}

export interface PrescriptiveGuidance {
  id: string;
  title: string;
  description: string;
  highlightTime?: string;
  badgeText: string;
  badgeType: 'emerald' | 'amber' | 'teal';
  icon: string;
}

export interface SynthesizedIntelligence {
  modelVersion: string;
  bayesianConfidence: number;
  atmosphericColumnAnalysis: string;
  healthImpactContext: string;
  guidance: PrescriptiveGuidance[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ecolens';
  time: string;
  text?: string;
  capabilityUsed?: 'local-telemetry' | 'maps-grounding' | 'search-grounding' | 'gemini-live' | 'speech-to-text';
  groundingSources?: Array<{
    title: string;
    url: string;
    snippet?: string;
    type: 'web' | 'map' | 'station';
  }>;
  mapPlaces?: Array<{
    name: string;
    uri?: string;
    snippet?: string;
  }>;
  audioBase64?: string;
  snapshot?: {
    gridArea: string;
    radius: string;
    pm25: { value: number; benchmark: string; level: string };
    boundaryLayer: { height: number; ceilingText: string };
    surfaceWind: { vector: string; dispersionText: string };
  };
  causalBreakdown?: {
    primaryCause: string;
    bodyParagraph1: string;
    bodyParagraph2: string;
  };
  dispersionTimeline?: {
    clearingExpected: string;
    forecasts: Array<{ time: string; pm25: string; status: string; isDrop?: boolean }>;
    summaryText: string;
  };
  recommendations?: Array<{
    title: string;
    text: string;
    icon: string;
  }>;
  crossSectionVisual?: {
    imageUrl: string;
    caption: string;
    badgeText: string;
  };
  sourceText?: string;
  followUps?: string[];
}
