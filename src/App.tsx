import { useState, useEffect } from 'react';
import { ScreenTab, LocationData, CitizenReport, ChatMessage } from './types';
import { environmentalService } from './services/environmentalService';
import { Header } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { ExploreMapView } from './components/ExploreMapView';
import { ReportsView } from './components/ReportsView';
import { AIAssistantView } from './components/AIAssistantView';
import { ReportIssueModal } from './components/ReportIssueModal';
import { LocationModal } from './components/LocationModal';
import { ShareModal } from './components/ShareModal';
import { HistoricalAnalysisModal } from './components/HistoricalAnalysisModal';
import { Footer } from './components/Footer';

export default function App() {
  const [currentTab, setCurrentTab] = useState<ScreenTab>('overview');
  const [currentLocation, setCurrentLocation] = useState<LocationData>(
    environmentalService.getCurrentLocation()
  );
  const [reports, setReports] = useState<CitizenReport[]>(
    environmentalService.getReports()
  );
  const [stations] = useState(environmentalService.getStations());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(
    environmentalService.getChatMessages()
  );
  const [synthesizedAi] = useState(
    environmentalService.getSynthesizedIntelligence()
  );

  // Modals state
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isHistoricalModalOpen, setIsHistoricalModalOpen] = useState(false);
  const [reportModalCoords, setReportModalCoords] = useState<{
    xPercent: number;
    yPercent: number;
    name?: string;
  } | undefined>(undefined);

  // Global toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync hash/popstate navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as ScreenTab;
      if (['overview', 'explore-map', 'environmental-reports', 'ai-assistant'].includes(hash)) {
        setCurrentTab(hash);
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelectTab = (tab: ScreenTab) => {
    setCurrentTab(tab);
    window.location.hash = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLocation = (locationId: string) => {
    const newLoc = environmentalService.setLocation(locationId);
    setCurrentLocation(newLoc);
    showToast(`Switched monitoring canopy to ${newLoc.name}`);
  };

  const handleToggleVerify = (reportId: string) => {
    const updated = environmentalService.toggleReportVerification(reportId);
    if (updated) {
      setReports([...environmentalService.getReports()]);
      showToast(
        updated.userVerified
          ? `Corroborated report ${updated.reportCode} (${updated.verifiedCount} verifications)`
          : `Removed verification for ${updated.reportCode}`
      );
    }
  };

  const handleReportCreated = (newReport: CitizenReport) => {
    setReports([...environmentalService.getReports()]);
    showToast(`Report ${newReport.reportCode} submitted and dispatched to civic ledger!`);
    setCurrentTab('environmental-reports');
  };

  const handleSendMessage = async (userPrompt: string) => {
    await environmentalService.askAIAssistant(userPrompt);
    setChatMessages([...environmentalService.getChatMessages()]);
  };

  const handleAskQuestionFromOverview = async (question: string) => {
    setCurrentTab('ai-assistant');
    await handleSendMessage(question);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col antialiased selection:bg-primary-fixed-dim selection:text-on-primary-fixed">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-outline-variant/40 animate-slideDown max-w-md">
          <span className="material-symbols-outlined text-primary-fixed text-[20px]">check_circle</span>
          <span className="font-body-md text-sm font-medium">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-outline hover:text-white ml-auto"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        currentLocation={currentLocation}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
        onOpenReportModal={() => {
          setReportModalCoords(undefined);
          setIsReportModalOpen(true);
        }}
      />

      {/* Main Content Area */}
      <main className="w-full pt-16 flex-1 flex flex-col">
        {currentTab === 'overview' && (
          <OverviewView
            location={currentLocation}
            reports={reports}
            synthesizedAi={synthesizedAi}
            onNavigateTab={handleSelectTab}
            onOpenReportModal={() => {
              setReportModalCoords(undefined);
              setIsReportModalOpen(true);
            }}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
            onOpenShareModal={() => setIsShareModalOpen(true)}
            onOpenHistoricalModal={() => setIsHistoricalModalOpen(true)}
            onAskAIQuestion={handleAskQuestionFromOverview}
          />
        )}

        {currentTab === 'explore-map' && (
          <ExploreMapView
            location={currentLocation}
            stations={stations}
            reports={reports}
            onOpenReportModalWithContext={(coords) => {
              setReportModalCoords(coords);
              setIsReportModalOpen(true);
            }}
            onOpenReportModal={() => {
              setReportModalCoords(undefined);
              setIsReportModalOpen(true);
            }}
          />
        )}

        {currentTab === 'environmental-reports' && (
          <ReportsView
            location={currentLocation}
            reports={reports}
            onOpenReportModal={() => {
              setReportModalCoords(undefined);
              setIsReportModalOpen(true);
            }}
            onToggleVerify={handleToggleVerify}
            onInspectCluster={() => {
              showToast('Filtering for Varthur Road anomaly cluster...');
            }}
          />
        )}

        {currentTab === 'ai-assistant' && (
          <AIAssistantView
            location={currentLocation}
            messages={chatMessages}
            onSendMessage={handleSendMessage}
            onOpenReportModal={() => {
              setReportModalCoords(undefined);
              setIsReportModalOpen(true);
            }}
          />
        )}
      </main>

      {/* Footer (always visible on overview, reports, ai-assistant; omitted on explore-map to preserve full viewport map presence) */}
      {currentTab !== 'explore-map' && <Footer />}

      {/* Modal Dialogs */}
      <ReportIssueModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        currentLocation={currentLocation}
        initialCoords={reportModalCoords}
        onReportCreated={handleReportCreated}
      />

      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        locations={environmentalService.getLocations()}
        currentLocationId={currentLocation.id}
        onSelectLocation={handleSelectLocation}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        location={currentLocation}
      />

      <HistoricalAnalysisModal
        isOpen={isHistoricalModalOpen}
        onClose={() => setIsHistoricalModalOpen(false)}
        location={currentLocation}
      />
    </div>
  );
}
