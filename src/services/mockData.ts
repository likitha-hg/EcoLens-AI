import { LocationData, TelemetryStation, CitizenReport, SynthesizedIntelligence, ChatMessage } from '../types';

export const LOCATIONS: LocationData[] = [
  {
    id: 'bengaluru',
    name: 'Bengaluru, KA',
    shortCode: 'BLR',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    aqi: 118,
    maxAqi: 500,
    condition: 'Moderate',
    conditionText: 'Moderate Impact',
    inversionLayer: 'Micro-inversion Layer Present',
    summary: 'Air quality is currently elevated in central Bengaluru. Higher particulate matter (PM2.5: 42.8 µg/m³) combined with slow boundary-layer wind dispersion (6.2 km/h) is concentrating road-level emissions. Sensitive individuals, children, and runners should calibrate prolonged exertion.',
    primaryEmissionDriver: 'Vehicular transport & road construction dust along Silk Board junction corridor.',
    activeStationsCount: 3,
    dataFreshness: 98,
    lastUpdatedText: 'Updated 10m ago via CPCB & Sentinel-5P Satellite',
    coords: { lat: 12.9716, lng: 77.5946 },
    telemetry: {
      pm25: { value: 42.8, unit: 'µg/m³', comparison: '2.8x WHO' },
      pm10: { value: 84.1, unit: 'µg/m³', comparison: 'Elevated dust' },
      no2: { value: 31.4, unit: 'ppb', comparison: 'Auto-exhaust' },
      temp: 28.4,
      feelsLike: 30,
      uvIndex: 6,
      humidity: 62,
      windSpeed: 6.2,
      windDirection: 'ENE',
      precipitation: '0% dry',
      barometric: 1013.2,
      ventilationIndex: 'Low',
      ventilationSubtext: 'Pollutants linger near surface'
    },
    trend12h: [
      { time: '02:00', aqi: 78 },
      { time: '04:00', aqi: 82 },
      { time: '06:00', aqi: 98 },
      { time: '08:30', aqi: 142, isPeak: true },
      { time: '11:00', aqi: 124 },
      { time: '13:00', aqi: 118 }
    ],
    peakTrendLabel: 'Peak 142 at 08:30',
    stationName: 'Ground Station CPCB-04'
  },
  {
    id: 'delhi',
    name: 'New Delhi, DL',
    shortCode: 'DEL',
    city: 'New Delhi',
    state: 'Delhi NCR',
    country: 'India',
    aqi: 284,
    maxAqi: 500,
    condition: 'Severe',
    conditionText: 'Severe Impact',
    inversionLayer: 'Dense Inversion & Calm Surface Boundary',
    summary: 'Air quality in the National Capital Region is critically elevated due to agricultural biomass smoke advection and cold-pool subsidence trapping exhaust plumes across Anand Vihar and Punjabi Bagh.',
    primaryEmissionDriver: 'Regional crop residue burning, brick kilns & heavy diesel vehicular freight.',
    activeStationsCount: 6,
    dataFreshness: 99,
    lastUpdatedText: 'Updated 5m ago via DPCC & Sentinel-5P TROPOMI',
    coords: { lat: 28.6139, lng: 77.2090 },
    telemetry: {
      pm25: { value: 138.4, unit: 'µg/m³', comparison: '9.2x WHO' },
      pm10: { value: 245.0, unit: 'µg/m³', comparison: 'Severe haze' },
      no2: { value: 58.6, unit: 'ppb', comparison: 'Industrial/fleet' },
      temp: 24.1,
      feelsLike: 25,
      uvIndex: 4,
      humidity: 71,
      windSpeed: 3.1,
      windDirection: 'NW',
      precipitation: '0% dry',
      barometric: 1015.8,
      ventilationIndex: 'Low',
      ventilationSubtext: 'Stagnant boundary layer below 320m'
    },
    trend12h: [
      { time: '02:00', aqi: 220 },
      { time: '04:00', aqi: 240 },
      { time: '06:00', aqi: 295 },
      { time: '08:30', aqi: 310, isPeak: true },
      { time: '11:00', aqi: 288 },
      { time: '13:00', aqi: 284 }
    ],
    peakTrendLabel: 'Peak 310 at 08:30',
    stationName: 'Ground Station DPCC-Anand Vihar'
  },
  {
    id: 'mumbai',
    name: 'Mumbai, MH',
    shortCode: 'BOM',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    aqi: 88,
    maxAqi: 500,
    condition: 'Moderate',
    conditionText: 'Moderate Marine Layer',
    inversionLayer: 'Mild Coastal Inversion Breaking',
    summary: 'Moderate particulate conditions prevail along the western coast. Active sea-breeze circulation is dispersing inland combustion plumes toward the Thane creek.',
    primaryEmissionDriver: 'Coastal port logistics, coastal road reclamation & transport corridors.',
    activeStationsCount: 4,
    dataFreshness: 97,
    lastUpdatedText: 'Updated 15m ago via MPCB & MODIS Aqua',
    coords: { lat: 19.0760, lng: 72.8777 },
    telemetry: {
      pm25: { value: 29.5, unit: 'µg/m³', comparison: '1.9x WHO' },
      pm10: { value: 68.2, unit: 'µg/m³', comparison: 'Sea salt + dust' },
      no2: { value: 24.1, unit: 'ppb', comparison: 'Maritime diesel' },
      temp: 31.0,
      feelsLike: 36,
      uvIndex: 8,
      humidity: 78,
      windSpeed: 14.5,
      windDirection: 'WSW',
      precipitation: '10% humid',
      barometric: 1010.4,
      ventilationIndex: 'Good',
      ventilationSubtext: 'Active sea-breeze dispersion'
    },
    trend12h: [
      { time: '02:00', aqi: 65 },
      { time: '04:00', aqi: 70 },
      { time: '06:00', aqi: 82 },
      { time: '08:30', aqi: 104, isPeak: true },
      { time: '11:00', aqi: 92 },
      { time: '13:00', aqi: 88 }
    ],
    peakTrendLabel: 'Peak 104 at 08:30',
    stationName: 'Ground Station MPCB-Bandra'
  },
  {
    id: 'san-francisco',
    name: 'San Francisco, CA',
    shortCode: 'SFO',
    city: 'San Francisco',
    state: 'California',
    country: 'United States',
    aqi: 38,
    maxAqi: 500,
    condition: 'Good',
    conditionText: 'Optimal Marine Clean Air',
    inversionLayer: 'High Ventilation Marine Gate',
    summary: 'Pristine Pacific onshore westerly flow continues to sweep across the Golden Gate basin, keeping particulate concentrations well below federal NAAQS and WHO annual guidelines.',
    primaryEmissionDriver: 'Minor coastal maritime transit & urban light vehicle traffic.',
    activeStationsCount: 3,
    dataFreshness: 99,
    lastUpdatedText: 'Updated 8m ago via BAAQMD & GOES-18 Satellite',
    coords: { lat: 37.7749, lng: -122.4194 },
    telemetry: {
      pm25: { value: 8.8, unit: 'µg/m³', comparison: '0.6x WHO' },
      pm10: { value: 16.4, unit: 'µg/m³', comparison: 'Low background' },
      no2: { value: 11.2, unit: 'ppb', comparison: 'Urban baseline' },
      temp: 16.5,
      feelsLike: 15,
      uvIndex: 4,
      humidity: 74,
      windSpeed: 18.2,
      windDirection: 'WNW',
      precipitation: '0% clear',
      barometric: 1016.5,
      ventilationIndex: 'Good',
      ventilationSubtext: 'High-velocity coastal venting'
    },
    trend12h: [
      { time: '02:00', aqi: 28 },
      { time: '04:00', aqi: 30 },
      { time: '06:00', aqi: 36 },
      { time: '08:30', aqi: 44, isPeak: true },
      { time: '11:00', aqi: 40 },
      { time: '13:00', aqi: 38 }
    ],
    peakTrendLabel: 'Peak 44 at 08:30',
    stationName: 'Ground Station BAAQMD-Presidio'
  }
];

