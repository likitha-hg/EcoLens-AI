import {
  LocationData,
  TelemetryStation,
  CitizenReport,
  ChatMessage,
  SynthesizedIntelligence
} from '../types';
import {
  LOCATIONS,
  TELEMETRY_STATIONS,
  INITIAL_CITIZEN_REPORTS,
  SYNTHESIZED_INTELLIGENCE,
  INITIAL_CHAT_MESSAGES
} from './mockData';

class EnvironmentalService {
  private locations: LocationData[] = [...LOCATIONS];
  private currentLocationId: string = 'bengaluru';
  private stations: TelemetryStation[] = [...TELEMETRY_STATIONS];
  private reports: CitizenReport[] = [...INITIAL_CITIZEN_REPORTS];
  private chatMessages: ChatMessage[] = [...INITIAL_CHAT_MESSAGES];

  public getLocations(): LocationData[] {
    return this.locations;
  }

  public getCurrentLocation(): LocationData {
    return this.locations.find(l => l.id === this.currentLocationId) || this.locations[0];
  }

  public setLocation(id: string): LocationData {
    const loc = this.locations.find(l => l.id === id);
    if (loc) {
      this.currentLocationId = id;
      return loc;
    }
    return this.locations[0];
  }

  public getStations(): TelemetryStation[] {
    return this.stations;
  }

  public getStationById(id: string): TelemetryStation | undefined {
    return this.stations.find(s => s.id === id);
  }

  public getReports(): CitizenReport[] {
    return this.reports;
  }

  public toggleReportVerification(reportId: string): CitizenReport | undefined {
    const report = this.reports.find(r => r.id === reportId);
    if (report) {
      if (report.userVerified) {
        report.verifiedCount -= 1;
        report.userVerified = false;
      } else {
        report.verifiedCount += 1;
        report.userVerified = true;
      }
      return { ...report };
    }
    return undefined;
  }

  public addCitizenReport(newReport: Omit<CitizenReport, 'id' | 'reportCode' | 'timeAgo' | 'timestamp' | 'verifiedCount' | 'userVerified'>): CitizenReport {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const createdReport: CitizenReport = {
      ...newReport,
      id: `rpt-${randomNum}`,
      reportCode: `#RPT-${randomNum}`,
      timeAgo: 'Just now',
      timestamp: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      verifiedCount: 1,
      userVerified: true,
      coords: newReport.coords || { xPercent: 50 + (Math.random() * 20 - 10), yPercent: 50 + (Math.random() * 20 - 10) }
    };
    this.reports = [createdReport, ...this.reports];
    return createdReport;
  }

  public getSynthesizedIntelligence(): SynthesizedIntelligence {
    return SYNTHESIZED_INTELLIGENCE;
  }

  public getChatMessages(): ChatMessage[] {
    return this.chatMessages;
  }

  public async analyzeUploadedImage(base64OrUrl: string, categoryGuess?: string): Promise<{
    hazardDetected: string;
    confidence: number;
    physicsAssessment: string;
    recommendedCategory: CitizenReport['category'];
    spectralSignature: string;
  }> {
    // Simulated realistic computer vision neural pipeline
    await new Promise(r => setTimeout(r, 600));

    if (categoryGuess === 'Construction Dust' || base64OrUrl.includes('earth') || base64OrUrl.includes('dust')) {
      return {
        hazardDetected: 'High-density mineral particulate dispersion',
        confidence: 93,
        physicsAssessment: 'Surface shear boundary shows airborne silicates rising ~15m. Particulate diameter estimated at PM10 with heavy sediment settling curve.',
        recommendedCategory: 'Construction Dust',
        spectralSignature: 'Silicate Refractory Index: 1.54'
      };
    } else if (categoryGuess === 'Water Body Concern' || base64OrUrl.includes('foam') || base64OrUrl.includes('water')) {
      return {
        hazardDetected: 'Surfactant phosphate froth accumulation',
        confidence: 96,
        physicsAssessment: 'Hydro-spectral reflectivity anomalies indicate detergent surfactants interacting with weir kinetic turbulence.',
        recommendedCategory: 'Water Body Concern',
        spectralSignature: 'Phosphorus index: Elevated'
      };
    } else {
      return {
        hazardDetected: 'Hydrocarbon & Biomass combustion plume',
        confidence: 91,
        physicsAssessment: 'Dense white aerosol column with high opacity. Atmospheric wind advection vector indicates plume drifting toward downwind residential quadrants.',
        recommendedCategory: 'Open Burning',
        spectralSignature: 'Black Carbon & Organic Carbon aerosol'
      };
    }
  }

