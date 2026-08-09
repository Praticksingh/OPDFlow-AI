import React, { useState } from "react";
import { 
  Tv, 
  Volume2, 
  ChevronRight, 
  AlertCircle,
  Building
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { useMockDB } from "../hooks/useMockDB";

export const PublicDisplayPlaceholder: React.FC = () => {
  const [selectedDept, setSelectedDept] = useState("CARD");

  const db = useMockDB();

  // Find department metadata dynamically from synchronized database state
  const currentDept = db.departments.find(d => d.code === selectedDept) || db.departments[0];

  const speakTokenAnnouncement = () => {
    if ("speechSynthesis" in window) {
      if (!currentDept.nowServing) {
        const text = `No patient is currently being called for the ${currentDept.name} department.`;
        const utterance = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(utterance);
        return;
      }
      const text = `Token number ${currentDept.nowServing.split("").join(" ")}, please proceed to ${currentDept.name} clinic, ${currentDept.room}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9; // Auditory medical clarity speed
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Browser Speech Synthesis is not supported in this browser.");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Settings bar / Selection */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <Tv className="h-5 w-5 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">Clinic TV Display Monitor</span>
          <Badge variant="neutral">TV Layout Mode</Badge>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Filter Dept:</span>
          <select 
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-sm border border-slate-300 rounded px-2.5 py-1.5 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
          >
            {db.departments.map((d) => (
              <option key={d.code} value={d.code}>{d.name} ({d.room})</option>
            ))}
          </select>

          <Button 
            variant="outline" 
            size="sm"
            onClick={speakTokenAnnouncement}
            title="Simulate Voice Announcement"
          >
            <Volume2 className="h-4 w-4 text-teal-600" />
            <span className="ml-1 text-xs">Voice Announcement</span>
          </Button>
        </div>
      </div>

      {/* Main TV Screen: Extra Bold, high-contrast display */}
      <div className="bg-slate-950 text-white rounded-2xl border-4 border-slate-800 shadow-premium overflow-hidden p-6 sm:p-12 text-center space-y-12">
        
        {/* Header Display */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-teal-500 rounded-full flex items-center justify-center">
              <Building className="h-5 w-5 text-slate-950" />
            </div>
            <span className="text-lg sm:text-2xl font-bold tracking-tight text-slate-100 uppercase">
              {currentDept.name} &mdash; {currentDept.room}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600 animate-ping" />
            <span className="text-xs sm:text-sm font-mono text-slate-500 font-semibold tracking-widest">
              LIVE BROADCAST
            </span>
          </div>
        </div>

        {/* Primary Call: NOW SERVING */}
        {currentDept.nowServing ? (
          <div className="space-y-6">
            <span className="block text-slate-400 text-lg sm:text-xl font-bold tracking-widest uppercase">
              NOW SERVING
            </span>
            <div className="text-7xl sm:text-9xl font-black tracking-tight text-teal-400 select-all font-mono drop-shadow-[0_0_15px_rgba(20,184,166,0.15)]">
              {currentDept.nowServing}
            </div>
            <p className="text-2xl sm:text-3xl text-slate-100 font-bold tracking-tight">
              Please proceed to <span className="underline decoration-teal-500 decoration-2 underline-offset-4">{currentDept.room}</span>
            </p>
          </div>
        ) : (
          <div className="space-y-6 py-12">
            <span className="block text-slate-500 text-lg sm:text-xl font-bold tracking-widest uppercase">
              DEPT QUEUE STATUS
            </span>
            <div className="text-4xl sm:text-6xl font-black tracking-tight text-slate-600 uppercase">
              {currentDept.status === "PAUSED" ? "Queue Paused" : currentDept.status === "ON_BREAK" ? "On Break" : "No Active Calls"}
            </div>
            <p className="text-sm sm:text-base text-slate-400 max-w-sm mx-auto">
              {currentDept.status === "ACTIVE" 
                ? "Waiting for the clinician to call the next token. Please watch the monitor."
                : "This clinic is temporarily not calling tokens. Contact the front reception desk for assistance."
              }
            </p>
          </div>
        )}

        {/* Next Tokens Row */}
        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-6">
          <span className="text-slate-400 text-sm sm:text-base font-bold tracking-wider uppercase">
            NEXT WAITING TO BE CALLED:
          </span>
          {currentDept.nextTokens.length > 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 font-mono text-xl sm:text-3xl font-extrabold text-slate-300">
              {currentDept.nextTokens.slice(0, 5).map((t, idx) => (
                <React.Fragment key={t}>
                  {idx > 0 && <ChevronRight className="h-5 w-5 text-slate-600 shrink-0" />}
                  <span className="hover:text-white transition-colors duration-200">{t}</span>
                </React.Fragment>
              ))}
              {currentDept.nextTokens.length > 5 && (
                <span className="text-sm text-slate-500 font-sans tracking-wide">
                  +{currentDept.nextTokens.length - 5} more
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-600 font-mono text-sm tracking-widest">
              NO PATIENTS WAITING
            </span>
          )}
        </div>

      </div>

      {/* Safety info disclaimer at the footer */}
      <div className="bg-slate-100 border border-slate-200 rounded-lg p-5 flex items-start gap-3.5 shadow-sm text-xs text-slate-500 leading-relaxed max-w-3xl mx-auto">
        <AlertCircle className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-slate-700">Patient Confidentiality & Accessibility Note</h4>
          <p className="mt-0.5">
            To ensure patient privacy compliant with international healthcare recommendations, this public queuing screen never displays patient names, diagnosis descriptions, symptoms, phone numbers, or administrative registration IDs. It serves solely as a token calling mechanism visible from a distance.
          </p>
        </div>
      </div>

    </div>
  );
};