export const TELEMETRY_STATIONS: TelemetryStation[] = [
  {
    id: 'btm',
    code: 'Node #04-KA',
    name: 'BTM Layout Central Sensor',
    aqi: 118,
    status: 'Moderate AQI',
    statusColor: 'bg-[#fef3c7] text-[#92400e]',
    variance: '+18.4%',
    pm25: 42.8,
    pm10: 84.1,
    no2: 31.4,
    temp: '28.2°C',
    wind: '6.2 km/h ENE',
    rh: '64%',
    aiText: 'Particulate levels at this station spiked by 18% since 07:00 due to dense bottleneck congestion on Bannerghatta Rd. Prevailing 6.2 km/h east winds projected to dissipate stagnation by 14:00.',
    coords: { xPercent: 49.5, yPercent: 69 },
    freshness: '8 mins ago'
  },
  {
    id: 'silkboard',
    code: 'Node #09-KA',
    name: 'Central Silk Board Junction',
    aqi: 142,
    status: 'Unhealthy for Sensitive',
    statusColor: 'bg-error-container text-on-error-container',
    variance: '+26.1%',
    pm25: 58.4,
    pm10: 112.0,
    no2: 48.2,
    temp: '29.1°C',
    wind: '4.8 km/h E',
    rh: '58%',
    aiText: 'Heavy commercial freight movement combined with flyover ramp construction is generating high localized PM10 and carbon plumes. Advise sensitive demographic precautions.',
    coords: { xPercent: 54, yPercent: 66 },
    freshness: '12 mins ago'
  },
  {
    id: 'railway',
    code: 'Node #02-KA',
    name: 'City Railway Terminus',
    aqi: 96,
    status: 'Moderate AQI',
    statusColor: 'bg-[#fef3c7] text-[#92400e]',
    variance: '-4.2%',
    pm25: 34.0,
    pm10: 68.5,
    no2: 26.8,
    temp: '27.5°C',
    wind: '5.1 km/h NE',
    rh: '66%',
    aiText: 'Transit hub shows normal midday diurnal stabilization. Electrified rail lines maintain low stationary diesel footprint.',
    coords: { xPercent: 41, yPercent: 45 },
    freshness: '6 mins ago'
  },
  {
    id: 'hebbal',
    code: 'Node #01-KA',
    name: 'Hebbal Ecological Basin',
    aqi: 74,
    status: 'Good Conditions',
    statusColor: 'bg-primary-fixed-dim/30 text-primary',
    variance: '-12.0%',
    pm25: 21.5,
    pm10: 48.2,
    no2: 16.1,
    temp: '26.8°C',
    wind: '7.4 km/h ENE',
    rh: '70%',
    aiText: 'Strong aerated canopy and lake body microclimate are effectively trapping and scrubbing ambient particulates. Optimal running and outdoor window.',
    coords: { xPercent: 46, yPercent: 17 },
    freshness: '4 mins ago'
  }
];

