'use client';

import React, { useState, useRef } from 'react';
import { useApp, IntegrationsState } from '@/context/AppContext';
import { 
  Activity, 
  Sparkles, 
  Upload, 
  Check, 
  RefreshCw, 
  Wifi, 
  WifiOff, 
  Heart,
  Droplet,
  Smartphone,
  Flame,
  FileCode,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

export default function IntegrationsPage() {
  const {
    isLoaded,
    integrationsState,
    connectIntegration,
    parseAppleHealthXML,
    calendarDateKey
  } = useApp();

  const [dragActive, setDragActive] = useState(false);
  const [xmlStatus, setXmlStatus] = useState<'idle' | 'parsing' | 'success' | 'error'>('idle');
  const [xmlErrorText, setXmlErrorText] = useState('');
  const [syncingPlatform, setSyncingPlatform] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    if (!file.name.endsWith('.xml')) {
      setXmlStatus('error');
      setXmlErrorText('Invalid file format. Please upload an Apple Health export .xml file.');
      return;
    }

    setXmlStatus('parsing');
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const text = e.target?.result as string;
        const success = await parseAppleHealthXML(text);
        if (success) {
          setXmlStatus('success');
        } else {
          setXmlStatus('error');
          setXmlErrorText('Failed parsing XML nodes. Check file integrity.');
        }
      };
      reader.readAsText(file);
    } catch (e) {
      setXmlStatus('error');
      setXmlErrorText('Error reading file.');
    }
  };

  // Simulate OAuth connection
  const handleSimulateOAuth = (platform: keyof IntegrationsState, brandColor: string) => {
    setSyncingPlatform(platform);
    setTimeout(() => {
      setSyncingPlatform(null);
      if (integrationsState[platform].connected) {
        connectIntegration(platform, false);
      } else {
        // Feed custom simulation mock metrics
        let mock = null;
        if (platform === 'strava') {
          mock = [
            { date: calendarDateKey, distance: 7.4, calories: 580, duration: 45 }
          ];
        }
        connectIntegration(platform, true, mock);
      }
    }, 800);
  };

  // Simulate Apple Health XML File parser with dummy XML content
  const handleSimulateXMLParse = async () => {
    setXmlStatus('parsing');
    setTimeout(async () => {
      const dummyXML = `
        <?xml version="1.0" encoding="UTF-8"?>
        <HealthData>
          <Record type="HKQuantityTypeIdentifierStepCount" value="12840" startDate="2026-05-20 18:00:00" />
          <Record type="HKQuantityTypeIdentifierStepCount" value="4500" startDate="2026-05-20 12:00:00" />
          <Record type="HKQuantityTypeIdentifierActiveEnergyBurned" value="450" startDate="2026-05-20 18:00:00" />
          <Workout type="HKWorkoutActivityTypeRunning" duration="35" calories="380" startDate="2026-05-20 08:00:00" />
        </HealthData>
      `;
      const success = await parseAppleHealthXML(dummyXML);
      if (success) {
        setXmlStatus('success');
      } else {
        setXmlStatus('error');
      }
    }, 1000);
  };

  if (!isLoaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-zinc-500">
        <Sparkles className="w-8 h-8 animate-spin text-purple-500 mb-4" />
        <span className="text-xs font-bold tracking-widest font-title">CONNECTING DATA SENSORS...</span>
      </div>
    );
  }

  return (
    <div className="theme-integrations space-y-6">
      
      {/* Header */}
      <div className="relative overflow-hidden p-6 rounded-3xl border border-zinc-800/80 bg-zinc-900/10 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
        <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-purple-500/5 blur-3xl pointer-events-none" />
        
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center gap-2 mb-1.5 justify-center md:justify-start">
            <span className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800">
              <Activity className="w-5 h-5 text-purple-400 animate-pulse" />
            </span>
            <span className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">BIOMETRIC INTEGRATIONS HUB</span>
          </div>
          <h2 className="text-2xl font-extrabold font-title text-white tracking-tight">
            Centralized Metrics Sync
          </h2>
          <p className="text-zinc-400 text-xs mt-1.5 max-w-xl font-sans leading-relaxed">
            Consolidate your hardware trackers and workouts. Connect mock OAuth streams or upload Apple Health XML backups to automatically increase water log volume thresholds.
          </p>
        </div>
      </div>

      {/* Main Grid Chassis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Trackers & OAuth Simulators (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* 1. STRAVA */}
            <div className={`card-chassis relative overflow-hidden flex flex-col justify-between p-5 min-h-[220px] transition-all border-orange-500/10 ${
              integrationsState.strava.connected ? 'bg-orange-500/[0.02] border-orange-500/30' : ''
            }`}>
              <div className="absolute -right-6 -top-6 w-20 h-20 bg-orange-500/5 rounded-full blur-xl pointer-events-none" />
              
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-black tracking-widest font-title text-orange-500 uppercase">STRAVA CONNECTOR</span>
                  {integrationsState.strava.connected ? (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      <Wifi className="w-3 h-3" />
                      CONNECTED
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-zinc-500 border border-zinc-800 bg-zinc-900/60 px-2 py-0.5 rounded-full">
                      <WifiOff className="w-3 h-3" />
                      DISCONNECTED
                    </span>
                  )}
                </div>

                <p className="text-[10px] text-zinc-400 leading-normal font-sans mb-4">
                  Sync active workout cardiovascular metrics (distance, run paces, cycling durations) and caloric expend volumes.
                </p>

                {integrationsState.strava.connected && (
                  <div className="bg-black/40 border border-zinc-900 p-2.5 rounded-xl space-y-1 mt-2 text-[10px] font-mono">
                    <div className="flex justify-between text-zinc-400">
                      <span>Activities today:</span>
                      <span className="text-white font-bold">{integrationsState.strava.activities.length} run/ride</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Caloric Burn:</span>
                      <span className="text-orange-400 font-bold">
                        {integrationsState.strava.activities.reduce((s, a) => s + a.calories, 0)} kcal
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <button
                disabled={syncingPlatform === 'strava'}
                onClick={() => handleSimulateOAuth('strava', 'orange-500')}
                className={`w-full py-2 border rounded-xl text-[10px] font-bold font-title tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 mt-4 ${
                  integrationsState.strava.connected
                    ? 'border-orange-500/20 bg-zinc-950 text-orange-400 hover:bg-orange-500/10'
                    : 'border-zinc-800 bg-zinc-950 hover:bg-orange-500/10 text-zinc-400 hover:text-white hover:border-orange-500/30'
                }`}
              >
                {syncingPlatform === 'strava' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : integrationsState.strava.connected ? (
                  'TERMINATE SYNC'
                ) : (
                  'OAUTH CONNECT'
                )}
              </button>
            </div>

            {/* 2. GARMIN */}
            <div className={`card-chassis relative overflow-hidden flex flex-col justify-between p-5 min-h-[220px] transition-all border-sky-500/10 ${
              integrationsState.garmin.connected ? 'bg-sky-500/[0.02] border-sky-500/30' : ''
            }`}>
              <div className="absolute -right-6 -top-6 w-20 h-20 bg-sky-500/5 rounded-full blur-xl pointer-events-none" />
              
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-black tracking-widest font-title text-sky-400 uppercase">GARMIN CONNECT</span>
                  {integrationsState.garmin.connected ? (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      <Wifi className="w-3 h-3" />
                      CONNECTED
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-zinc-500 border border-zinc-800 bg-zinc-900/60 px-2 py-0.5 rounded-full">
                      <WifiOff className="w-3 h-3" />
                      DISCONNECTED
                    </span>
                  )}
                </div>

                <p className="text-[10px] text-zinc-400 leading-normal font-sans mb-4">
                  Stream continuous step count tracking, physical activity hours, and real-time active metabolic thermogenesis.
                </p>

                {integrationsState.garmin.connected && (
                  <div className="bg-black/40 border border-zinc-900 p-2.5 rounded-xl space-y-1 mt-2 text-[10px] font-mono">
                    <div className="flex justify-between text-zinc-400">
                      <span>Daily Steps logged:</span>
                      <span className="text-white font-bold">{integrationsState.garmin.steps} steps</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Cardio Hours:</span>
                      <span className="text-sky-400 font-bold">{integrationsState.garmin.activeHours} hrs</span>
                    </div>
                  </div>
                )}
              </div>

              <button
                disabled={syncingPlatform === 'garmin'}
                onClick={() => handleSimulateOAuth('garmin', 'sky-400')}
                className={`w-full py-2 border rounded-xl text-[10px] font-bold font-title tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 mt-4 ${
                  integrationsState.garmin.connected
                    ? 'border-sky-500/20 bg-zinc-950 text-sky-400 hover:bg-sky-500/10'
                    : 'border-zinc-800 bg-zinc-950 hover:bg-sky-500/10 text-zinc-400 hover:text-white hover:border-sky-500/30'
                }`}
              >
                {syncingPlatform === 'garmin' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : integrationsState.garmin.connected ? (
                  'TERMINATE SYNC'
                ) : (
                  'OAUTH CONNECT'
                )}
              </button>
            </div>

            {/* 3. ZEPP LIFE (XIAOMI MI BAND) */}
            <div className={`card-chassis relative overflow-hidden flex flex-col justify-between p-5 min-h-[220px] transition-all border-amber-500/10 ${
              integrationsState.zepp.connected ? 'bg-amber-500/[0.02] border-amber-500/30' : ''
            }`}>
              <div className="absolute -right-6 -top-6 w-20 h-20 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
              
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-black tracking-widest font-title text-[#F2C063] uppercase">ZEPP LIFE FLOW</span>
                  {integrationsState.zepp.connected ? (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      <Wifi className="w-3 h-3" />
                      CONNECTED
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-zinc-500 border border-zinc-800 bg-zinc-900/60 px-2 py-0.5 rounded-full">
                      <WifiOff className="w-3 h-3" />
                      DISCONNECTED
                    </span>
                  )}
                </div>

                <p className="text-[10px] text-zinc-400 leading-normal font-sans mb-4">
                  Synchronize step logs and active hours directly from Mi Band, Amazfit, or Zepp hardware track profiles.
                </p>

                {integrationsState.zepp.connected && (
                  <div className="bg-black/40 border border-zinc-900 p-2.5 rounded-xl space-y-1 mt-2 text-[10px] font-mono">
                    <div className="flex justify-between text-zinc-400">
                      <span>Tracker steps today:</span>
                      <span className="text-white font-bold">{integrationsState.zepp.steps} steps</span>
                    </div>
                  </div>
                )}
              </div>

              <button
                disabled={syncingPlatform === 'zepp'}
                onClick={() => handleSimulateOAuth('zepp', 'amber-400')}
                className={`w-full py-2 border rounded-xl text-[10px] font-bold font-title tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 mt-4 ${
                  integrationsState.zepp.connected
                    ? 'border-amber-500/20 bg-zinc-950 text-amber-500 hover:bg-amber-500/10'
                    : 'border-zinc-800 bg-zinc-950 hover:bg-amber-500/10 text-zinc-400 hover:text-white hover:border-amber-500/30'
                }`}
              >
                {syncingPlatform === 'zepp' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : integrationsState.zepp.connected ? (
                  'TERMINATE SYNC'
                ) : (
                  'OAUTH CONNECT'
                )}
              </button>
            </div>

            {/* 4. APPLE HEALTH */}
            <div className={`card-chassis relative overflow-hidden flex flex-col justify-between p-5 min-h-[220px] transition-all border-rose-500/10 ${
              integrationsState.appleHealth.connected ? 'bg-rose-500/[0.02] border-rose-500/30' : ''
            }`}>
              <div className="absolute -right-6 -top-6 w-20 h-20 bg-rose-500/5 rounded-full blur-xl pointer-events-none" />
              
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-black tracking-widest font-title text-rose-400 uppercase">APPLE HEALTH XML</span>
                  {integrationsState.appleHealth.connected ? (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      <Wifi className="w-3 h-3" />
                      PARSED
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-zinc-500 border border-zinc-800 bg-zinc-900/60 px-2 py-0.5 rounded-full">
                      <WifiOff className="w-3 h-3" />
                      NO BACKUP
                    </span>
                  )}
                </div>

                <p className="text-[10px] text-zinc-400 leading-normal font-sans mb-4">
                  Drag and drop your exported Apple Health <code className="text-zinc-500">export.xml</code> backup to process metrics locally.
                </p>

                {integrationsState.appleHealth.connected && (
                  <div className="bg-black/40 border border-zinc-900 p-2.5 rounded-xl space-y-1 mt-2 text-[10px] font-mono">
                    <div className="flex justify-between text-zinc-400">
                      <span>Total XML items parsed:</span>
                      <span className="text-white font-bold">{integrationsState.appleHealth.xmlParsedCount} records</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Last Upload:</span>
                      <span className="text-rose-400 font-bold truncate max-w-[120px]" title={integrationsState.appleHealth.lastUpload}>
                        {integrationsState.appleHealth.lastUpload.split(',')[0]}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <button
                disabled={syncingPlatform === 'appleHealth'}
                onClick={() => {
                  if (integrationsState.appleHealth.connected) {
                    connectIntegration('appleHealth', false);
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                className={`w-full py-2 border rounded-xl text-[10px] font-bold font-title tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 mt-4 ${
                  integrationsState.appleHealth.connected
                    ? 'border-rose-500/20 bg-zinc-950 text-rose-400 hover:bg-rose-500/10'
                    : 'border-zinc-800 bg-zinc-950 hover:bg-rose-500/10 text-zinc-400 hover:text-white hover:border-rose-500/30'
                }`}
              >
                {integrationsState.appleHealth.connected ? 'CLEAR XML RECORDS' : 'SELECT XML BACKUP'}
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xml"
                className="hidden"
              />
            </div>

          </div>

        </div>

        {/* Right Side: Drag-and-drop XML zone & Simulation triggers (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* File drop zone box */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`card-chassis min-h-[220px] flex flex-col items-center justify-center text-center p-8 border-dashed border-2 transition-all select-none relative overflow-hidden ${
              dragActive 
                ? 'border-purple-500 bg-purple-500/[0.03] scale-[0.99]' 
                : 'border-zinc-800 bg-zinc-950/20'
            }`}
          >
            <Upload className={`w-8 h-8 mb-3 transition-transform ${dragActive ? 'text-purple-400 -translate-y-1' : 'text-zinc-500'}`} />
            
            <span className="text-xs font-bold text-white font-title uppercase tracking-wider block mb-1">
              DRAG & DROP APPLE HEALTH XML
            </span>
            <p className="text-[10px] text-zinc-500 max-w-[240px] leading-normal font-sans mb-4">
              Export XML from your Apple Health app on iOS, and drop it here. Processing is 100% private and runs fully client-side on your browser.
            </p>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 rounded-xl text-[10px] font-bold font-title tracking-wider uppercase transition-colors"
            >
              BROWSE LOCAL STORAGE
            </button>

            {/* XML Parsing states indicators */}
            {xmlStatus === 'parsing' && (
              <div className="absolute inset-0 bg-black/90 backdrop-blur-xs flex flex-col items-center justify-center">
                <RefreshCw className="w-6 h-6 text-purple-400 animate-spin mb-2" />
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">PROCESSING XML record INDEXES...</span>
              </div>
            )}

            {xmlStatus === 'success' && (
              <div className="absolute inset-0 bg-black/95 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
                <Check className="w-8 h-8 text-emerald-400 mb-2 border border-emerald-500/20 bg-emerald-500/10 p-1.5 rounded-full" />
                <span className="text-xs font-extrabold text-emerald-400 font-title uppercase tracking-wider block leading-none">XML DATA IMPORTED</span>
                <p className="text-[9px] text-zinc-400 mt-2 max-w-[220px] leading-normal">
                  Successfully extracted step logs and active caloric metrics. Water Coach intake recommendations updated!
                </p>
                <button
                  onClick={() => setXmlStatus('idle')}
                  className="mt-4 text-[9px] font-bold text-zinc-500 hover:text-white uppercase tracking-widest font-mono"
                >
                  DISMISS
                </button>
              </div>
            )}

            {xmlStatus === 'error' && (
              <div className="absolute inset-0 bg-black/95 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
                <AlertCircle className="w-8 h-8 text-rose-500 mb-2 border border-rose-500/20 bg-rose-500/10 p-1.5 rounded-full" />
                <span className="text-xs font-extrabold text-rose-500 font-title uppercase tracking-wider block leading-none">IMPORT ENCOUNTERED ERROR</span>
                <p className="text-[9px] text-zinc-400 mt-2 max-w-[220px] leading-normal">
                  {xmlErrorText || 'XML nodes invalid. Confirm export format.'}
                </p>
                <button
                  onClick={() => setXmlStatus('idle')}
                  className="mt-4 text-[9px] font-bold text-zinc-500 hover:text-white uppercase tracking-widest font-mono"
                >
                  TRY AGAIN
                </button>
              </div>
            )}
          </div>

          {/* Quick simulator helper trigger for testing parser */}
          <div className="card-chassis relative border-purple-500/10">
            <h3 className="section-title text-purple-400">DEVELOPER SANDBOX SIMULATION</h3>
            <p className="text-[10px] text-zinc-500 mb-3.5 leading-normal">
              No real XML export files handy? Use the sandbox trigger to load a mock Apple Health backup package automatically.
            </p>

            <button
              onClick={handleSimulateXMLParse}
              disabled={xmlStatus === 'parsing'}
              className="w-full py-2.5 border border-purple-500/20 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 rounded-xl text-[10px] font-bold font-title tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(147,51,234,0.05)] flex items-center justify-center gap-1.5"
            >
              <FileCode className="w-4 h-4 text-purple-400" />
              SIMULATE APPLE HEALTH IMPORT (⚡)
            </button>
          </div>

          {/* Biometrics calibration summary card */}
          <div className="card-chassis">
            <h3 className="section-title">INTEGRATIONS METRIC ACTION</h3>
            <p className="text-[10px] text-zinc-500 mb-4 leading-normal">
              Track active multiplier calculations synced directly to your daily hydration bounds.
            </p>

            <div className="space-y-3.5 mt-2 text-xs font-sans">
              <div className="flex justify-between items-center text-zinc-500 border-b border-zinc-900 pb-2">
                <span>Strava cardio bonus (0.5ml per calorie):</span>
                <span className="font-mono text-white">
                  +{integrationsState.strava.connected 
                    ? integrationsState.strava.activities.reduce((s, a) => s + a.calories, 0) * 0.5 
                    : 0
                  }ml
                </span>
              </div>
              <div className="flex justify-between items-center text-zinc-500 border-b border-zinc-900 pb-2">
                <span>Garmin steps bonus (100ml per 1000 steps):</span>
                <span className="font-mono text-white">
                  +{integrationsState.garmin.connected 
                    ? Math.round((integrationsState.garmin.steps / 1000) * 100) 
                    : 0
                  }ml
                </span>
              </div>
              <div className="flex justify-between items-center text-zinc-500 border-b border-zinc-900 pb-2">
                <span>Zepp Life bonus (100ml per 1000 steps):</span>
                <span className="font-mono text-white">
                  +{integrationsState.zepp.connected 
                    ? Math.round((integrationsState.zepp.steps / 1000) * 100) 
                    : 0
                  }ml
                </span>
              </div>
              <div className="flex justify-between items-center text-zinc-500 pt-1">
                <span>Apple Health XML steps bonus:</span>
                <span className="font-mono text-white">
                  +{integrationsState.appleHealth.connected 
                    ? Math.round((integrationsState.appleHealth.xmlParsedCount / 1000) * 100) 
                    : 0
                  }ml
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
