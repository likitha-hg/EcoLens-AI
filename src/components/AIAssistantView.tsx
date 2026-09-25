import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, LocationData } from '../types';
import { environmentalService } from '../services/environmentalService';

interface AIAssistantViewProps {
  location: LocationData;
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onOpenReportModal: () => void;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  location,
  messages,
  onSendMessage,
  onOpenReportModal
}) => {
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, 'up' | 'down'>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Speech-to-Text state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechRecognitionRef = useRef<any>(null);

  // Audio Playback (TTS) state
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [isLoadingAudioId, setIsLoadingAudioId] = useState<string | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  // Gemini Live Voice Mode state
  const [isLiveVoiceOpen, setIsLiveVoiceOpen] = useState(false);
  const [liveWsStatus, setLiveWsStatus] = useState<'idle' | 'connecting' | 'connected'>('idle');
  const [isLiveListening, setIsLiveListening] = useState(false);
  const [liveUserQuery, setLiveUserQuery] = useState('');
  const [liveAiReply, setLiveAiReply] = useState('');
  const [isLiveAiSpeaking, setIsLiveAiSpeaking] = useState(false);
  const liveWsRef = useRef<WebSocket | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  // Cleanup audio & sockets on unmount
  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (liveWsRef.current) {
        liveWsRef.current.close();
      }
    };
  }, []);

  const handleSend = async (textToSend: string) => {
    const q = textToSend.trim();
    if (!q || isSending) return;
    setInputText('');
    setVoiceNotice(null);
    setIsSending(true);
    try {
      await onSendMessage(q);
    } finally {
      setIsSending(false);
    }
  };

  // ----------------------------------------------------
  // Speech-to-Text Flow
  // ----------------------------------------------------
  const startRecording = async () => {
    if (isRecording || isTranscribing) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach(track => track.stop());

        // Read audio as base64 and send to Google Speech-to-Text
        setIsTranscribing(true);
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Data = reader.result as string;
          try {
            const transcript = await environmentalService.transcribeAudio(base64Data, 'audio/webm');
            if (transcript) {
              setInputText(prev => (prev ? `${prev} ${transcript}` : transcript));
              setVoiceNotice('Transcribed via Google Speech-to-Text');
            } else if (!inputText) {
              setVoiceNotice('Audio captured. You can also type your question.');
            }
          } catch (e) {
            console.error('Transcription error:', e);
          } finally {
            setIsTranscribing(false);
            setIsRecording(false);
          }
        };
        reader.readAsDataURL(audioBlob);
      };

      // Also try browser Web Speech API for instant responsive display
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const recognition = new SpeechRec();
          recognition.continuous = false;
          recognition.interimResults = true;
          recognition.lang = 'en-US';

          recognition.onresult = (event: any) => {
            const current = event.resultIndex;
            const transcript = event.results[current][0].transcript;
            if (transcript) {
              setInputText(transcript);
            }
          };

          recognition.start();
          speechRecognitionRef.current = recognition;
        } catch (recErr) {
          console.warn('SpeechRecognition browser fallback failed:', recErr);
        }
      }

      mediaRecorder.start();
      setIsRecording(true);
      setVoiceNotice('Listening... speak your environmental question');
    } catch (err: any) {
      console.warn('Microphone permission or hardware issue:', err);
      setVoiceNotice('Microphone access unavailable. Please type your query.');
      setTimeout(() => setVoiceNotice(null), 4000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    setIsRecording(false);
  };

  // ----------------------------------------------------
  // Audio Speech Playback Flow
  // ----------------------------------------------------
  const handlePlaySpeech = async (msg: ChatMessage) => {
    if (playingMessageId === msg.id) {
      // Pause current
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setPlayingMessageId(null);
      return;
    }

    // Stop any existing
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    const textToSpeak = msg.text ||
      (msg.causalBreakdown ? `${msg.causalBreakdown.bodyParagraph1}. ${msg.causalBreakdown.bodyParagraph2}` : '') ||
      'EcoLens telemetry synthesis complete.';

    setIsLoadingAudioId(msg.id);
    try {
      const audioBase64 = await environmentalService.speakText(textToSpeak);
      if (audioBase64) {
        const audio = new Audio(`data:audio/wav;base64,${audioBase64}`);
        activeAudioRef.current = audio;
        audio.onended = () => setPlayingMessageId(null);
        audio.onerror = () => setPlayingMessageId(null);
        await audio.play();
        setPlayingMessageId(msg.id);
      } else {
        // Web Speech API fallback
        if (window.speechSynthesis) {
          const utterance = new SpeechSynthesisUtterance(textToSpeak.slice(0, 300));
          utterance.rate = 1.0;
          utterance.onend = () => setPlayingMessageId(null);
          utterance.onerror = () => setPlayingMessageId(null);
          window.speechSynthesis.speak(utterance);
          setPlayingMessageId(msg.id);
        }
      }
    } catch (err) {
      console.warn('Playback error:', err);
    } finally {
      setIsLoadingAudioId(null);
    }
  };

  // ----------------------------------------------------
  // Gemini Live Voice Conversation Mode
  // ----------------------------------------------------
  const openLiveVoiceMode = () => {
    setIsLiveVoiceOpen(true);
    setLiveWsStatus('connecting');
    setLiveAiReply(`Connecting to Gemini Live... Anchoring to ${location.name}.`);

    // Connect to /api/live WebSocket
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/live`;

    try {
      const ws = new WebSocket(wsUrl);
      liveWsRef.current = ws;

      ws.onopen = () => {
        setLiveWsStatus('connected');
        ws.send(JSON.stringify({
          type: 'init',
          location: {
            name: location.name,
            city: location.city,
            aqi: location.aqi,
            condition: location.condition,
            telemetry: location.telemetry
          }
        }));
        setLiveAiReply(`Gemini Live connected. I am ready to discuss environmental conditions around ${location.name}. Press Speak to begin.`);
      };

      ws.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'voice_response') {
            setLiveAiReply(data.aiText);
            setIsLiveAiSpeaking(true);

            // Play spoken audio if provided
            if (data.audioBase64) {
              const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
              audio.onended = () => setIsLiveAiSpeaking(false);
              audio.onerror = () => setIsLiveAiSpeaking(false);
              await audio.play();
            } else if (window.speechSynthesis) {
              const utt = new SpeechSynthesisUtterance(data.aiText);
              utt.onend = () => setIsLiveAiSpeaking(false);
              utt.onerror = () => setIsLiveAiSpeaking(false);
              window.speechSynthesis.speak(utt);
            }

            // Sync with main chat so user has persistent log
            onSendMessage(data.userText).catch(() => {});
          }
        } catch (e) {
          console.error('Error handling live message:', e);
        }
      };

      ws.onerror = () => {
        setLiveWsStatus('idle');
        setLiveAiReply(`Live voice WebSocket disconnected. You can speak directly using the microphone button in the chat input.`);
      };

      ws.onclose = () => {
        setLiveWsStatus('idle');
      };
    } catch (err) {
      console.warn('Live WebSocket failed, using voice fallback:', err);
      setLiveWsStatus('idle');
    }
  };

  const closeLiveVoiceMode = () => {
    setIsLiveVoiceOpen(false);
    if (liveWsRef.current) {
      liveWsRef.current.close();
      liveWsRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsLiveListening(false);
    setIsLiveAiSpeaking(false);
  };

  const handleLiveSpeakToggle = () => {
    if (isLiveListening) {
      setIsLiveListening(false);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      const recognition = new SpeechRec();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      setIsLiveListening(true);
      setLiveUserQuery('Listening to your voice...');

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setLiveUserQuery(transcript);
      };

      recognition.onend = () => {
        setIsLiveListening(false);
        if (liveUserQuery && liveUserQuery !== 'Listening to your voice...' && liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
          liveWsRef.current.send(JSON.stringify({
            type: 'voice_input',
            text: liveUserQuery
          }));
        }
      };

      recognition.start();
    } else {
      // Fallback prompt
      const q = prompt('Ask EcoLens Live:', 'How clean is the air right now?');
      if (q && liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
        setLiveUserQuery(q);
        liveWsRef.current.send(JSON.stringify({
          type: 'voice_input',
          text: q
        }));
      }
    }
  };

  const presetQuestions = [
    'Why is air quality elevated here today?',
    'Where is the nearest environmental report or green park?',
    'What recent pollution events or advisories happened in Bengaluru?',
    'Is it safe for morning jogs this week?',
    'What can I do at home to reduce exposure?'
  ];

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 flex flex-col gap-8 max-w-[1560px] mx-auto">
      {/* Top Context & Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col max-w-2xl">
          <div className="flex items-center gap-1.5 text-primary font-label-sm text-label-sm uppercase tracking-widest mb-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-primary-fixed-dim animate-ping"></span>
            <span>Sentinel Telemetry &amp; Neural Synthesis</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-bold">
            Ask EcoLens
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-1">
            Multimodal environmental intelligence powered by Google Maps grounding, live Google Search data, Speech-to-Text, and Sentinel-5P atmospheric telemetry.
          </p>
        </div>

        {/* Live Status and Gemini Live Voice Toggle */}
        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          {/* Gemini Live Voice Mode Button */}
          <button
            onClick={openLiveVoiceMode}
            type="button"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-primary text-on-primary font-title-sm text-title-sm font-semibold hover:bg-primary/90 transition-all shadow-sm cursor-pointer"
            title="Start live voice conversation mode with EcoLens"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary-container opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-on-primary"></span>
            </span>
            <span className="material-symbols-outlined text-[18px]">record_voice_over</span>
            <span>Gemini Live Voice</span>
          </button>

          <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2.5 rounded-xl shadow-xs border border-outline-variant/30">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary-container opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
              </span>
              <span className="font-label-md text-label-md text-on-surface font-semibold">
                Active Session
              </span>
            </div>
            <span className="text-outline-variant font-body-sm">|</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-primary">model_training</span>
              Grounded AI Engine
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Context Sidebar & Right Synthesis Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT SIDEBAR: Environmental Ground Truth & Quick Prompts */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Live Location Card */}
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-xs border border-outline-variant/30 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[20px]">near_me</span>
                <div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase font-medium">
                    Ground Station
                  </span>
                  <span className="font-title-md text-title-md text-on-surface font-semibold">
                    {location.city}, {location.state}
                  </span>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 font-semibold ${
                  location.condition === 'Good'
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    location.condition === 'Good' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                ></span>
                AQI {location.aqi} {location.condition}
              </span>
            </div>

            {/* Quick Telemetry Grid */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-surface-container-low p-2.5 rounded-xl flex flex-col border border-outline-variant/20">
                <span className="font-label-sm text-label-sm text-on-surface-variant">PM2.5 Realtime</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="font-metric-mono text-title-lg text-on-surface font-bold">
                    {location.telemetry.pm25.value}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">µg/m³</span>
                </div>
              </div>
              <div className="bg-surface-container-low p-2.5 rounded-xl flex flex-col border border-outline-variant/20">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Ambient Temp</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="font-metric-mono text-title-lg text-on-surface font-bold">
                    {location.telemetry.temp}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">°C</span>
                </div>
              </div>
              <div className="bg-surface-container-low p-2.5 rounded-xl flex flex-col border border-outline-variant/20">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Surface Wind</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="font-metric-mono text-title-lg text-on-surface font-bold">
                    {location.telemetry.windSpeed}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    km/h {location.telemetry.windDirection}
                  </span>
                </div>
              </div>
              <div className="bg-surface-container-low p-2.5 rounded-xl flex flex-col border border-outline-variant/20">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Citizen Reports</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="font-metric-mono text-title-lg text-primary font-bold">
                    {location.activeStationsCount * 2 + 2}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">verified</span>
                </div>
              </div>
            </div>

            {/* Diurnal Trend Sparkline SVG */}
            <div className="bg-surface-container p-3 rounded-xl flex flex-col gap-1 border border-outline-variant/20">
              <div className="flex justify-between items-center text-on-surface-variant font-label-sm text-label-sm">
                <span>Diurnal Trend (04:00 - 10:00)</span>
                <span className="text-primary font-semibold">+14% peak</span>
              </div>
              <div className="h-10 w-full mt-1">
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 200 40">
                  <defs>
                    <linearGradient id="curveGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#00685f" stopOpacity="0.3"></stop>
                      <stop offset="100%" stopColor="#00685f" stopOpacity="0.0"></stop>
                    </linearGradient>
                  </defs>
                  <path d="M 0 32 Q 35 34 70 24 T 140 10 T 200 16 L 200 40 L 0 40 Z" fill="url(#curveGradient)"></path>
                  <path d="M 0 32 Q 35 34 70 24 T 140 10 T 200 16" fill="none" stroke="#00685f" strokeLinecap="round" strokeWidth="2.5"></path>
                  <circle cx="200" cy="16" fill="#00685f" r="3.5"></circle>
                </svg>
              </div>
            </div>
          </div>

          {/* Quick Context Guidance Queries */}
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-xs border border-outline-variant/30 flex flex-col gap-3">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
              Suggested Environmental Queries
            </span>
            <div className="flex flex-col gap-2">
              {presetQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  disabled={isSending}
                  className="text-left p-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-body-md text-body-md transition-all flex items-center justify-between gap-2 border border-outline-variant/20 hover:border-primary/40 cursor-pointer disabled:opacity-50"
                  type="button"
                >
                  <span className="line-clamp-2">{q}</span>
                  <span className="material-symbols-outlined text-outline text-[18px] shrink-0">
                    chevron_right
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Connected Capabilities Ingestion */}
          <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-xs border border-outline-variant/30 flex flex-col gap-2">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
              Multimodal Grounding Engines
            </span>
            <div className="flex flex-col gap-2 mt-1">
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container/60 border border-outline-variant/20 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-on-surface">
                  <span className="material-symbols-outlined text-blue-600 text-[16px]">travel_explore</span>
                  Google Search Grounding
                </span>
                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-semibold">Active</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container/60 border border-outline-variant/20 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-on-surface">
                  <span className="material-symbols-outlined text-emerald-600 text-[16px]">pin_drop</span>
                  Google Maps Grounding
                </span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-semibold">Active</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container/60 border border-outline-variant/20 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-on-surface">
                  <span className="material-symbols-outlined text-amber-600 text-[16px]">mic</span>
                  Google Speech-to-Text
                </span>
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">Connected</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container/60 border border-outline-variant/20 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-on-surface">
                  <span className="material-symbols-outlined text-teal-600 text-[16px]">record_voice_over</span>
                  Gemini Live Voice API
                </span>
                <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 text-[10px] font-semibold">Ready</span>
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN: Conversational Intelligence Flow */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col gap-6">
            {messages.map(msg => {
              if (msg.sender === 'user') {
                return (
                  <div key={msg.id} className="flex flex-col items-end gap-1.5 pl-6 sm:pl-16">
                    <div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
                      <span className="font-semibold text-on-surface">You</span>
                      <span>•</span>
                      <span>{msg.time}</span>
                    </div>
                    <div className="bg-primary text-on-primary p-5 sm:p-6 rounded-2xl rounded-tr-none shadow-sm max-w-2xl">
                      <p className="font-body-lg text-body-lg leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex flex-col gap-3">
                  {/* AI Header Indicator */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-secondary-container/30 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[18px]">psychology</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-title-sm text-title-sm text-on-surface">
                        <span className="font-bold">EcoLens AI</span>
                        <span className="text-outline-variant font-normal">•</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{msg.time}</span>
                      </div>
                    </div>

                    {/* Capability Badge */}
                    <div className="flex items-center gap-1.5">
                      {msg.capabilityUsed === 'search-grounding' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-label-sm text-label-sm flex items-center gap-1 font-medium">
                          <span className="material-symbols-outlined text-[14px]">travel_explore</span>
                          Google Search Grounded
                        </span>
                      )}
                      {msg.capabilityUsed === 'maps-grounding' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-label-sm text-label-sm flex items-center gap-1 font-medium">
                          <span className="material-symbols-outlined text-[14px]">pin_drop</span>
                          Google Maps Grounded
                        </span>
                      )}
                      {(!msg.capabilityUsed || msg.capabilityUsed === 'local-telemetry') && (
                        <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-label-sm text-label-sm flex items-center gap-1 font-medium">
                          <span className="material-symbols-outlined text-[14px]">sensors</span>
                          Ground Station &amp; Sentinel-5P
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Main Response Box */}
                  <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-3xl shadow-xs border border-outline-variant/30 flex flex-col gap-6">
                    {/* SECTION 0: Grounded AI Direct Narrative if provided */}
                    {msg.text && (
                      <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">neurology</span>
                            Grounded Synthesis
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            Validated Context
                          </span>
                        </div>
                        <p className="font-body-lg text-body-lg text-on-surface leading-relaxed whitespace-pre-line">
                          {msg.text}
                        </p>
                      </div>
                    )}

                    {/* SECTION 1: Google Maps Grounded Places (if maps capability used) */}
                    {msg.mapPlaces && msg.mapPlaces.length > 0 && (
                      <div className="flex flex-col gap-2.5 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/60">
                        <div className="flex items-center justify-between text-emerald-900 font-label-sm text-label-sm">
                          <span className="font-semibold flex items-center gap-1.5 uppercase tracking-wide">
                            <span className="material-symbols-outlined text-emerald-700 text-[18px]">map</span>
                            Google Maps Geocoded Locations &amp; Green Buffers
                          </span>
                          <span className="text-emerald-700">Verified Geographic Footprints</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                          {msg.mapPlaces.map((place, pIdx) => (
                            <a
                              key={pIdx}
                              href={place.uri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-3 rounded-xl bg-surface-container-lowest hover:bg-emerald-50 border border-emerald-200 text-on-surface flex items-center justify-between gap-2 transition-all group"
                            >
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-emerald-600 text-[18px]">park</span>
                                <span className="font-body-md text-body-md font-medium group-hover:text-emerald-800 line-clamp-1">
                                  {place.name}
                                </span>
                              </div>
                              <span className="material-symbols-outlined text-outline text-[16px] group-hover:text-emerald-700 shrink-0">
                                open_in_new
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* SECTION 2: Google Search Grounded Web Sources (if search capability used) */}
                    {msg.capabilityUsed === 'search-grounding' && msg.groundingSources && msg.groundingSources.length > 0 && (
                      <div className="flex flex-col gap-2.5 p-4 rounded-2xl bg-blue-50/50 border border-blue-200/60">
                        <div className="flex items-center justify-between text-blue-900 font-label-sm text-label-sm">
                          <span className="font-semibold flex items-center gap-1.5 uppercase tracking-wide">
                            <span className="material-symbols-outlined text-blue-700 text-[18px]">travel_explore</span>
                            Google Search Verified Publications &amp; Public Advisories
                          </span>
                          <span className="text-blue-700">Live Search Indices</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                          {msg.groundingSources.map((src, sIdx) => (
                            <a
                              key={sIdx}
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-3 rounded-xl bg-surface-container-lowest hover:bg-blue-50 border border-blue-200 text-on-surface flex items-center justify-between gap-2 transition-all group"
                            >
                              <div className="flex flex-col">
                                <span className="font-body-md text-body-md font-medium group-hover:text-blue-800 line-clamp-1">
                                  {src.title}
                                </span>
                                {src.snippet && (
                                  <span className="font-label-sm text-[11px] text-on-surface-variant line-clamp-1">
                                    {src.snippet}
                                  </span>
                                )}
                              </div>
                              <span className="material-symbols-outlined text-outline text-[16px] group-hover:text-blue-700 shrink-0">
                                open_in_new
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* SECTION 3: Diagnostic Telemetry Snapshot */}
                    {msg.snapshot && (
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5 font-semibold">
                            <span className="material-symbols-outlined text-secondary text-[16px]">
                              troubleshoot
                            </span>
                            Diagnostic Telemetry Snapshot ({msg.snapshot.gridArea})
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            Radius: {msg.snapshot.radius}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                          <div className="p-4 rounded-xl bg-surface-container-low flex flex-col justify-between gap-2 border border-outline-variant/20">
                            <div className="flex justify-between items-start">
                              <span className="font-label-sm text-label-sm text-on-surface-variant">
                                PM2.5 Ground Level
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-label-sm text-[10px] font-bold">
                                {msg.snapshot.pm25.level}
                              </span>
                            </div>
                            <div>
                              <div className="flex items-baseline gap-1">
                                <span className="font-metric-mono text-headline-sm text-on-surface">
                                  {msg.snapshot.pm25.value}
                                </span>
                                <span className="font-body-sm text-body-sm text-on-surface-variant">µg/m³</span>
                              </div>
                              <span className="font-label-sm text-label-sm text-error block mt-0.5">
                                {msg.snapshot.pm25.benchmark}
                              </span>
                            </div>
                          </div>

                          <div className="p-4 rounded-xl bg-surface-container-low flex flex-col justify-between gap-2 border border-outline-variant/20">
                            <div className="flex justify-between items-start">
                              <span className="font-label-sm text-label-sm text-on-surface-variant">
                                Boundary Layer Height
                              </span>
                              <span className="material-symbols-outlined text-outline text-[16px]">
                                vertical_align_bottom
                              </span>
                            </div>
                            <div>
                              <div className="flex items-baseline gap-1">
                                <span className="font-metric-mono text-headline-sm text-on-surface">
                                  {msg.snapshot.boundaryLayer.height}
                                </span>
                                <span className="font-body-sm text-body-sm text-on-surface-variant">meters</span>
                              </div>
                              <span className="font-label-sm text-label-sm text-on-surface-variant block mt-0.5">
                                {msg.snapshot.boundaryLayer.ceilingText}
                              </span>
                            </div>
                          </div>

                          <div className="p-4 rounded-xl bg-surface-container-low flex flex-col justify-between gap-2 border border-outline-variant/20">
                            <div className="flex justify-between items-start">
                              <span className="font-label-sm text-label-sm text-on-surface-variant">
                                Surface Wind Vector
                              </span>
                              <span className="material-symbols-outlined text-outline text-[16px]">air</span>
                            </div>
                            <div>
                              <div className="flex items-baseline gap-1">
                                <span className="font-metric-mono text-headline-sm text-on-surface">
                                  {msg.snapshot.surfaceWind.vector}
                                </span>
                              </div>
                              <span className="font-label-sm text-label-sm text-on-surface-variant block mt-0.5">
                                {msg.snapshot.surfaceWind.dispersionText}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SECTION 4: Plain English AI Causal Breakdown */}
                    {msg.causalBreakdown && (
                      <div className="bg-surface-container-low p-4 rounded-2xl flex flex-col gap-2 border border-outline-variant/20">
                        <div className="flex items-center gap-1.5 text-primary">
                          <span className="material-symbols-outlined text-[20px]">cognition</span>
                          <span className="font-title-sm text-title-sm font-semibold">
                            Atmospheric Causal Breakdown
                          </span>
                        </div>
                        <p className="font-body-lg text-body-lg text-on-surface leading-relaxed">
                          {msg.causalBreakdown.bodyParagraph1}
                        </p>
                        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                          {msg.causalBreakdown.bodyParagraph2}
                        </p>
                      </div>
                    )}

                    {/* SECTION 5: Visual Dispersion & Forecast Block */}
                    {msg.dispersionTimeline && (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="font-title-sm text-title-sm text-on-surface font-semibold flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-primary text-[18px]">
                              trending_down
                            </span>
                            Forecast &amp; Dispersion Timeline
                          </span>
                          <span className="font-label-sm text-label-sm text-primary font-semibold">
                            {msg.dispersionTimeline.clearingExpected}
                          </span>
                        </div>
                        <div className="bg-surface-container p-4 rounded-2xl flex flex-col gap-3 border border-outline-variant/20">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                            {msg.dispersionTimeline.forecasts.map(f => (
                              <div
                                key={f.time}
                                className="bg-surface-container-lowest p-2.5 rounded-xl flex flex-col shadow-xs"
                              >
                                <span className="font-label-sm text-label-sm text-on-surface-variant">
                                  {f.time}
                                </span>
                                <span
                                  className={`font-title-md text-title-md font-semibold mt-1 ${
                                    f.isDrop ? 'text-primary' : 'text-amber-800'
                                  }`}
                                >
                                  {f.pm25}
                                </span>
                                <span
                                  className={`font-body-sm text-[11px] ${
                                    f.isDrop ? 'text-primary' : 'text-on-surface-variant'
                                  }`}
                                >
                                  {f.status}
                                </span>
                              </div>
                            ))}
                          </div>
                          <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                            {msg.dispersionTimeline.summaryText}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* SECTION 6: Practical Recommended Actions */}
                    {msg.recommendations && (
                      <div className="flex flex-col gap-2">
                        <span className="font-title-sm text-title-sm text-on-surface font-semibold flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-primary text-[18px]">
                            verified_user
                          </span>
                          Actionable Recommendations for Today
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                          {msg.recommendations.map(rec => (
                            <div
                              key={rec.title}
                              className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1.5 border border-outline-variant/20"
                            >
                              <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                                <span className="material-symbols-outlined text-[18px]">
                                  {rec.icon}
                                </span>
                              </div>
                              <span className="font-title-sm text-title-sm text-on-surface font-semibold">
                                {rec.title}
                              </span>
                              <p className="font-body-sm text-body-sm text-on-surface-variant">
                                {rec.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Source Footnote, Distinction & Action Bar */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-outline-variant/20">
                      <div className="flex flex-wrap items-center gap-2 text-on-surface-variant font-body-sm text-body-sm">
                        <span className="material-symbols-outlined text-primary text-[16px]">
                          verified
                        </span>
                        <span>{msg.sourceText || `Synthesized from ${location.stationName} & Sentinel-5P.`}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* Listen to AI Briefing Button */}
                        <button
                          onClick={() => handlePlaySpeech(msg)}
                          disabled={isLoadingAudioId === msg.id}
                          className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm flex items-center gap-1.5 transition-colors cursor-pointer border ${
                            playingMessageId === msg.id
                              ? 'bg-primary text-on-primary border-primary'
                              : 'bg-surface-container hover:bg-surface-container-high text-on-surface border-outline-variant/30'
                          }`}
                          title="Listen to spoken audio synthesis"
                          type="button"
                        >
                          {isLoadingAudioId === msg.id ? (
                            <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>
                          ) : (
                            <span className="material-symbols-outlined text-[16px]">
                              {playingMessageId === msg.id ? 'volume_off' : 'volume_up'}
                            </span>
                          )}
                          <span>{playingMessageId === msg.id ? 'Stop Voice' : 'Listen'}</span>
                        </button>

                        <button
                          onClick={() => setFeedbackGiven({ ...feedbackGiven, [msg.id]: 'up' })}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            feedbackGiven[msg.id] === 'up'
                              ? 'bg-primary text-on-primary'
                              : 'text-outline hover:text-on-surface hover:bg-surface-container'
                          }`}
                          title="Helpful"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">thumb_up</span>
                        </button>
                        <button
                          onClick={() => setFeedbackGiven({ ...feedbackGiven, [msg.id]: 'down' })}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            feedbackGiven[msg.id] === 'down'
                              ? 'bg-error text-on-error'
                              : 'text-outline hover:text-on-surface hover:bg-surface-container'
                          }`}
                          title="Not helpful"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">thumb_down</span>
                        </button>
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText?.(
                              `EcoLens AI Briefing: In ${location.city}, PM2.5 is ${location.telemetry.pm25.value} µg/m³. Synthesis: ${msg.text || msg.causalBreakdown?.bodyParagraph1 || ''}`
                            );
                          }}
                          className="p-1.5 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                          title="Share synthesis"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">share</span>
                        </button>
                      </div>
                    </div>

                    {/* Interactive Follow-up Prompt Pills */}
                    {msg.followUps && msg.followUps.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="font-label-sm text-label-sm text-on-surface-variant mr-1">
                          Suggested Follow-ups:
                        </span>
                        {msg.followUps.map(fu => (
                          <button
                            key={fu}
                            onClick={() => handleSend(fu)}
                            className="px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface font-body-sm text-body-sm transition-all flex items-center gap-1 cursor-pointer border border-outline-variant/20"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-primary text-[14px]">
                              chat
                            </span>
                            {fu}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* In-Flight Synthesizing Bubble */}
            {isSending && (
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 text-primary">
                <span className="material-symbols-outlined text-[20px] animate-spin">refresh</span>
                <span className="font-body-md text-body-md font-medium">
                  Synthesizing real-time telemetry from Google Grounding and {location.stationName}...
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Sticky Bottom Chat Input Bar with Speech-to-Text */}
          <div className="sticky bottom-6 z-20 w-full">
            <div className="bg-surface-container-lowest/95 backdrop-blur-md p-3 rounded-3xl shadow-xl border border-outline-variant/40 flex flex-col gap-2">
              {/* Quick Metadata Inside Input Bar */}
              <div className="flex items-center justify-between px-2 pt-1 text-on-surface-variant font-label-sm text-label-sm">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-primary font-medium">
                    <span className="material-symbols-outlined text-[16px]">location_on</span>
                    Targeting: <strong>{location.name}</strong>
                  </span>
                  <span className="text-outline-variant">•</span>
                  <span className="hidden sm:inline">Sensors: Active</span>
                </div>
                {voiceNotice && (
                  <span className="text-primary font-medium text-xs animate-pulse">
                    {voiceNotice}
                  </span>
                )}
              </div>

              {/* Input Form Box */}
              <form
                onSubmit={e => {
                  e.preventDefault();
                  handleSend(inputText);
                }}
                className="flex items-center gap-1.5 bg-surface-container-low px-3 py-1.5 rounded-2xl border border-outline-variant/20"
              >
                {/* Photo attachment button */}
                <button
                  onClick={onOpenReportModal}
                  className="p-2 rounded-xl text-outline hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
                  title="Attach local photo for particulate/emission analysis"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px]">add_a_photo</span>
                </button>

                {/* Speech-to-Text Microphone Button */}
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isTranscribing}
                  className={`p-2 rounded-xl transition-all cursor-pointer ${
                    isRecording
                      ? 'bg-error text-on-error animate-pulse shadow-sm'
                      : 'text-outline hover:text-primary hover:bg-surface-container'
                  }`}
                  title={isRecording ? 'Stop recording & transcribe' : 'Speak your question (Google Speech-to-Text)'}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {isRecording ? 'mic_off' : 'mic'}
                  </span>
                </button>

                {/* Input Text Field */}
                <input
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  disabled={isSending}
                  className="w-full bg-transparent py-2.5 px-1 font-body-lg text-body-lg text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none"
                  placeholder={
                    isRecording
                      ? 'Listening... speak your question...'
                      : isTranscribing
                      ? 'Transcribing audio via Google Speech-to-Text...'
                      : 'Ask anything about air, weather, pollution, nearby parks, or advisories...'
                  }
                  type="text"
                />

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={isSending || !inputText.trim()}
                  className="h-10 px-4 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 text-on-primary font-title-sm text-title-sm flex items-center justify-center gap-1 transition-all shadow-xs cursor-pointer"
                >
                  <span className="hidden sm:inline font-semibold">Send</span>
                  <span className="material-symbols-outlined text-[18px]">send</span>
                </button>
              </form>

              {/* Footnote Disclaimer */}
              <div className="px-3 pb-1 text-center">
                <p className="font-body-sm text-[11px] text-on-surface-variant leading-none">
                  EcoLens AI combines ground station telemetry, Google Maps locations, and Google Search grounding. For acute health concerns, consult local medical guidelines.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ---------------------------------------------------- */}
      {/* GEMINI LIVE VOICE CONVERSATION MODAL / DOCK */}
      {/* ---------------------------------------------------- */}
      {isLiveVoiceOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl flex flex-col gap-6 relative">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">record_voice_over</span>
                </div>
                <div>
                  <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                    Gemini Live Voice Session
                  </h2>
                  <span className="font-label-sm text-label-sm text-primary flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                    Anchored to {location.name} (AQI {location.aqi})
                  </span>
                </div>
              </div>
              <button
                onClick={closeLiveVoiceMode}
                className="p-2 rounded-xl text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                title="Close Live Voice"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Visualizer Orb / Waveform */}
            <div className="flex flex-col items-center justify-center py-6 bg-surface-container-low rounded-2xl border border-outline-variant/20 gap-4">
              <div className="relative flex items-center justify-center">
                <div className={`w-28 h-28 rounded-full flex items-center justify-center transition-all ${
                  isLiveAiSpeaking
                    ? 'bg-primary/20 scale-110 shadow-lg shadow-primary/20'
                    : isLiveListening
                    ? 'bg-error/20 scale-105'
                    : 'bg-surface-container-high'
                }`}>
                  <div className={`w-18 h-18 rounded-full flex items-center justify-center text-white transition-all ${
                    isLiveAiSpeaking ? 'bg-primary' : isLiveListening ? 'bg-error' : 'bg-primary/80'
                  }`}>
                    <span className="material-symbols-outlined text-[32px]">
                      {isLiveAiSpeaking ? 'volume_up' : isLiveListening ? 'mic' : 'hearing'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-center px-4">
                <span className="font-label-md text-label-md text-on-surface font-semibold block">
                  {isLiveAiSpeaking ? 'EcoLens Speaking...' : isLiveListening ? 'Listening to your voice...' : 'Speak naturally with EcoLens'}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant block mt-1">
                  Ask about current air conditions, jogging safety, or nearby pollution observations.
                </span>
              </div>
            </div>

            {/* Live Dialogue Card */}
            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
              {liveUserQuery && (
                <div className="p-3 rounded-xl bg-surface-container text-right">
                  <span className="font-label-sm text-[11px] text-on-surface-variant block mb-0.5">You</span>
                  <p className="font-body-md text-body-md text-on-surface font-medium">{liveUserQuery}</p>
                </div>
              )}
              {liveAiReply && (
                <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20">
                  <span className="font-label-sm text-[11px] text-primary block mb-0.5 font-semibold">EcoLens AI</span>
                  <p className="font-body-md text-body-md text-on-surface leading-relaxed">{liveAiReply}</p>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-outline-variant/20">
              <button
                onClick={closeLiveVoiceMode}
                className="px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-title-sm text-title-sm cursor-pointer"
                type="button"
              >
                Switch to Text
              </button>
              <button
                onClick={handleLiveSpeakToggle}
                className={`flex-1 py-3 px-6 rounded-xl font-title-sm text-title-sm font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all ${
                  isLiveListening
                    ? 'bg-error text-on-error'
                    : 'bg-primary text-on-primary hover:bg-primary/90'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {isLiveListening ? 'stop' : 'mic'}
                </span>
                <span>{isLiveListening ? 'Stop Listening' : 'Press to Speak'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