export const INITIAL_CITIZEN_REPORTS: CitizenReport[] = [
  {
    id: 'rpt-8832',
    reportCode: '#RPT-8832',
    title: 'Smoke & Brush Fire',
    category: 'Open Burning',
    timeAgo: '18 mins ago',
    timestamp: 'Today, 08:54 AM',
    locationName: 'Outer Ring Road near Bellandur Junction, Bengaluru',
    description: '“Thick white smoke spreading across the service lane from a vacant plot. Strong odor of burnt dry foliage and plastics.”',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAkfCHUPNXIiW4KuE6zzDY0ko13lbDH2SIbLCXIZm_nBkQmu_DlL4W38pjNc6rF_igqGpoGodEedv-ohFT-qIhrQLU9H6IbIJ3nlzksRf8W-bn-lYgPhG01jhwPoxgByJgurV2F6WQJ2hW1z_70Ze6p8zXx5c1z9iTcnzVGvnteckO5b82rANvuhOt9Ezelrd0BWizmg1nXSdlclpShe9En-DV1OtbPDgU_p3GRv3Vwi9l9Ee5NP4mRDA',
    neuralInference: 'Computer vision confirms biomass combustion signature. Atmospheric wind vector (5 km/h ENE) is advecting elevated PM2.5 towards nearby Green Glen residential sectors.',
    spectralModel: 'Spectral Model v4.2',
    verifiedCount: 14,
    userVerified: false,
    stationCorroboration: 'Station #02 Corroborated',
    dispatchStatus: 'Dispatched: BBMP Environmental Cell',
    statusBadgeColor: 'bg-primary-fixed-dim',
    confidence: 91,
    coords: { xPercent: 64, yPercent: 62 }
  },
  {
    id: 'rpt-8829',
    reportCode: '#RPT-8829',
    title: 'Demolition Dust Cloud',
    category: 'Construction Dust',
    timeAgo: '42 mins ago',
    timestamp: 'Today, 08:30 AM',
    locationName: 'Sarjapur Main Road, Carmelaram',
    description: '“Heavy earthmover operations without water misting sprayers or green netting barriers. Visibility down to 50 meters on pedestrian path.”',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDAspULyTw6FLKWtViVmdQ_NfkHSPmuOM5hjr_qP-5VNnFyzy9BJ92FjSgKOcSbFl0_zryUfDK8KPXWSNCGCPp5fZp4YJ4Ki7rKnqCbDFZgzEuYsZie5fumZpW82dFMABJrpUHio6XMNUKjgPxTAfbYtyZdSQvalY0rG04MMMgr7EQFDHvdCNhI25l6P1HepJmwfFMpzK4tGRMk13wMl4w7CSFelNArEqPFyz9HO7X4t8y6y51tU1mmUQ',
    neuralInference: 'Matches localized PM10 micro-sensor surge (+88% baseline). Inversion layer conditions are keeping heavy particulate matter trapped near street level.',
    spectralModel: 'PM10: 142 µg/m³',
    verifiedCount: 9,
    userVerified: false,
    stationCorroboration: 'Automated Drone Tasked',
    dispatchStatus: 'Action Notice Issued',
    statusBadgeColor: 'bg-secondary',
    confidence: 88,
    coords: { xPercent: 56, yPercent: 56 }
  },
  {
    id: 'rpt-8814',
    reportCode: '#RPT-8814',
    title: 'Traffic Congestion Exhaust',
    category: 'Flaring & Emissions',
    timeAgo: '2 hours ago',
    timestamp: 'Today, 07:12 AM',
    locationName: 'Peenya Industrial Area Stage 2',
    description: '“Unusual dark exhaust from chemical processing plant stack between shift transitions. Heavy sulfurous smell detected by workers in adjacent fabrication shed.”',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCklnkah3fXgRFoSY4T99RWbrnBL5ILvV50uiArfx1vB7lX-um70v3qV17jGwhw4pinTt8MC3BadcFy5Pai41CkGhZDNmWJkEDLXhnBC3_jHiBGOv6gPRlsM4TMT_A7LLsEHULhMSm0g0IVL-vIfwbgBSHFEjz031vNbeeqROdKAjALsL8RZgRvnvinfMwZtgaQ0QaISca1Gsoi_Ua_nTSMqnugyN6wW3JchvrtDcuVxc9ITarK6udOTQ',
    neuralInference: 'Sentinel-5P tropospheric column passes show marginal SO₂ anomalies over Sector B. Ground telemetry remains within statutory limits, pending wind shift.',
    spectralModel: 'Satellite Cross-Ref',
    verifiedCount: 6,
    userVerified: false,
    stationCorroboration: 'Sensor Satellite Pass',
    dispatchStatus: 'Awaiting State Pollution Board Log',
    statusBadgeColor: 'bg-outline',
    confidence: 79,
    coords: { xPercent: 29, yPercent: 31 }
  },
  {
    id: 'rpt-8802',
    reportCode: '#RPT-8802',
    title: 'Water Froth & Effluent Influx',
    category: 'Water Body Concern',
    timeAgo: '3 hours ago',
    timestamp: 'Today, 06:15 AM',
    locationName: 'Varthur Lake Outlet Spillway',
    description: '“Foam formation along the weir gate following yesterday\'s rain. Detergent surfactant scum accumulating near pedestrian footbridge.”',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBwPobUxxven0-3uRsZw61X0Z436xh3a9MtWF4uvRIW3O6rVwj7JFOm1GV-TCeinp4BjoOOHk3ruZG9_BtAfUMXKl7GAORCipx0cPeA-apTLOR2oUnXDCRZ8kyauNmQbDLxj8ckNIIf5tnG3I_8npXYfd-VGzFlVUBLdrkvcNd4a63P-vclxWVZniF8a30oYxcbm9J9ZIDcx-X9wlRw-W3fAhbq0Fex3fcqvR37FRyS_oms4g_gtxz19A',
    neuralInference: 'Hydro-spectral classification detects surfactant and phosphorous surfactant concentrations above safe thresholds. Alert routed to Lake Development Authority.',
    spectralModel: 'Turbidity Anomaly',
    verifiedCount: 23,
    userVerified: false,
    stationCorroboration: '4 community photos attached',
    dispatchStatus: 'Escalated to Field Inspection',
    statusBadgeColor: 'bg-primary',
    confidence: 95,
    coords: { xPercent: 71, yPercent: 64 }
  }
];