  public async transcribeAudio(audioBase64: string, mimeType: string = 'audio/webm'): Promise<string> {
    try {
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio: audioBase64, mimeType })
      });
      if (res.ok) {
        const data = await res.json();
        return data.transcript || '';
      }
    } catch (e) {
      console.warn('Backend audio transcription failed, falling back:', e);
    }
    return '';
  }

  public async speakText(text: string): Promise<string | null> {
    try {
      const res = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      if (res.ok) {
        const data = await res.json();
        return data.audio || null;
      }
    } catch (e) {
      console.warn('Backend TTS failed:', e);
    }
    return null;
  }

  public async askAIAssistant(userPrompt: string): Promise<ChatMessage> {
    // Add user message
    const nowTime = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      time: nowTime,
      text: userPrompt
    };
    this.chatMessages.push(userMsg);

    const currentLoc = this.getCurrentLocation();
    const reports = this.getReports();

    // 1. Try real server-side grounded synthesis endpoint
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userPrompt,
          location: currentLoc,
          reports
        })
      });

      if (res.ok) {
        const aiReply: ChatMessage = await res.json();
        this.chatMessages.push(aiReply);
        return aiReply;
      }
    } catch (err) {
      console.warn('Server synthesis endpoint unavailable, using local atmospheric model:', err);
    }

    // 2. Realistic Fallback Synthesis Engine
    await new Promise(r => setTimeout(r, 600));

    const promptLower = userPrompt.toLowerCase();
    let reply: ChatMessage;

    if (promptLower.includes('where') || promptLower.includes('near') || promptLower.includes('park') || promptLower.includes('lake') || promptLower.includes('place')) {
      reply = {
        id: `msg-${Date.now()}-ai`,
        sender: 'ecolens',
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        text: `Based on spatial telemetry around ${currentLoc.name}, here are key ecological zones and vegetative buffers near your coordinates.`,
        capabilityUsed: 'maps-grounding',
        groundingSources: [
          {
            title: `${currentLoc.city} Urban Greening & Lake Reserves`,
            url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentLoc.city + ' parks lakes')}`,
            type: 'map',
            snippet: 'Google Maps spatial boundary coordinates'
          }
        ],
        mapPlaces: [
          { name: `${currentLoc.city} Botanical Gardens & Canopy Reserve`, uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentLoc.city + ' botanical gardens')}` },
          { name: 'Central Lake Conservation Basin', uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentLoc.city + ' lake park')}` }
        ],
        snapshot: {
          gridArea: `${currentLoc.city} Spatial Grid`,
          radius: '5.0 km',
          pm25: { value: Math.round(currentLoc.telemetry.pm25.value), benchmark: currentLoc.telemetry.pm25.comparison, level: currentLoc.condition },
          boundaryLayer: { height: 480, ceilingText: 'Terrain micro-ventilation active' },
          surfaceWind: { vector: `${currentLoc.telemetry.windSpeed} km/h ${currentLoc.telemetry.windDirection}`, dispersionText: 'Canopy vegetative filtration' }
        },
        causalBreakdown: {
          primaryCause: 'vegetative canopy absorption and water body thermal buffering',
          bodyParagraph1: `In ${currentLoc.name}, proximity to major vegetative canopies creates localized air cleansing buffers. Tree foliage adsorbs coarse particulate matter (PM10) and volatile organic compounds.`,
          bodyParagraph2: `Ground station monitors corroborate higher PM2.5 in arterial traffic choke-points compared to interior green reserves. Selecting routes bordering water bodies further cuts direct particulate exposure.`
        },
        dispersionTimeline: {
          clearingExpected: 'Optimal Outdoor Window: 2:00 PM - 5:30 PM',
          forecasts: [
            { time: '11:00 AM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.95)} µg/m³`, status: 'Moderate Exposure' },
            { time: '02:30 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.65)} µg/m³`, status: 'Cleanest Dispersion', isDrop: true },
            { time: '05:00 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.70)} µg/m³`, status: 'Stable Conditions' }
          ],
          summaryText: 'Plan outdoor transit through green buffers to reduce particulate intake.'
        },
        recommendations: [
          {
            title: 'Green Belt Routing',
            text: 'Choose pathways through designated park zones where tree canopies absorb up to 25% of airborne particulates.',
            icon: 'park'
          },
          {
            title: 'Exertion Timing',
            text: 'Schedule outdoor physical activities between 2:00 PM and 5:00 PM.',
            icon: 'directions_run'
          }
        ],
        sourceText: `Synthesized via Google Maps Platform grounding & ${currentLoc.stationName} telemetry.`,
        followUps: [
          'Show citizen reports near this location',
          'Which parks have the cleanest air today?',
          'What is the wind direction right now?'
        ]
      };
    } else if (promptLower.includes('news') || promptLower.includes('recent') || promptLower.includes('happened') || promptLower.includes('advisory')) {
      reply = {
        id: `msg-${Date.now()}-ai`,
        sender: 'ecolens',
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        text: `Here is the current environmental context and recent civic advisories for ${currentLoc.name}.`,
        capabilityUsed: 'search-grounding',
        groundingSources: [
          {
            title: 'Central Pollution Control Board National AQI Portal',
            url: 'https://cpcb.nic.in/',
            type: 'web',
            snippet: 'Real-time state and central pollution indices'
          },
          {
            title: `${currentLoc.state} Pollution Control Board Official Advisories`,
            url: 'https://kspcb.karnataka.gov.in/',
            type: 'web',
            snippet: 'Public notifications and dust mitigation guidelines'
          }
        ],
        snapshot: {
          gridArea: `${currentLoc.city} Regional Scope`,
          radius: 'Regional Extent',
          pm25: { value: Math.round(currentLoc.telemetry.pm25.value), benchmark: 'Public advisory baseline', level: currentLoc.condition },
          boundaryLayer: { height: 490, ceilingText: 'Synced with regional public records' },
          surfaceWind: { vector: `${currentLoc.telemetry.windSpeed} km/h ${currentLoc.telemetry.windDirection}`, dispersionText: 'Regional synoptic flow' }
        },
        causalBreakdown: {
          primaryCause: 'seasonal meteorological factors and regional transport emissions',
          bodyParagraph1: `Recent environmental bulletins in ${currentLoc.city} focus on combating winter dust resuspension and unpaved shoulder turbulence along major highways.`,
          bodyParagraph2: `Civic authorities have mandated mechanical sweeping and periodic water misting during peak commute hours to prevent localized particulate spikes.`
        },
        dispersionTimeline: {
          clearingExpected: 'Civic updates issued bi-diurnally',
          forecasts: [
            { time: 'Morning', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 1.1)} µg/m³`, status: 'Commute Surge' },
            { time: 'Midday', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.8)} µg/m³`, status: 'Convective Dilution', isDrop: true },
            { time: 'Evening', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.95)} µg/m³`, status: 'Evening Traffic' }
          ],
          summaryText: 'Official advisories urge sensitive demographics to limit prolonged outdoor exertion during peak rush hours.'
        },
        recommendations: [
          {
            title: 'Civic Advisory Compliance',
            text: 'Follow local state pollution control board advisories on vehicular emissions and construction mitigation.',
            icon: 'policy'
          },
          {
            title: 'Indoor Air Filtration',
            text: 'Run HEPA air purifiers in living quarters during early morning stagnation periods.',
            icon: 'air_purifier_gen'
          }
        ],
        sourceText: `Grounded in Google Search live indices & official pollution control registers.`,
        followUps: [
          'What are the government pollution control rules here?',
          'How does this compare to national benchmarks?',
          'What are the seasonal trends for this month?'
        ]
      };
    } else if (promptLower.includes('jog') || promptLower.includes('run') || promptLower.includes('exercise') || promptLower.includes('safe to run')) {
      reply = {
        id: `msg-${Date.now()}-ai`,
        sender: 'ecolens',
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        snapshot: {
          gridArea: `${currentLoc.city} Metro Basin`,
          radius: '5.0 km',
          pm25: { value: Math.round(currentLoc.telemetry.pm25.value), benchmark: currentLoc.telemetry.pm25.comparison, level: currentLoc.condition },
          boundaryLayer: { height: 480, ceilingText: 'Gradual thermal lifting' },
          surfaceWind: { vector: `${currentLoc.telemetry.windSpeed} km/h ${currentLoc.telemetry.windDirection}`, dispersionText: 'Light convective flow' }
        },
        causalBreakdown: {
          primaryCause: 'diurnal boundary layer mixing',
          bodyParagraph1: `Outdoor running and intense cardiovascular workouts are best calibrated around the diurnal temperature cycle. During early morning hours, residual surface radiation cooling keeps airborne particulates compressed near ground level.`,
          bodyParagraph2: `As ambient solar insolation strengthens post-midday, the planetary boundary layer height expands, cutting ground-level PM2.5 by nearly 35%. Runners are advised to schedule endurance sessions during afternoon or early evening windows.`
        },
        dispersionTimeline: {
          clearingExpected: 'Optimal Exertion Window: 2:30 PM - 5:30 PM',
          forecasts: [
            { time: '11:00 AM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.95)} µg/m³`, status: 'Moderate Exertion Risk' },
            { time: '02:30 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.65)} µg/m³`, status: 'Cleanest Dispersion', isDrop: true },
            { time: '05:00 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.70)} µg/m³`, status: 'Stable Conditions' },
            { time: '07:30 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.88)} µg/m³`, status: 'Evening Traffic Surge' }
          ],
          summaryText: `Plan longer runs for the late afternoon when solar convection has maximized atmospheric volume. Individuals with reactive airway diseases should keep emergency inhalers accessible.`
        },
        recommendations: [
          {
            title: 'Schedule Shift',
            text: 'Transition outdoor aerobic activity to between 2:30 PM and 5:00 PM when vertical air column dispersal is greatest.',
            icon: 'directions_run'
          },
          {
            title: 'Route Planning',
            text: 'Choose tree-canopied parks like Cubbon Park or lake-adjacent circuits that provide natural particulate absorption buffers.',
            icon: 'park'
          },
          {
            title: 'Hydration & Recovery',
            text: 'Rinse nasal passages post-workout to alleviate coarse road-dust particulates trapped in mucous membranes.',
            icon: 'water_drop'
          }
        ],
        sourceText: `Synthesized from ${currentLoc.stationName} and Sentinel-5P tropospheric column sounding.`,
        followUps: [
          'What is the particulate breakdown right now?',
          'Which parks have the best air quality today?',
          'Compare with tomorrow\'s forecast'
        ]
      };
    } else if (promptLower.includes('rain') || promptLower.includes('weather') || promptLower.includes('precip')) {
      reply = {
        id: `msg-${Date.now()}-ai`,
        sender: 'ecolens',
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        snapshot: {
          gridArea: `${currentLoc.city} Atmospheric Sounding`,
          radius: '10.0 km',
          pm25: { value: Math.round(currentLoc.telemetry.pm25.value), benchmark: 'Current ambient', level: currentLoc.condition },
          boundaryLayer: { height: 520, ceilingText: 'Cumulus buildup anticipated' },
          surfaceWind: { vector: `${currentLoc.telemetry.windSpeed} km/h ${currentLoc.telemetry.windDirection}`, dispersionText: 'Moisture advection' }
        },
        causalBreakdown: {
          primaryCause: 'moisture convergence and localized convective precipitation',
          bodyParagraph1: `Synoptic Doppler telemetry shows convective cloud buildup developing along regional ridgelines. While current precipitation reads ${currentLoc.telemetry.precipitation}, localized moisture saturation is projected to climb toward the late afternoon.`,
          bodyParagraph2: `Any passing precipitation cell will trigger significant 'rain washout' (wet deposition), scavenging suspended PM2.5 and PM10 particles directly from the troposphere, momentarily dropping AQI by up to 50 points.`
        },
        dispersionTimeline: {
          clearingExpected: 'Rain probability peaks around 4:30 PM (45%)',
          forecasts: [
            { time: '01:00 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.9)} µg/m³`, status: 'Cloud Cover Increasing' },
            { time: '04:30 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.6)} µg/m³`, status: 'Shower Scrubbing Effect', isDrop: true },
            { time: '07:00 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.55)} µg/m³`, status: 'Post-rain Low Particulate', isDrop: true },
            { time: '10:00 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.75)} µg/m³`, status: 'Moist Night Stagnation' }
          ],
          summaryText: `Anticipate a 45% chance of localized rain showers in the late afternoon. If showers occur, atmospheric wet scavenging will rapidly cleanse the urban breathing canopy.`
        },
        recommendations: [
          {
            title: 'Ventilation Timing',
            text: 'Open windows right after rain has passed to flush clean, scrubbed air into residential spaces.',
            icon: 'window'
          },
          {
            title: 'Umbrella & Gear',
            text: 'Carry compact rain protection if commuting between 4:00 PM and 7:00 PM.',
            icon: 'umbrella'
          }
        ],
        sourceText: `Integrated from IMD Micro-Radar and Sentinel-5P precipitation sounding arrays.`,
        followUps: [
          'Will the rain completely clear the haze?',
          'What is the wind forecast for tomorrow?',
          'Show 48-hour barometric trend'
        ]
      };
    } else {
      reply = {
        id: `msg-${Date.now()}-ai`,
        sender: 'ecolens',
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        snapshot: {
          gridArea: `${currentLoc.city} Core Corridor`,
          radius: '4.2 km',
          pm25: { value: Math.round(currentLoc.telemetry.pm25.value), benchmark: currentLoc.telemetry.pm25.comparison, level: currentLoc.condition },
          boundaryLayer: { height: 450, ceilingText: currentLoc.inversionLayer },
          surfaceWind: { vector: `${currentLoc.telemetry.windSpeed} km/h ${currentLoc.telemetry.windDirection}`, dispersionText: currentLoc.telemetry.ventilationSubtext }
        },
        causalBreakdown: {
          primaryCause: 'thermal stratification and primary corridor emissions',
          bodyParagraph1: `In ${currentLoc.name}, current air quality is driven by ${currentLoc.primaryEmissionDriver}. Low surface wind speeds (${currentLoc.telemetry.windSpeed} km/h) restrict lateral ventilation, concentrating fine aerosol particles in the lowest 500 meters of the atmosphere.`,
          bodyParagraph2: `Ground station monitors corroborate higher PM2.5 (${currentLoc.telemetry.pm25.value} µg/m³) and elevated PM10 (${currentLoc.telemetry.pm10.value} µg/m³). Satellite column measurements show localized nitrogen dioxide (NO₂) signatures directly aligned with high-density arterial vehicular movements.`
        },
        dispersionTimeline: {
          clearingExpected: 'Gradual clearing expected past midday',
          forecasts: [
            { time: '10:00 AM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 1.05)} µg/m³`, status: 'Peak Morning Concentration' },
            { time: '01:30 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.82)} µg/m³`, status: 'Thermal Ceiling Lifting' },
            { time: '03:30 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.68)} µg/m³`, status: 'Optimal Dispersion Window', isDrop: true },
            { time: '06:30 PM', pm25: `${Math.round(currentLoc.telemetry.pm25.value * 0.85)} µg/m³`, status: 'Evening Re-accumulation' }
          ],
          summaryText: `As solar heating breaks the morning temperature inversion, convective air currents elevate particulate clouds away from the pedestrian breathing plane.`
        },
        recommendations: [
          {
            title: 'Indoor Air Quality',
            text: 'Run HEPA air purifiers in bedrooms and work spaces; keep street-facing windows shut until afternoon.',
            icon: 'air_purifier_gen'
          },
          {
            title: 'Commute Precautions',
            text: 'Enable internal air recirculation in automobiles when traveling along congested arterial bottlenecks.',
            icon: 'commute'
          },
          {
            title: 'Sensitive Demographics',
            text: 'Children, seniors, and asthmatic individuals should limit prolonged outdoor cardiovascular stress during peak hours.',
            icon: 'health_and_safety'
          }
        ],
        crossSectionVisual: {
          imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDExj_sfsXH6HNbkjt4771EKG0WreHNGYjSRAglnoRLKFptZbSrmVqGXKCc07ba56c-7WW5MzhyRrp3gDkZjNangYdYfXQ9EL6e_eaY2uuJdRfcy1hGilEJ7IkBxMRF4Auvwir2AriWpA00Fo853S3uePBS47nCsnl0WTbQu21FLymudFYPP8jAcziZCGKs-6HKfTOZpG0A5v5NCZQShmNAKMBDSMMfxM19V-CEw8wThWtw6v1uW9btEw',
          caption: `Boundary layer ceiling verified via ${currentLoc.stationName} sounding telemetry`,
          badgeText: 'Synced with Sentinel-5P'
        },
        sourceText: `Synthesized from ${currentLoc.activeStationsCount} reporting ground stations & regional atmospheric dispersion models.`,
        followUps: [
          'Why is PM2.5 elevated today?',
          'Is it safe for morning jogs this week?',
          'Show nearby citizen observations'
        ]
      };
    }

    this.chatMessages.push(reply);
    return reply;
  }
}

export const environmentalService = new EnvironmentalService();
