import React, { useState } from "react";
import { 
  Building, 
  Plus, 
  Users, 
  Clock,
  History,
  PauseCircle,
  PlayCircle
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Dialog } from "../components/ui/dialog";
import { TriageRuleCard } from "../components/ui/TriageRuleCard";
import { useMockDB } from "../hooks/useMockDB";
import { setDepartmentStatus, addDepartment, resetDB } from "../utils/mockState";
import { useAuth } from "../context/AuthContext";

export const AdminPlaceholder: React.FC = () => {
  const [isAddDeptOpen, setIsAddDeptOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptCode, setNewDeptCode] = useState("");
  const [newDeptCap, setNewDeptCap] = useState("3");

  const db = useMockDB();
  const { profile, user } = useAuth();

  const adminName = profile?.fullName ?? user?.email?.split("@")[0] ?? "Administrator";

  // Calculate dynamic stats
  const totalWaiting = db.departments.reduce((acc, dept) => acc + dept.waiting, 0);
  const totalTreating = db.departments.reduce((acc, dept) => acc + dept.treating, 0);
  
  // Find critical patient count in activeVisits
  const criticalCount = db.activeVisits.filter(
    v => v.priority === "p1" && 
    v.status !== "COMPLETED" && 
    v.status !== "NO_SHOW" && 
    v.status !== "CANCELLED"
  ).length;

  const adminStats = [
    { label: "Total Waiting", value: `${totalWaiting} Patients`, subtext: "Across active departments" },
    { label: "Rooms Occupied", value: `${totalTreating} Consultation(s)`, subtext: "Live treating patients" },
    { label: "P1 Critical Count", value: `${criticalCount} Cases`, subtext: "Requiring immediate call" },
    { label: "Active Clinics", value: `${db.departments.filter(d => d.status === "ACTIVE").length} Open`, subtext: `${db.departments.filter(d => d.status === "PAUSED").length} Paused` }
  ];

  const handleToggleStatus = (code: string, currentStatus: string) => {
    const nextStatus = currentStatus === "ACTIVE" ? "PAUSED" : "ACTIVE";
    setDepartmentStatus(code, nextStatus, adminName);
  };

  const handleCreateDepartment = () => {
    if (!newDeptName || !newDeptCode) return;
    const capacity = parseInt(newDeptCap, 10) || 3;
    const success = addDepartment(newDeptName, newDeptCode, capacity, adminName);
    
    if (success) {
      setIsAddDeptOpen(false);
      setNewDeptName("");
      setNewDeptCode("");
      setNewDeptCap("3");
    } else {
      alert("A department with this code already exists!");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-lg border border-slate-200/80 shadow-premium">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Hospital Administration</span>
            <Badge variant="neutral">Phase 0 Sync Ready</Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mt-1">
            OPD Operations Command Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin Profile: {adminName} | Supervisors reporting normal metrics.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={resetDB}>
            Reset Demo Database
          </Button>
          <Button size="sm" onClick={() => setIsAddDeptOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            <span>Add Department</span>
          </Button>
        </div>
      </div>

      {/* Hospital stats widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {adminStats.map((stat, i) => (
          <Card key={i}>
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-500 block">{stat.label}</span>
              <span className="text-2xl font-bold text-slate-800 tracking-tight block">{stat.value}</span>
              <span className="text-[10px] text-slate-400 font-medium block uppercase tracking-wider">{stat.subtext}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Triage Reference Rules Sheet */}
      <TriageRuleCard />

      {/* Department Cards Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
          <Building className="h-5 w-5 text-slate-400" />
          <span>Department Performance Cards</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {db.departments.map((dept) => {
            const isPaused = dept.status === "PAUSED";
            const isBreak = dept.status === "ON_BREAK";
            const capacityPercentage = Math.min((dept.currentCapacity / dept.maxCapacity) * 100, 100);
            
            return (
              <Card key={dept.id} className="flex flex-col justify-between hover:border-slate-300 transition-colors">
                <div>
                  <CardHeader className="p-0 mb-3 flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">{dept.code}</span>
                      <CardTitle className="text-base mt-0.5">{dept.name}</CardTitle>
                    </div>
                    <Badge variant={isPaused ? "p1" : isBreak ? "p3" : "success"}>
                      {dept.status}
                    </Badge>
                  </CardHeader>

                  <div className="space-y-3.5 text-sm my-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Queue Wait List:</span>
                      <span className="font-bold text-slate-700">{dept.waiting} waiting</span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Serving / Max Capacity:</span>
                      <span className="font-semibold text-slate-700">
                        {dept.currentCapacity} / {dept.maxCapacity} rooms
                      </span>
                    </div>

                    {/* Capacity meter */}
                    <div className="space-y-1">
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${
                            isPaused || isBreak ? "bg-slate-300" : capacityPercentage >= 75 ? "bg-rose-500" : "bg-teal-600"
                          }`}
                          style={{ width: `${capacityPercentage}%` }}
                        />
                      </div>
                      <span className="block text-[9px] text-right text-slate-400 font-semibold uppercase">
                        {Math.round(capacityPercentage)}% Room Occupancy
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 text-xs font-semibold text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>Est: {dept.wait}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-grow text-xs justify-center"
                    onClick={() => alert(`Assign staff to ${dept.name} dialog (Phase 8)`)}
                  >
                    <Users className="h-3.5 w-3.5 mr-1" />
                    <span>Assign Staff</span>
                  </Button>
                  <button 
                    onClick={() => handleToggleStatus(dept.code, dept.status)}
                    className="p-2 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 active-shrink"
                    title={isPaused ? "Activate Department Queue" : "Pause Department Queue"}
                  >
                    {isPaused ? (
                      <PlayCircle className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <PauseCircle className="h-5 w-5 text-rose-600" />
                    )}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Audit Trails Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
          <History className="h-5 w-5 text-slate-400" />
          <span>Database Audit Logs (Compliance)</span>
        </h2>

        <Card>
          <div className="space-y-3.5 divide-y divide-slate-100">
            {db.auditLogs.map((log, i) => (
              <div 
                key={i} 
                className={`flex items-start gap-4 p-3 hover:bg-slate-50/50 rounded transition-colors text-xs ${i > 0 ? "pt-3.5" : ""}`}
              >
                <span className="font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                  {log.time}
                </span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700">{log.actor}</span>
                    <Badge variant="secondary" className="px-1.5 py-0 text-[9px]">
                      {log.action}
                    </Badge>
                  </div>
                  <p className="text-slate-600 font-medium">
                    {log.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Admin Add Department Modal */}
      <Dialog
        isOpen={isAddDeptOpen}
        onClose={() => setIsAddDeptOpen(false)}
        title="Add Hospital OPD Clinic Department"
        description="Creates a new clinic queue with custom rooms and maximum capacity configurations."
        confirmText="Create Department"
        onConfirm={handleCreateDepartment}
      >
        <div className="space-y-4 pt-2">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Department Name:
            </label>
            <input 
              type="text"
              value={newDeptName}
              onChange={(e) => setNewDeptName(e.target.value)}
              placeholder="e.g. Ophthalmology"
              className="text-sm border border-slate-300 rounded-md w-full px-3 py-2 bg-white text-slate-700 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Department Code (3-4 Letters):
            </label>
            <input 
              type="text"
              maxLength={5}
              value={newDeptCode}
              onChange={(e) => setNewDeptCode(e.target.value)}
              placeholder="e.g. OPHTH"
              className="text-sm border border-slate-300 rounded-md w-full px-3 py-2 bg-white text-slate-700 font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 uppercase"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Max Room Capacity:
            </label>
            <select
              value={newDeptCap}
              onChange={(e) => setNewDeptCap(e.target.value)}
              className="text-sm border border-slate-300 rounded-md w-full px-3 py-2 bg-white text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="1">1 Room</option>
              <option value="2">2 Rooms</option>
              <option value="3">3 Rooms</option>
              <option value="4">4 Rooms</option>
              <option value="5">5 Rooms</option>
            </select>
          </div>
        </div>
      </Dialog>

    </div>
  );
};