export const SYNTHESIZED_INTELLIGENCE: SynthesizedIntelligence = {
  modelVersion: 'Model v4.2',
  bayesianConfidence: 94,
  atmosphericColumnAnalysis: `Bengaluru's ambient air is carrying moderate particulate pollution today. The combination of early morning thermal inversion layers and mild easterly breezes is trapping road dust and vehicular exhaust along major arterial corridors (Silk Board, Outer Ring Road, and Old Madras Road).`,
  healthImpactContext: `While healthy adults can perform normal outdoor routines without acute symptoms, runners, elderly residents, and children with asthma or bronchial sensitivities may experience mild mucosal irritation during peak traffic hours before noon.`,
  guidance: [
    {
      id: 'guidance-1',
      title: 'Optimal Outdoor Window',
      description: 'Schedule outdoor activities after 2:30 PM. Solar heating will break the morning inversion, creating upward dispersion.',
      highlightTime: '2:30 PM',
      badgeText: 'Recommended: High Confidence',
      badgeType: 'emerald',
      icon: 'directions_run'
    },
    {
      id: 'guidance-2',
      title: 'Commute Advisory',
      description: 'Keep vehicle cabin air recirculation ON and windows rolled up along Hosur Road and Outer Ring Road interchanges.',
      badgeText: 'Exposure Mitigation',
      badgeType: 'amber',
      icon: 'commute'
    },
    {
      id: 'guidance-3',
      title: 'Indoor Ventilation Window',
      description: 'Open westward-facing windows between 1:00 PM – 4:00 PM when particulate drops to safe levels (<30 µg/m³).',
      highlightTime: '1:00 PM – 4:00 PM',
      badgeText: 'Facility Optimization',
      badgeType: 'teal',
      icon: 'window'
    }
  ]
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'user',
    time: '9:41 AM',
    text: 'Why has the air felt so hazy around Indiranagar and Koramangala this morning, and what should I expect by afternoon?'
  },
  {
    id: 'msg-2',
    sender: 'ecolens',
    time: '9:42 AM',
    snapshot: {
      gridArea: 'Indiranagar & Koramangala Grid',
      radius: '4.2 km',
      pm25: { value: 48, benchmark: '3.2× WHO 24h limit', level: 'High' },
      boundaryLayer: { height: 450, ceilingText: 'Low morning ceiling' },
      surfaceWind: { vector: '4.8 km/h ENE', dispersionText: 'Stagnant dispersion' }
    },
    causalBreakdown: {
      primaryCause: 'atmospheric temperature inversion',
      bodyParagraph1: `The morning haze you're experiencing is primarily driven by an atmospheric temperature inversion. Overnight, clear skies allowed the surface to cool rapidly, trapping dense cooler air beneath a lid of warmer air at roughly 450 meters elevation.`,
      bodyParagraph2: `This thermal lid acts like a dome, trapping morning commute vehicular exhaust (100 Feet Road & Intermediate Ring Road) alongside ongoing metro construction particulates. With surface wind speeds at an extremely calm 4.8 km/h, these microscopic particles cannot disperse horizontally and remain suspended at eye and lung level.`
    },
    dispersionTimeline: {
      clearingExpected: 'Clearing Expected ~11:45 AM',
      forecasts: [
        { time: '10:00 AM', pm25: '48 µg/m³', status: 'Dense Haze' },
        { time: '11:30 AM', pm25: '36 µg/m³', status: 'Inversion Breaks' },
        { time: '02:00 PM', pm25: '28 µg/m³', status: '-40% Dispersion', isDrop: true },
        { time: '05:00 PM', pm25: '31 µg/m³', status: 'Evening Steady' }
      ],
      summaryText: 'As intense solar radiation warms ground temperatures past 11:30 AM, vertical convection currents will pierce the thermal lid. You will notice visible haze clearing as particulate concentrations drop by roughly 35% to 40% by 2:00 PM.'
    },
    recommendations: [
      {
        title: 'Home Ventilation',
        text: 'Keep east and street-facing windows sealed until 12:30 PM. Freely ventilate between 1:00 PM and 4:30 PM when vertical air mixing peaks.',
        icon: 'window'
      },
      {
        title: 'Outdoor Exercise',
        text: 'Postpone strenuous outdoor jogging or cycling around Indiranagar until afternoon. If heading out now, consider indoor alternatives.',
        icon: 'directions_run'
      },
      {
        title: 'Air Filtration',
        text: 'Keep HEPA filtration running on moderate mode if family members have asthma or respiratory allergies until the thermal inversion dissolves.',
        icon: 'air_purifier_gen'
      }
    ],
    crossSectionVisual: {
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDExj_sfsXH6HNbkjt4771EKG0WreHNGYjSRAglnoRLKFptZbSrmVqGXKCc07ba56c-7WW5MzhyRrp3gDkZjNangYdYfXQ9EL6e_eaY2uuJdRfcy1hGilEJ7IkBxMRF4Auvwir2AriWpA00Fo853S3uePBS47nCsnl0WTbQu21FLymudFYPP8jAcziZCGKs-6HKfTOZpG0A5v5NCZQShmNAKMBDSMMfxM19V-CEw8wThWtw6v1uW9btEw',
      caption: 'Inversion ceiling verified at 450m via Indiranagar LIDAR sounding',
      badgeText: 'Updated 12m ago'
    },
    sourceText: 'Synthesized from 3 local station telemetry streams & IMD micro-meteorological radar.',
    followUps: [
      'Show hourly PM2.5 curve',
      'Are there nearby fires reported?',
      'Compare with last month'
    ]
  }
];
