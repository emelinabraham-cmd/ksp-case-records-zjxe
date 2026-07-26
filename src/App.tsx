import React, { useState, useRef, useEffect } from 'react';
import { 
  Shield, Search, Bell, User, Folder, Lock, Plus, Fingerprint, 
  FileText, Sliders, LogOut, MapPin, Calendar, AlertTriangle, 
  TrendingUp, Send, Upload, Edit3, Check, X, Clock, ArrowRight, 
  Phone, Activity, FileCode, Users, CheckCircle, MessageSquare, 
  Key, ShieldCheck, Database, Landmark, AlertCircle, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { INITIAL_CASES, INITIAL_CHAT, SYSTEM_METRICS_HISTORY, PHOTO_PRESETS } from './data';
import { CaseRecord, ChatMessage, CaseStatus, Priority, Person, EvidenceItem, TimelineEvent } from './types';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'cases' | 'evidence' | 'chats' | 'analytics'>('dashboard');
  
  // Cases and Chat State
  const [cases, setCases] = useState<CaseRecord[]>(INITIAL_CASES);
  const [chats, setChats] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [selectedCaseId, setSelectedCaseId] = useState<string>("FIR/2026/4102"); // default active case
  
  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [caseFilter, setCaseFilter] = useState<CaseStatus | 'ALL'>('ALL');
  
  // Live SVG chart state
  const [selectedChartMetric, setSelectedChartMetric] = useState<'dispatch' | 'cpu' | 'network'>('dispatch');
  const [chartHoverIndex, setChartHoverIndex] = useState<number | null>(null);

  // Secure Message State
  const [newMessageText, setNewMessageText] = useState("");
  const [taggedCaseId, setTaggedCaseId] = useState<string>("");

  // Edit Dossier State (for editing a victim or person's photo and name)
  const [isEditingDossier, setIsEditingDossier] = useState(false);
  const [dossierForm, setDossierForm] = useState<Person>({
    id: "",
    name: "",
    role: "VICTIM",
    phone: "",
    age: 0,
    photoUrl: "",
    statement: ""
  });
  const [dossierPersonType, setDossierPersonType] = useState<'victim' | 'suspect'>('victim');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  // New Case Modal State
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [newCaseForm, setNewCaseForm] = useState({
    title: "",
    category: "General Theft",
    sectionCodes: "Section 379 IPC (Theft)",
    location: "Koramangala 4th Block PS, Bengaluru",
    priority: "MEDIUM" as Priority,
    description: "",
    victimName: "",
    victimPhone: "",
    victimAge: "",
    victimPhoto: PHOTO_PRESETS[1].url,
    victimStatement: "",
    suspectName: "",
    suspectPhoto: PHOTO_PRESETS[4].url,
  });

  // New Evidence Form State (within selected case view)
  const [newEvidenceName, setNewEvidenceName] = useState("");
  const [newEvidenceCategory, setNewEvidenceCategory] = useState("Digital");
  const [newEvidenceLocation, setNewEvidenceLocation] = useState("");

  // New Timeline Log State
  const [newTimelineLog, setNewTimelineLog] = useState("");

  // System Notification Banner
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info' | 'alert'} | null>({
    message: "Secure connection established with KSP Grid Node B-12",
    type: "success"
  });

  // Time ticker
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Set timeout to clear notifications automatically
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Selected Case Reference
  const activeCase = cases.find(c => c.id === selectedCaseId) || cases[0];

  // Quick Notification Trigger Helper
  const triggerNotification = (message: string, type: 'success' | 'info' | 'alert' = 'success') => {
    setNotification({ message, type });
  };

  // Handle Dossier Image Upload
  const handlePhotoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      triggerNotification("Invalid file type. Please upload an image.", "alert");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setDossierForm(prev => ({
          ...prev,
          photoUrl: e.target?.result as string
        }));
        triggerNotification("Dossier photo loaded from file", "success");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePhotoUpload(e.dataTransfer.files[0]);
    }
  };

  // Open Dossier Editor for either Victim or Suspect
  const openDossierEditor = (type: 'victim' | 'suspect') => {
    setDossierPersonType(type);
    const person = type === 'victim' ? activeCase.victim : activeCase.suspect;
    if (person) {
      setDossierForm({ ...person });
    } else {
      setDossierForm({
        id: `sus-${activeCase.id}`,
        name: "Unknown / Unidentified",
        role: "SUSPECT",
        phone: "N/A",
        age: 0,
        photoUrl: PHOTO_PRESETS[4].url,
        statement: "No statements recorded."
      });
    }
    setIsEditingDossier(true);
  };

  // Save Dossier changes back to State
  const saveDossier = () => {
    setCases(prev => prev.map(c => {
      if (c.id === activeCase.id) {
        if (dossierPersonType === 'victim') {
          return { ...c, victim: { ...dossierForm } };
        } else {
          return { ...c, suspect: { ...dossierForm } };
        }
      }
      return c;
    }));
    setIsEditingDossier(false);
    triggerNotification(`Successfully updated ${dossierPersonType === 'victim' ? 'victim' : 'suspect'} profile dossier`, "success");
  };

  // Add Dynamic Evidence
  const addEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvidenceName.trim()) return;

    // Simulate cryptographic hash of evidence for high integrity feel
    const randomHash = "SHA256:" + Array.from({length:32}, () => 
      Math.floor(Math.random()*16).toString(16)
    ).join("");

    const newEvidence: EvidenceItem = {
      id: `ev-${activeCase.id.split('/').pop()}-${activeCase.evidence.length + 1}`,
      name: newEvidenceName,
      category: newEvidenceCategory,
      collectedBy: "Officer J. Carter",
      collectedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: "SECURED",
      location: newEvidenceLocation || "KSP Center Safe Room B-2",
      hash: randomHash
    };

    setCases(prev => prev.map(c => {
      if (c.id === activeCase.id) {
        return {
          ...c,
          evidence: [newEvidence, ...c.evidence],
          // Add a timeline entry automatically for complete traceability
          timeline: [
            {
              id: `t-auto-${Date.now()}`,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
              officerName: "Officer J. Carter",
              badgeNumber: "KSP-8839",
              action: "Evidence Cataloged",
              details: `Added new physical item: ${newEvidence.name} (${newEvidence.category}). Reference hash generated.`
            },
            ...c.timeline
          ]
        };
      }
      return c;
    }));

    setNewEvidenceName("");
    setNewEvidenceLocation("");
    triggerNotification(`New item cataloged in secure database: ${newEvidence.name}`, "success");
  };

  // Add Timeline Event Log
  const addTimelineEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTimelineLog.trim()) return;

    const newEvent: TimelineEvent = {
      id: `t-manual-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      officerName: "Officer J. Carter",
      badgeNumber: "KSP-8839",
      action: "Status Update Logged",
      details: newTimelineLog
    };

    setCases(prev => prev.map(c => {
      if (c.id === activeCase.id) {
        return {
          ...c,
          timeline: [newEvent, ...c.timeline]
        };
      }
      return c;
    }));

    setNewTimelineLog("");
    triggerNotification("Case timeline log successfully saved", "success");
  };

  // Update overall Case status
  const updateCaseStatus = (status: CaseStatus) => {
    setCases(prev => prev.map(c => {
      if (c.id === activeCase.id) {
        return {
          ...c,
          status,
          timeline: [
            {
              id: `t-status-${Date.now()}`,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
              officerName: "Officer J. Carter",
              badgeNumber: "KSP-8839",
              action: "Case Status Altered",
              details: `Case file progress reassigned state to: [${status}]`
            },
            ...c.timeline
          ]
        };
      }
      return c;
    }));
    triggerNotification(`Case ${activeCase.id} status modified to ${status}`, "info");
  };

  // Send Secure Chat message
  const sendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageText.trim()) return;

    const msg: ChatMessage = {
      id: `m-manual-${Date.now()}`,
      sender: "Officer J. Carter",
      badgeNumber: "KSP-8839",
      role: "Sub-Inspector",
      message: newMessageText,
      timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      caseId: taggedCaseId || undefined
    };

    setChats(prev => [...prev, msg]);
    setNewMessageText("");
    setTaggedCaseId("");
    triggerNotification("Encrypted message sent over secure channel", "success");
  };

  // Create New Case
  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = `FIR/2026/${Math.floor(1000 + Math.random() * 9000)}`;
    const newRecord: CaseRecord = {
      id: cleanId,
      title: newCaseForm.title,
      category: newCaseForm.category,
      sectionCodes: newCaseForm.sectionCodes,
      location: newCaseForm.location,
      dateReported: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: "OPEN",
      priority: newCaseForm.priority,
      description: newCaseForm.description || "No supplemental details recorded on initial intake.",
      victim: {
        id: `vic-${Date.now()}`,
        name: newCaseForm.victimName || "Anonymous / Unspecified",
        role: "VICTIM",
        phone: newCaseForm.victimPhone || "N/A",
        age: Number(newCaseForm.victimAge) || 30,
        photoUrl: newCaseForm.victimPhoto,
        statement: newCaseForm.victimStatement || "Initial reporting statement not compiled."
      },
      suspect: {
        id: `sus-${Date.now()}`,
        name: newCaseForm.suspectName || "Unidentified Suspect",
        role: "SUSPECT",
        phone: "N/A",
        age: 0,
        photoUrl: newCaseForm.suspectPhoto,
        statement: "Physical descriptors or surveillance screenshots compiled."
      },
      evidence: [],
      timeline: [
        {
          id: `t-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          officerName: "Officer J. Carter",
          badgeNumber: "KSP-8839",
          action: "Case File Created",
          details: `First Information Report created. Station dispatch informed.`
        }
      ]
    };

    setCases(prev => [newRecord, ...prev]);
    setSelectedCaseId(cleanId);
    setIsNewCaseModalOpen(false);
    triggerNotification(`Registered Case ${cleanId} successfully`, "success");
    
    // reset form
    setNewCaseForm({
      title: "",
      category: "General Theft",
      sectionCodes: "Section 379 IPC (Theft)",
      location: "Koramangala 4th Block PS, Bengaluru",
      priority: "MEDIUM",
      description: "",
      victimName: "",
      victimPhone: "",
      victimAge: "",
      victimPhoto: PHOTO_PRESETS[1].url,
      victimStatement: "",
      suspectName: "",
      suspectPhoto: PHOTO_PRESETS[4].url,
    });
  };

  // Filter Cases based on Search Query and Status Badge
  const filteredCases = cases.filter(c => {
    const matchesSearch = 
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.victim.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.suspect && c.suspect.name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = caseFilter === 'ALL' || c.status === caseFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Dynamic SVG Chart Coordinates Generator
  const generateChartPath = () => {
    const width = 680;
    const height = 120;
    const paddingX = 40;
    const paddingY = 20;

    const dataPoints = SYSTEM_METRICS_HISTORY;
    const size = dataPoints.length;
    
    // Choose which metric to graph
    let values = dataPoints.map(d => d.activeThreads); // default
    let maxVal = 100;
    if (selectedChartMetric === 'cpu') {
      values = dataPoints.map(d => d.cpuLoad);
      maxVal = 100;
    } else if (selectedChartMetric === 'network') {
      values = dataPoints.map(d => d.networkRequests);
      maxVal = 500;
    }

    const points = dataPoints.map((d, index) => {
      const x = paddingX + (index * (width - 2 * paddingX) / (size - 1));
      // Invert Y as 0 is top
      const val = values[index];
      const y = height - paddingY - ((val / maxVal) * (height - 2 * paddingY));
      return { x, y, value: val, time: d.time };
    });

    // Create curved line path using simple bezier or polyline string
    let pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      // Curve to
      const cpX1 = points[i-1].x + (points[i].x - points[i-1].x) / 2;
      const cpY1 = points[i-1].y;
      const cpX2 = points[i-1].x + (points[i].x - points[i-1].x) / 2;
      const cpY2 = points[i].y;
      pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i].x} ${points[i].y}`;
    }

    // Create the area fill path
    const fillD = `${pathD} L ${points[points.length-1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

    return { pathD, fillD, points };
  };

  const chartData = generateChartPath();

  return (
    <div className="min-h-screen bg-[#050608] text-slate-200 font-sans relative overflow-x-hidden cyber-noise text-xs md:text-[13px] flex flex-col p-3 md:p-4 lg:p-5">
      
      {/* Background Subtle Monochromatic Lighting */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-white/[0.02] blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-white/[0.02] blur-[100px]"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>
      </div>

      {/* Dynamic Floating Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-lg w-full px-4"
          >
            <div className={`p-3 rounded-xl border flex items-center gap-3 backdrop-blur-xl shadow-2xl ${
              notification.type === 'success' ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200' :
              notification.type === 'alert' ? 'bg-red-950/40 border-red-500/30 text-red-200' :
              'bg-zinc-900/90 border-white/20 text-white shadow-white/5'
            }`}>
              <div className="p-2 rounded-lg bg-black/40 shrink-0">
                {notification.type === 'success' ? <ShieldCheck className="h-4 w-4 text-emerald-400" /> :
                 notification.type === 'alert' ? <AlertTriangle className="h-4 w-4 text-red-400" /> :
                 <Info className="h-4 w-4 text-white" />}
              </div>
              <div className="flex-1 text-xs font-semibold tracking-wide font-mono">
                {notification.message}
              </div>
              <button 
                onClick={() => setNotification(null)}
                className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white cursor-pointer transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-1 gap-3.5 lg:gap-4 relative z-10 w-full max-w-[1750px] mx-auto min-h-0">
        
        {/* ================= LEFT SIDEBAR ================= */}
        <aside className="w-60 glass-nav-container flex flex-col justify-between shrink-0 hidden md:flex p-3.5 relative overflow-hidden h-[calc(100vh-2.5rem)] sticky top-4">
          
          <div>
            {/* Logo / Badge Area */}
            <div className="pb-3 mb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="relative p-1.5 bg-white/10 rounded-xl border border-white/20">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xs font-bold tracking-wider font-display text-white uppercase text-glow-white">
                    KSP Sentinel Grid
                  </h1>
                  <span className="text-[9px] text-zinc-400 font-mono tracking-widest block uppercase font-bold mt-0.5">
                    Karnataka Police Records
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-1">
              {[
                { id: 'dashboard', label: 'Command Center', icon: Sliders },
                { id: 'cases', label: 'FIR & Cases', icon: Folder, count: cases.length },
                { id: 'evidence', label: 'Evidence Vault', icon: Database, count: cases.reduce((acc, c) => acc + c.evidence.length, 0) },
                { id: 'chats', label: 'Officer Channel', icon: MessageSquare, count: 4 },
                { id: 'analytics', label: 'Intel Analytics', icon: TrendingUp }
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as any);
                      if (item.id === 'cases' && cases.length > 0 && !selectedCaseId) {
                        setSelectedCaseId(cases[0].id);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all text-xs font-medium cursor-pointer ${
                      isActive 
                        ? 'bg-white text-black font-bold shadow-md' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${isActive ? 'text-black' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.count && (
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        isActive ? 'bg-black/10 text-black font-bold' : 'bg-white/5 text-slate-500'
                      }`}>
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer Widget - Status Panel */}
          <div className="space-y-2.5">
            <div className="p-3 bg-white/[0.03] rounded-xl border border-white/10">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                  SYSTEM: SECURE
                </span>
              </div>
              <p className="text-[9px] text-slate-400 font-mono mb-2 leading-tight">
                Biometric Terminal Link Active<br />
                Node ID: KSP-BLR-02391
              </p>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-white w-[100%]"></div>
              </div>
            </div>
            
            <div className="flex items-center justify-between text-[9px] text-slate-500 px-1 font-mono">
              <span>PROD SERVER</span>
              <span>v2.81.4</span>
            </div>
          </div>
        </aside>

        {/* ================= MAIN CONTENT CONTAINER ================= */}
        <main className="flex-1 flex flex-col min-w-0 bg-transparent relative z-10">
          
          {/* ================= TOP HEADER ================= */}
          <header className="h-14 bg-zinc-900/80 backdrop-blur-xl border border-white/10 rounded-xl px-4 md:px-5 flex items-center justify-between gap-3 shrink-0 shadow-sm mb-3.5">
            
            {/* Left Header - Search */}
            <div className="flex-1 max-w-md relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search Active FIR, suspect profiles, evidence barcodes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg pl-9 pr-10 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-white/40 font-mono"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-slate-400 border border-white/10 bg-white/[0.05] px-1.5 py-0.5 rounded font-mono">
                ⌘ K
              </span>
            </div>

            {/* Right Header - User Profile & Notifications */}
            <div className="flex items-center gap-3">
              
              {/* Dynamic Live Clock */}
              <div className="text-right hidden sm:block font-mono leading-none">
                <div className="text-xs font-bold text-white">
                  {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
                </div>
                <div className="text-[9px] text-zinc-400 font-bold tracking-widest mt-0.5 uppercase">
                  {currentTime.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>

              {/* Secure Connection Badge */}
              <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg">
                <span className="h-1.5 w-1.5 bg-white rounded-full animate-tactical-pulse"></span>
                <span className="text-[9px] font-mono text-zinc-300 font-bold uppercase tracking-wider">
                  AES-256 Link
                </span>
              </div>

              {/* Chat Indicator Shortcut */}
              <button 
                onClick={() => setActiveTab('chats')}
                className="p-2 bg-white/[0.04] hover:bg-white/10 border border-white/10 rounded-lg text-slate-300 hover:text-white transition-all relative cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5 text-white" />
                <span className="absolute top-1 right-1 h-1.5 w-1.5 bg-white rounded-full"></span>
              </button>

              <div className="h-5 w-px bg-white/10"></div>

              {/* Officer profile card */}
              <div className="flex items-center gap-2.5">
                <div className="text-right hidden sm:block leading-none">
                  <div className="text-xs font-bold text-slate-100">Officer J. Carter</div>
                  <div className="text-[9px] text-zinc-400 font-mono tracking-wider font-bold mt-0.5">LEVEL 4 ACCESS</div>
                </div>
                <div className="relative">
                  <div className="h-8 w-8 rounded-lg bg-zinc-800 border border-white/20 flex items-center justify-center">
                    <User className="h-4 w-4 text-slate-200" />
                  </div>
                  <span className="absolute bottom-0 right-0 h-2 w-2 bg-emerald-500 border border-[#050608] rounded-full"></span>
                </div>
              </div>

            </div>
          </header>

          {/* ================= CORE PAGE LAYOUT ================= */}
          <div className="flex-1 overflow-y-auto space-y-3.5">

            {/* Mobile Navigation Bar */}
            <div className="flex md:hidden items-center justify-between p-1.5 bg-zinc-900 border border-white/10 rounded-xl gap-1 shadow-md">
              {[
                { id: 'dashboard', label: 'Cmd', icon: Sliders },
                { id: 'cases', label: 'Cases', icon: Folder },
                { id: 'evidence', label: 'Vault', icon: Database },
                { id: 'chats', label: 'Chat', icon: MessageSquare },
                { id: 'analytics', label: 'Intel', icon: TrendingUp }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex-1 flex flex-col items-center py-2 rounded-lg text-[10px] transition-all ${
                    activeTab === item.id 
                      ? 'bg-white text-black font-bold' 
                      : 'text-slate-400'
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5 mb-0.5" />
                  {item.label}
                </button>
              ))}
            </div>

            {/* ================= TAB 1: COMMAND CENTER (DASHBOARD) ================= */}
            {activeTab === 'dashboard' && (
              <motion.div 
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3.5"
              >
                {/* Hero Greeting Panel */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 lg:p-5 glass-card rounded-xl relative overflow-hidden shadow-md">
                  <div>
                    <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-widest block mb-1">
                      KSP State Intelligence Node
                    </span>
                    <h2 className="text-lg lg:text-xl font-bold font-display text-white tracking-tight">
                      Welcome back, Officer J. Carter
                    </h2>
                    <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
                      All systems operational. Crime scene case records, biometric evidence, and incident tracking active.
                    </p>
                  </div>

                  {/* Header Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0 z-10">
                    <button 
                      onClick={() => setIsNewCaseModalOpen(true)}
                      className="px-4 py-2.5 glass-button-primary rounded-lg text-xs flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Register FIR Record</span>
                    </button>
                    <button 
                      onClick={() => triggerNotification("Biometric Fingerprint Scanner initialized on USB port 3", "info")}
                      className="px-4 py-2.5 glass-button text-slate-200 rounded-lg text-xs flex items-center gap-2 cursor-pointer"
                    >
                      <Fingerprint className="h-3.5 w-3.5 text-white" />
                      <span>Scan Fingerprint</span>
                    </button>
                  </div>
                </div>

                {/* Quick Access Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: "Individual Records", desc: "4,910 Profiles", icon: User },
                    { label: "Active FIR Cases", desc: `${cases.length} Investigations`, icon: Folder, highlight: true },
                    { label: "Warrants Search", desc: "18 Active Orders", icon: Shield },
                    { label: "Reports Center", desc: "Generate PDF/Excel", icon: FileText }
                  ].map((card, idx) => {
                    const Icon = card.icon;
                    return (
                      <div 
                        key={idx}
                        className="p-4 rounded-xl glass-card glass-card-hover group relative overflow-hidden"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className={`p-2 rounded-lg ${card.highlight ? 'bg-white text-black' : 'bg-white/5 text-slate-300'}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <span className="text-[9px] text-slate-500 font-mono">0{idx+1}</span>
                        </div>
                        <h4 className="text-xs font-bold text-white group-hover:text-glow-white transition-colors">{card.label}</h4>
                        <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{card.desc}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Main Dashboard Split - Active Cases & Telemetry */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                  
                  {/* Active Cases Feed (Left 7 Columns) */}
                  <div className="lg:col-span-7 glass-card p-4 rounded-xl flex flex-col justify-between shadow-md">
                    <div>
                      <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-white/10">
                        <div>
                          <h3 className="text-xs font-bold tracking-wide text-white uppercase">
                            Active Live Cases
                          </h3>
                          <p className="text-[9px] text-slate-400 font-mono mt-0.5">Real-time surveillance & forensic tracking</p>
                        </div>
                        <button 
                          onClick={() => setActiveTab('cases')}
                          className="text-[10px] font-mono text-white hover:underline font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                        >
                          <span>View All</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Cases mini list */}
                      <div className="space-y-2">
                        {cases.map((item) => (
                          <div 
                            key={item.id}
                            onClick={() => {
                              setSelectedCaseId(item.id);
                              setActiveTab('cases');
                            }}
                            className="p-3 bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 rounded-lg flex items-center justify-between gap-3 transition-all cursor-pointer group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="flex h-2 w-2 shrink-0 relative">
                                <span className={`relative inline-flex rounded-full h-2 w-2 ${
                                  item.status === 'OPEN' ? 'bg-white' :
                                  item.status === 'IN_PROGRESS' ? 'bg-amber-400' : 'bg-slate-500'
                                }`}></span>
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-mono font-bold text-slate-300">{item.id}</span>
                                  <span className="text-[8px] font-mono text-slate-300 uppercase px-1 py-0.2 bg-white/5 border border-white/10 rounded">
                                    {item.priority}
                                  </span>
                                </div>
                                <h4 className="text-xs font-bold text-slate-200 truncate group-hover:text-white transition-colors mt-0.5">
                                  {item.title}
                                </h4>
                                <p className="text-[9px] text-slate-400 truncate">{item.location}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0 font-mono">
                              <div className="text-right leading-none">
                                <span className={`text-[9px] font-bold block ${
                                  item.status === 'OPEN' ? 'text-white font-bold' :
                                  item.status === 'IN_PROGRESS' ? 'text-amber-300' :
                                  'text-slate-400'
                                }`}>
                                  {item.status.replace('_', ' ')}
                                </span>
                                <span className="text-[8px] text-slate-500 mt-0.5 block">Status</span>
                              </div>
                              <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 group-hover:text-white transition-all">
                                <ArrowRight className="h-3.5 w-3.5" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full"></span>
                        <span>Linked to Bangalore City Central Grid</span>
                      </div>
                      <span>Syncing: 100% Ok</span>
                    </div>
                  </div>

                  {/* High Tech System Activity Live Chart (Right 5 Columns) */}
                  <div className="lg:col-span-5 glass-card p-4 rounded-xl flex flex-col justify-between shadow-md">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="text-xs font-bold tracking-wide text-white uppercase">
                            Telemetry Feed
                          </h3>
                          <p className="text-[9px] text-slate-400 font-mono mt-0.5">Grid communication & load metrics</p>
                        </div>
                        
                        {/* Selector Controls */}
                        <div className="flex bg-white/5 border border-white/10 rounded-lg p-0.5">
                          {[
                            { id: 'dispatch', label: 'Wireless' },
                            { id: 'cpu', label: 'Grid' },
                            { id: 'network', label: 'API' }
                          ].map(t => (
                            <button
                                key={t.id}
                                onClick={() => setSelectedChartMetric(t.id as any)}
                                className={`text-[8px] font-bold font-mono px-2 py-1 rounded transition-all cursor-pointer ${
                                  selectedChartMetric === t.id 
                                    ? 'bg-white text-black font-bold' 
                                    : 'text-slate-400 hover:text-slate-200'
                                }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Customized monochrome SVG Line Chart */}
                      <div className="relative mt-2 bg-black/40 rounded-xl border border-white/10 p-3 overflow-hidden">
                        
                        <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 bg-white/10 border border-white/20 rounded">
                          <span className="h-1.5 w-1.5 bg-white rounded-full animate-ping"></span>
                          <span className="text-[8px] font-mono text-white uppercase font-bold">
                            Live Feed
                          </span>
                        </div>

                        {/* Chart SVG */}
                        <svg viewBox="0 0 680 120" className="w-full h-28 overflow-visible">
                          <defs>
                            <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
                              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>

                          <line x1="40" y1="20" x2="640" y2="20" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="0.5" strokeDasharray="2,2" />
                          <line x1="40" y1="60" x2="640" y2="60" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="0.5" strokeDasharray="2,2" />
                          <line x1="40" y1="100" x2="640" y2="100" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="0.5" strokeDasharray="2,2" />

                          {chartData.points.map((p, i) => (
                            <line 
                              key={i} 
                              x1={p.x} 
                              y1="20" 
                              x2={p.x} 
                              y2="100" 
                              stroke="rgba(255, 255, 255, 0.05)" 
                              strokeWidth="0.5" 
                              strokeDasharray="1,3" 
                            />
                          ))}

                          <path d={chartData.fillD} fill="url(#chartGlow)" />

                          <path 
                            d={chartData.pathD} 
                            fill="none" 
                            stroke="#ffffff" 
                            strokeWidth="2" 
                            strokeLinecap="round"
                            className="transition-all duration-300"
                          />

                          {chartHoverIndex !== null && (
                            <line 
                              x1={chartData.points[chartHoverIndex].x} 
                              y1="10" 
                              x2={chartData.points[chartHoverIndex].x} 
                              y2="110" 
                              stroke="#ffffff" 
                              strokeWidth="1" 
                              strokeDasharray="2,2" 
                            />
                          )}

                          {chartData.points.map((p, i) => (
                            <circle
                              key={i}
                              cx={p.x}
                              cy={p.y}
                              r={chartHoverIndex === i ? 4 : 2.5}
                              fill={chartHoverIndex === i ? "#fff" : "#a1a1aa"}
                              stroke="#050608"
                              strokeWidth={1.5}
                              onMouseEnter={() => setChartHoverIndex(i)}
                              onMouseLeave={() => setChartHoverIndex(null)}
                              className="cursor-pointer transition-all"
                            />
                          ))}
                        </svg>

                        <div className="flex justify-between px-4 text-[8px] font-mono text-slate-500 mt-0.5">
                          {SYSTEM_METRICS_HISTORY.map((d, i) => (
                            <span key={i}>{d.time}</span>
                          ))}
                        </div>
                      </div>

                      {/* Tooltip detail block */}
                      <div className="mt-2 p-2 bg-white/[0.03] rounded-lg border border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Activity className="h-3.5 w-3.5 text-white animate-pulse" />
                          <span className="text-[9px] text-slate-400 font-mono uppercase">
                            {selectedChartMetric === 'dispatch' ? 'Avg Thread Concurrency' :
                             selectedChartMetric === 'cpu' ? 'State CPU Cluster Load' :
                             'Secure API Router Traffic'}
                          </span>
                        </div>
                        <span className="text-xs font-mono font-bold text-white">
                          {chartHoverIndex !== null 
                            ? `${chartData.points[chartHoverIndex].value} ${selectedChartMetric === 'cpu' ? '%' : selectedChartMetric === 'dispatch' ? 'threads' : 'req/s'}`
                            : `${selectedChartMetric === 'cpu' ? '52 %' : selectedChartMetric === 'dispatch' ? '68 thr' : '280 r/s'} (Average)`
                          }
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1 mt-3 pt-2.5 border-t border-white/10 text-center font-mono">
                      <div>
                        <span className="text-[8px] text-slate-500 block uppercase">Encryption</span>
                        <span className="text-[10px] font-bold text-white">WPA-3 AES</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-slate-500 block uppercase">Signal</span>
                        <span className="text-[10px] font-bold text-white">98 dBm</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-slate-500 block uppercase">Response</span>
                        <span className="text-[10px] font-bold text-zinc-300">14ms</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Shortcuts Bento Section */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold tracking-wide text-white uppercase">
                    KSP Quick Utility Portal
                  </h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      { title: "License Lookup", icon: Key, action: "Vehicle Register Check" },
                      { title: "Vehicle Search", icon: Sliders, action: "Stolen Chassis database" },
                      { title: "Court Records", icon: Landmark, action: "Karnataka High Court e-Vault" },
                      { title: "Missing Persons", icon: Users, action: "Upload photo to scan matching logs" }
                    ].map((s, idx) => {
                      const Icon = s.icon;
                      return (
                        <button
                          key={idx}
                          onClick={() => triggerNotification(`Accessing secure integration for: ${s.title}`, "info")}
                          className="p-3.5 bg-white/[0.03] hover:bg-white/10 border border-white/10 rounded-xl transition-all text-left flex items-start gap-3 cursor-pointer group glass-shimmer"
                        >
                          <div className="p-2 rounded-lg bg-white/5 border border-white/10 group-hover:bg-white text-slate-300 group-hover:text-black transition-all shrink-0">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white mt-0.5">{s.title}</h4>
                            <p className="text-[9px] text-slate-400 font-mono mt-1 leading-tight">{s.action}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </motion.div>
            )}

            {/* ================= TAB 2: CASES & FIR MANAGEMENT ================= */}
            {activeTab === 'cases' && (
              <motion.div 
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-3.5"
              >
                {/* Cases Navigation & Filter Column (Left 4 columns) */}
                <div className="lg:col-span-4 glass-card p-4 rounded-xl flex flex-col h-[calc(100vh-140px)] min-h-[480px] shadow-md">
                  
                  {/* Search and filter controls */}
                  <div className="space-y-2.5 mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-display uppercase text-white tracking-wider">
                        FIR Registry ({filteredCases.length})
                      </span>
                      <button 
                        onClick={() => setIsNewCaseModalOpen(true)}
                        className="px-2.5 py-1 glass-button-primary text-black font-bold text-[10px] rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-sm"
                      >
                        <Plus className="h-3 w-3" />
                        <span>New FIR</span>
                      </button>
                    </div>

                    <div className="relative">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Filter search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/[0.04] border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-xs focus:outline-none focus:border-white/40 text-white placeholder-slate-400 font-mono"
                      />
                    </div>

                    {/* Status filter pills */}
                    <div className="flex flex-wrap gap-1 bg-white/5 p-0.5 rounded-lg border border-white/10">
                      {(['ALL', 'OPEN', 'IN_PROGRESS', 'CLOSED'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setCaseFilter(f)}
                          className={`flex-1 text-[9px] py-1 font-mono uppercase font-bold rounded cursor-pointer transition-all ${
                            caseFilter === f 
                              ? 'bg-white text-black font-bold' 
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Filtered Cases list */}
                  <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 scrollbar-thin">
                    {filteredCases.length === 0 ? (
                      <div className="text-center py-6 bg-white/[0.02] rounded-lg border border-white/10 border-dashed">
                        <AlertCircle className="h-6 w-6 text-slate-500 mx-auto mb-1.5" />
                        <span className="text-[10px] font-mono text-slate-400 block">No files matched filters</span>
                      </div>
                    ) : (
                      filteredCases.map(item => {
                        const isSelected = selectedCaseId === item.id;
                        return (
                          <div
                            key={item.id}
                            onClick={() => setSelectedCaseId(item.id)}
                            className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
                              isSelected 
                                ? 'bg-white/10 border-white/40 shadow-sm' 
                                : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-mono font-bold text-slate-300">{item.id}</span>
                              <span className={`text-[8px] font-mono font-bold px-1.5 py-0.2 rounded uppercase ${
                                item.status === 'OPEN' ? 'bg-white/10 text-white border border-white/20' :
                                item.status === 'IN_PROGRESS' ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' :
                                'bg-slate-500/20 text-slate-300'
                              }`}>
                                {item.status.replace('_', ' ')}
                              </span>
                            </div>
                            <h4 className="text-xs font-bold text-white truncate mt-1">{item.title}</h4>
                            <p className="text-[9px] text-slate-400 font-mono mt-0.5 truncate">{item.location}</p>
                            
                            <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10 text-[9px] text-slate-400 font-mono">
                              <span>Reported: {item.dateReported.split(' ')[0]}</span>
                              <span className="text-slate-300">P: {item.priority}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Selected Case Detailed Viewer (Right 8 columns) */}
                <div className="lg:col-span-8 glass-card rounded-xl p-4 lg:p-5 flex flex-col h-[calc(100vh-140px)] min-h-[480px] overflow-y-auto shadow-md">
                  
                  {/* Case Top Info */}
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-3 pb-3.5 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 bg-white/10 border border-white/20 text-white font-mono font-bold text-[9px] rounded">
                          KARNATAKA SECURE
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-300">
                          {activeCase.id}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">• Reported {activeCase.dateReported}</span>
                      </div>
                      <h2 className="text-base font-bold font-display text-white">{activeCase.title}</h2>
                      <div className="flex items-center gap-1.5 text-xs text-slate-300">
                        <MapPin className="h-3.5 w-3.5 text-white" />
                        <span>{activeCase.location}</span>
                      </div>
                    </div>

                    {/* Status Switcher in Detail */}
                    <div className="flex flex-col gap-1 sm:items-end">
                      <span className="text-[9px] text-slate-400 font-mono uppercase font-bold">Assign Case State</span>
                      <div className="flex bg-white/5 border border-white/10 p-0.5 rounded-lg">
                        {(['OPEN', 'IN_PROGRESS', 'CLOSED'] as CaseStatus[]).map(status => (
                          <button
                            key={status}
                            onClick={() => updateCaseStatus(status)}
                            className={`px-2.5 py-1 text-[9px] font-mono font-bold uppercase rounded cursor-pointer transition-all ${
                              activeCase.status === status 
                               ? 'bg-white text-black font-bold' 
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {status.replace('_', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Primary Case Content split */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 mt-3.5">
                    
                    {/* Case Left (7 columns) - Description, Evidence, Timeline */}
                    <div className="md:col-span-7 space-y-3.5">
                      
                      {/* IPC / BNS Codes */}
                      <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl shadow-sm">
                        <h4 className="text-[9px] font-mono uppercase font-bold text-white tracking-wider flex items-center gap-1.5 mb-1">
                          <FileCode className="h-3.5 w-3.5 text-white" />
                          <span>Legal Classifications References</span>
                        </h4>
                        <p className="text-[10px] md:text-xs text-slate-300 font-mono leading-relaxed">
                          {activeCase.sectionCodes}
                        </p>
                      </div>

                      {/* Brief Description */}
                      <div className="space-y-1">
                        <h3 className="text-[10px] font-bold uppercase text-slate-300 tracking-wider">FIR Narrative Incident Log</h3>
                        <p className="text-xs text-slate-300 bg-white/[0.02] p-3 rounded-xl border border-white/10 leading-relaxed">
                          {activeCase.description}
                        </p>
                      </div>

                      {/* Real-time Evidence Tracking */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between pb-1 border-b border-white/10">
                          <h3 className="text-[10px] font-bold uppercase text-slate-300 tracking-wider flex items-center gap-1.5">
                            <Database className="h-3.5 w-3.5 text-white" />
                            <span>Secured Physical Evidence ({activeCase.evidence.length})</span>
                          </h3>
                        </div>

                        {/* Interactive Add Evidence Form */}
                        <form onSubmit={addEvidence} className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-white/[0.03] p-3 rounded-xl border border-white/10">
                          <div className="sm:col-span-5">
                            <input 
                              type="text" 
                              placeholder="Evidence item name..."
                              value={newEvidenceName}
                              onChange={(e) => setNewEvidenceName(e.target.value)}
                              className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-white/40 font-mono"
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <select 
                              value={newEvidenceCategory}
                              onChange={(e) => setNewEvidenceCategory(e.target.value)}
                              className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-white/40 font-mono"
                            >
                              <option value="Digital" className="bg-[#050608] text-white">Digital Storage</option>
                              <option value="Forensic" className="bg-[#050608] text-white">Forensic DNA</option>
                              <option value="Weapon" className="bg-[#050608] text-white">Ballistics / Weapon</option>
                              <option value="Document" className="bg-[#050608] text-white">Paperwork Dossier</option>
                              <option value="Trace" className="bg-[#050608] text-white">Fingerprints/Marks</option>
                            </select>
                          </div>
                          <div className="sm:col-span-3">
                            <button 
                              type="submit"
                              className="w-full glass-button-primary py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer shadow-md"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Log Item</span>
                            </button>
                          </div>
                        </form>

                        {/* Evidence Items List */}
                        <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1 scrollbar-thin">
                          {activeCase.evidence.length === 0 ? (
                            <p className="text-[10px] text-slate-500 font-mono text-center py-2">No evidence cataloged for this case file.</p>
                          ) : (
                            activeCase.evidence.map(ev => (
                              <div key={ev.id} className="p-2.5 bg-white/[0.02] border border-white/10 rounded-xl flex items-center justify-between gap-3 text-xs">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-slate-200">{ev.name}</span>
                                    <span className="text-[8px] font-mono bg-white/5 border border-white/10 text-slate-400 px-1 py-0.2 rounded uppercase">{ev.category}</span>
                                  </div>
                                  <div className="text-[9px] text-slate-400 font-mono mt-0.5 truncate">
                                    {ev.hash}
                                  </div>
                                </div>
                                <span className="text-[8px] font-mono text-white bg-white/10 border border-white/20 px-2 py-0.5 rounded uppercase font-bold shrink-0">
                                  {ev.status}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Incident Timeline / Audit Logs */}
                      <div className="space-y-2">
                        <h3 className="text-[10px] font-bold uppercase text-slate-300 tracking-wider flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-white" />
                          <span>Chain-of-Custody Timeline Logs</span>
                        </h3>

                        {/* Interactive Log Post */}
                        <form onSubmit={addTimelineEvent} className="flex gap-3">
                          <input 
                            type="text" 
                            placeholder="Append update log detailing current investigation steps..."
                            value={newTimelineLog}
                            onChange={(e) => setNewTimelineLog(e.target.value)}
                            className="flex-1 bg-white/[0.05] border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#00e5ff]/40"
                          />
                          <button 
                            type="submit"
                            className="px-4 py-2 glass-button text-xs font-bold text-slate-200 rounded-xl cursor-pointer"
                          >
                            Add Log
                          </button>
                        </form>

                        <div className="relative pl-4 border-l border-white/10 space-y-4 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
                          {activeCase.timeline.map((log) => (
                            <div key={log.id} className="relative text-xs">
                              <span className="absolute -left-[20.5px] top-1.5 h-2 w-2 rounded-full bg-white border border-[#050505] shadow-[0_0_8px_rgba(255,255,255,0.8)]"></span>
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                                <span className="text-slate-300 font-semibold">{log.officerName} ({log.badgeNumber})</span>
                                <span>•</span>
                                <span>{log.timestamp}</span>
                              </div>
                              <h5 className="font-bold text-white text-glow-white mt-1 uppercase tracking-wide text-[10px]">{log.action}</h5>
                              <p className="text-slate-300 mt-1.5 leading-relaxed bg-white/[0.02] p-3 rounded-xl border border-white/10">{log.details}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Case Right (5 columns) - ASSOCIATED PERSONS (VICTIM / SUSPECT) */}
                    {/* THIS fulfills the core request: name & photo dynamic update UI */}
                    <div className="md:col-span-5 space-y-5">
                      <div className="pb-3 border-b border-white/10">
                        <h3 className="text-[11px] font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
                          <Users className="h-4 w-4 text-white" />
                          <span>Associated Persons Dossier</span>
                        </h3>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">Select a person below to modify details & update photos</p>
                      </div>

                      {/* Victim Dossier Card */}
                      <div className="p-5 bg-white/[0.03] border border-white/10 rounded-2xl relative overflow-hidden group hover:border-white/30 transition-all shadow-md">
                        <div className="absolute top-3 right-3 text-[9px] font-mono px-2.5 py-1 bg-white/10 text-white rounded-lg font-bold uppercase tracking-widest border border-white/20">
                          VICTIM
                        </div>
                        
                        <div className="flex gap-4">
                          {/* Dossier Image Avatar */}
                          <div className="relative shrink-0">
                            <img 
                              src={activeCase.victim.photoUrl || PHOTO_PRESETS[1].url} 
                              alt="Victim avatar"
                              referrerPolicy="no-referrer"
                              className="h-20 w-20 object-cover rounded-xl border border-white/15" 
                            />
                            <div className="absolute inset-0 bg-black/10 rounded-xl group-hover:bg-transparent transition-all"></div>
                          </div>

                          <div className="min-w-0 flex flex-col justify-center">
                            <h4 className="font-bold text-white text-sm truncate font-display group-hover:text-glow-white transition-colors">
                              {activeCase.victim.name}
                            </h4>
                            <div className="text-[11px] text-slate-400 font-mono mt-2 space-y-1">
                              <div>Age: {activeCase.victim.age || "Unspecified"} Yrs</div>
                              <div className="flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 text-slate-400" />
                                <span>{activeCase.victim.phone}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Statement summary */}
                        <div className="mt-4 text-xs text-slate-300 bg-white/[0.02] p-3.5 rounded-xl border border-white/10 italic leading-relaxed">
                          "{activeCase.victim.statement || 'No statement currently compiled in secure logs.'}"
                        </div>

                        {/* Update button */}
                        <button 
                          onClick={() => openDossierEditor('victim')}
                          className="w-full mt-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.12] border border-white/15 text-xs font-mono font-bold uppercase tracking-wider rounded-xl text-slate-200 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                        >
                          <Edit3 className="h-4 w-4 text-white" />
                          <span>Update Victim Photo & Name</span>
                        </button>
                      </div>

                      {/* Suspect Dossier Card */}
                      <div className="p-5 bg-white/[0.03] border border-white/10 rounded-2xl relative overflow-hidden group hover:border-white/30 transition-all shadow-md">
                        <div className="absolute top-3 right-3 text-[9px] font-mono px-2.5 py-1 bg-white/10 text-white rounded-lg font-bold uppercase tracking-widest border border-white/20">
                          SUSPECT
                        </div>

                        <div className="flex gap-4">
                          <div className="relative shrink-0">
                            <img 
                              src={activeCase.suspect ? activeCase.suspect.photoUrl : PHOTO_PRESETS[4].url} 
                              alt="Suspect avatar"
                              referrerPolicy="no-referrer"
                              className="h-20 w-20 object-cover rounded-xl border border-white/15" 
                            />
                            <div className="absolute inset-0 bg-black/10 rounded-xl group-hover:bg-transparent transition-all"></div>
                          </div>

                          <div className="min-w-0 flex flex-col justify-center">
                            <h4 className="font-bold text-white text-sm truncate font-display group-hover:text-glow-white transition-colors">
                              {activeCase.suspect ? activeCase.suspect.name : "Unidentified Suspect"}
                            </h4>
                            <div className="text-[11px] text-slate-400 font-mono mt-2 space-y-1">
                              <div>Profile Status: Tagged / Under Watch</div>
                              <div className="flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 text-slate-400" />
                                <span>{activeCase.suspect ? activeCase.suspect.phone : "N/A"}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Statement/Descriptor summary */}
                        <div className="mt-4 text-xs text-slate-300 bg-white/[0.02] p-3.5 rounded-xl border border-white/10 italic leading-relaxed">
                          "{activeCase.suspect ? activeCase.suspect.statement : "Suspect identity is currently pending DNA/CCTV reference."}"
                        </div>

                        <button 
                          onClick={() => openDossierEditor('suspect')}
                          className="w-full mt-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.12] border border-white/15 text-xs font-mono font-bold uppercase tracking-wider rounded-xl text-slate-200 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                        >
                          <Edit3 className="h-4 w-4 text-white" />
                          <span>Update Suspect Dossier</span>
                        </button>
                      </div>

                    </div>

                  </div>

                </div>
              </motion.div>
            )}

            {/* ================= TAB 3: EVIDENCE VAULT ================= */}
            {activeTab === 'evidence' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="p-6 lg:p-8 glass-card rounded-[24px] relative overflow-hidden shadow-2xl">
                  <h2 className="text-base font-bold font-display text-white mb-1.5 uppercase tracking-wide">State Cryptographic Evidence Ledger</h2>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-2xl font-mono">
                    Every piece of digital, ballistic, and genetic evidence logged into KSP Sentinel is stamped with an immutable SHA-256 hash. Real-time logging enforces correct chain of custody matching.
                  </p>
                </div>

                {/* Evidence search metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
                  {[
                    { label: "Total Artifacts Secured", count: cases.reduce((acc, c) => acc + c.evidence.length, 0), icon: Database, color: "text-white" },
                    { label: "Pending Forensic Analysis", count: cases.flatMap(c => c.evidence).filter(e => e.status === 'IN_LAB').length, icon: Activity, color: "text-slate-300" },
                    { label: "Audited Safe Custody Vaults", count: 4, icon: Shield, color: "text-white" }
                  ].map((m, i) => (
                    <div key={i} className="p-5 glass-card rounded-2xl flex items-center justify-between shadow-lg">
                      <div>
                        <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">{m.label}</span>
                        <h3 className="text-2xl font-bold text-white mt-1 font-mono">{m.count}</h3>
                      </div>
                      <div className={`p-2.5 rounded-xl bg-white/5 border border-white/10 ${m.color}`}>
                        <m.icon className="h-5 w-5" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Unified Evidence Table */}
                <div className="glass-card rounded-[24px] overflow-hidden border border-white/10 shadow-2xl">
                  <div className="p-5 border-b border-white/10 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider font-display text-white">Logged Forensic Items</span>
                    <span className="text-[10px] font-mono text-slate-400">Karnataka High Court Compliant Vault Log</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-white/[0.04] border-b border-white/10 text-slate-300 font-mono text-[10px] uppercase">
                          <th className="p-4 lg:p-5">Reference ID</th>
                          <th className="p-4 lg:p-5">Item Description</th>
                          <th className="p-4 lg:p-5">Linked FIR Case</th>
                          <th className="p-4 lg:p-5">Assigned Category</th>
                          <th className="p-4 lg:p-5">Secured Location</th>
                          <th className="p-4 lg:p-5">Cryptographic Checksum</th>
                          <th className="p-4 lg:p-5 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {cases.map(c => 
                          c.evidence.map(ev => (
                            <tr key={ev.id} className="hover:bg-white/[0.04] transition-colors">
                              <td className="p-4 lg:p-5 font-mono text-slate-300 font-bold">{ev.id}</td>
                              <td className="p-4 lg:p-5 font-medium text-slate-200">{ev.name}</td>
                              <td className="p-4 lg:p-5">
                                <button 
                                  onClick={() => {
                                    setSelectedCaseId(c.id);
                                    setActiveTab('cases');
                                  }}
                                  className="text-[10px] font-mono text-white hover:underline font-bold text-glow-white"
                                >
                                  {c.id}
                                </button>
                              </td>
                              <td className="p-4 lg:p-5">
                                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-slate-300 font-mono text-[9px] rounded-md">
                                  {ev.category}
                                </span>
                              </td>
                              <td className="p-4 lg:p-5 text-slate-400 font-mono text-[11px]">{ev.location}</td>
                              <td className="p-4 lg:p-5 text-slate-500 font-mono text-[10px]">{ev.hash}</td>
                              <td className="p-4 lg:p-5 text-right">
                                <span className="px-2 py-0.5 bg-white/10 border border-white/20 text-white rounded-md text-[10px] font-bold uppercase font-mono text-glow-white">
                                  {ev.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        ).flat()}
                        
                        {cases.reduce((acc, c) => acc + c.evidence.length, 0) === 0 && (
                          <tr>
                            <td colSpan={7} className="p-8 text-center text-slate-500 font-mono">
                              No evidence has been logged yet in any case.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ================= TAB 4: SECURE COMMUNICATION CHANNEL ================= */}
            {activeTab === 'chats' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 h-[calc(100vh-180px)] min-h-[520px]"
              >
                {/* Channel Active Users (Left 4 Columns) */}
                <div className="lg:col-span-4 glass-card rounded-[24px] p-6 flex flex-col justify-between shadow-2xl">
                  <div>
                    <div className="pb-4 border-b border-white/10 mb-4">
                      <h3 className="text-sm font-bold uppercase text-white tracking-wider font-display">
                        KSP Encrypted Link
                      </h3>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">Active Radio Dispatch Portal</p>
                    </div>

                    {/* Active stations list */}
                    <div className="space-y-3.5">
                      {[
                        { name: "Commissioner Alok Rao", status: "Online", badge: "KSP-0012", active: true },
                        { name: "Inspector Ramesh Kumar", status: "Online", badge: "KSP-4102" },
                        { name: "Cyber Tech Patil", status: "Away", badge: "KSP-5421" },
                        { name: "State Ballistics Desk", status: "Offline", badge: "KSP-BAL" }
                      ].map((u, i) => (
                        <div key={i} className="p-3.5 bg-white/[0.03] border border-white/10 rounded-2xl flex items-center justify-between shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <div className="h-9 w-9 bg-white/10 border border-white/20 rounded-full flex items-center justify-center font-bold text-xs text-white text-glow-white font-mono">
                                {u.name.split(' ')[1] ? u.name.split(' ')[1][0] : u.name[0]}
                              </div>
                              <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-[#050505] ${
                                u.status === 'Online' ? 'bg-white' : u.status === 'Away' ? 'bg-zinc-400' : 'bg-zinc-600'
                              }`}></span>
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-white">{u.name}</h4>
                              <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{u.badge} • {u.status}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Operational disclaimer */}
                  <div className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl">
                    <span className="text-[10px] text-white font-mono uppercase font-bold tracking-widest text-glow-white block mb-1.5">
                      Legal Compliance Note
                    </span>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      All messages over this gateway are stored under the Indian Information Technology Act, Section 67. Chats are tamper-monitored.
                    </p>
                  </div>
                </div>

                {/* Secure Chat Logs & Transmitter (Right 8 Columns) */}
                <div className="lg:col-span-8 glass-card rounded-[24px] p-6 flex flex-col justify-between shadow-2xl">
                  
                  {/* Top chat header */}
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 bg-white rounded-full animate-pulse shadow-[0_0_10px_#ffffff]"></div>
                      <span className="text-sm font-bold font-mono tracking-wider text-white">
                        OFFICER COMMS CHANNEL (MAIN HUB)
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">Channel Bandwidth: 1.2 GB/s Encrypted</span>
                  </div>

                  {/* Messages Feed */}
                  <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-1 scrollbar-thin">
                    {chats.map((msg) => {
                      const isSelf = msg.sender === "Officer J. Carter";
                      return (
                        <div 
                          key={msg.id} 
                          className={`flex gap-3 max-w-xl ${isSelf ? 'ml-auto flex-row-reverse' : ''}`}
                        >
                          <div className="h-9 w-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center font-bold text-sm text-white text-glow-white font-mono shrink-0">
                            {msg.sender[0]}
                          </div>
                          
                          <div className="space-y-1.5">
                            <div className={`flex items-center gap-2 text-[10px] font-mono text-slate-400 ${isSelf ? 'justify-end' : ''}`}>
                              <span className="text-slate-300 font-bold">{msg.sender}</span>
                              <span>•</span>
                              <span>{msg.role}</span>
                              <span>•</span>
                              <span>{msg.timestamp}</span>
                            </div>

                            <div className={`p-4 rounded-[20px] border leading-relaxed text-xs md:text-[13px] shadow-sm ${
                              isSelf 
                                ? 'bg-white/10 border-white/25 text-white rounded-tr-none' 
                                : 'bg-white/[0.03] border-white/10 text-slate-200 rounded-tl-none'
                            }`}>
                              <p>{msg.message}</p>
                              
                              {/* Tagged Case Badge */}
                              {msg.caseId && (
                                <div className="mt-3 pt-2 border-t border-white/5 flex items-center gap-1.5 text-[10px] font-mono text-white text-glow-white">
                                  <Folder className="h-3.5 w-3.5" />
                                  <span>Tagged Reference Case: </span>
                                  <span className="font-bold hover:underline cursor-pointer" onClick={() => {
                                    setSelectedCaseId(msg.caseId!);
                                    setActiveTab('cases');
                                  }}>{msg.caseId}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Chat transmitter board */}
                  <form onSubmit={sendChatMessage} className="pt-4 border-t border-white/10 flex gap-3">
                    {/* Optional Tag to link message to active Case */}
                    <select
                      value={taggedCaseId}
                      onChange={(e) => setTaggedCaseId(e.target.value)}
                      className="bg-white/[0.05] border border-white/10 rounded-xl px-2.5 text-xs text-slate-300 max-w-[140px] font-mono focus:outline-none focus:border-white/40"
                    >
                      <option value="">No Case Tag</option>
                      {cases.map(c => (
                        <option key={c.id} value={c.id}>{c.id.split('/').pop()}</option>
                      ))}
                    </select>

                    <input 
                      type="text" 
                      placeholder="Type secure tactical radio dispatch message..."
                      value={newMessageText}
                      onChange={(e) => setNewMessageText(e.target.value)}
                      className="flex-1 bg-white/[0.05] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-white/40 font-mono"
                    />

                    <button 
                      type="submit"
                      className="px-5 py-2.5 glass-button-primary text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Send</span>
                    </button>
                  </form>

                </div>
              </motion.div>
            )}

            {/* ================= TAB 5: INTEL ANALYTICS ================= */}
            {activeTab === 'analytics' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                  
                  {/* Forensic crime distribution */}
                  <div className="glass-card p-6 rounded-[24px] shadow-2xl">
                    <h3 className="text-sm font-semibold text-white mb-4 pb-3 border-b border-white/10 uppercase tracking-wide">
                      Karnataka Precinct FIR Distributions
                    </h3>
                    
                    <div className="space-y-4 font-mono">
                      {[
                        { category: "Cyber Banking Fraud (IT Act 66)", count: 24, percent: 45, color: "bg-white" },
                        { category: "Lurking Trespass & Burglary (IPC 457)", count: 18, percent: 32, color: "bg-slate-300" },
                        { category: "Armed Highway Robbery (IPC 392)", count: 8, percent: 15, color: "bg-slate-400" },
                        { category: "General Store Theft (IPC 379)", count: 4, percent: 8, color: "bg-slate-500" }
                      ].map((item, idx) => (
                        <div key={idx} className="space-y-2">
                          <div className="flex justify-between text-xs text-slate-300">
                            <span>{item.category}</span>
                            <span className="font-bold">{item.count} Cases ({item.percent}%)</span>
                          </div>
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div className={`h-full ${item.color} shadow-[0_0_8px_rgba(255,255,255,0.4)]`} style={{ width: `${item.percent}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* System Audit logs */}
                  <div className="glass-card p-6 rounded-[24px] shadow-2xl">
                    <h3 className="text-sm font-semibold text-white mb-4 pb-3 border-b border-white/10 uppercase tracking-wide">
                      Sentinel System Audit Logs
                    </h3>

                    <div className="space-y-3 font-mono text-[11px] max-h-[260px] overflow-y-auto pr-1 scrollbar-thin">
                      {[
                        { event: "SECURE SOCKET: Biometric SHA matches terminal", time: "11:21:42", host: "KSP-BLR" },
                        { event: "DOSSIER WRITE: Updated Sujatha Krishnan mugshot", time: "11:18:05", host: "KSP-BLR" },
                        { event: "DATABASE READ: Retrieved case ref FIR/2026/1844", time: "11:00:15", host: "KSP-WLI" },
                        { event: "ENCRYPTION ENFORCED: Rotated TLS session tags", time: "10:45:00", host: "KSP-HQ" },
                        { event: "Biometric Scanner handshake active", time: "09:30:11", host: "KSP-BLR" }
                      ].map((log, idx) => (
                        <div key={idx} className="p-3.5 bg-white/[0.03] border border-white/10 rounded-2xl flex justify-between gap-4 shadow-sm">
                          <div>
                            <span className="text-slate-400">[{log.time}]</span>
                            <span className="text-slate-200 ml-2">{log.event}</span>
                          </div>
                          <span className="text-white font-bold text-glow-white">{log.host}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

          </div>

          {/* ================= GLOBAL SLEEK BOTTOM FOOTER ================= */}
          <footer className="h-12 border-t border-white/10 bg-[#050505]/60 backdrop-blur-md px-8 flex items-center justify-between text-xs text-slate-400 font-mono shrink-0">
            <div className="flex items-center gap-4">
              <span>SECURE CONNECTION STATE: ONLINE</span>
              <span className="hidden sm:inline">|</span>
              <span className="hidden sm:inline">DATA ENCRYPTION: SHA-256 / AES-256</span>
            </div>
            <div className="flex items-center gap-1.5 text-white font-bold text-glow-white">
              <Shield className="h-4 w-4 animate-pulse shadow-[0_0_8px_#ffffff]" />
              <span>KSP CYBER DIVISION PROTECTED</span>
            </div>
          </footer>

        </main>
      </div>

      {/* ================= MODAL 1: UPDATE DOSSIER PORTRAIT (VICTIM / PERSON DETAILS UPDATE) ================= */}
      {/* Satisfies the custom photo & name updating requirement of the user! */}
      <AnimatePresence>
        {isEditingDossier && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel max-w-xl w-full rounded-[24px] overflow-hidden shadow-2xl border border-white/15 relative"
            >
              {/* Header */}
              <div className="p-4 border-b border-white/10 bg-white/[0.03] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold font-display uppercase text-white">
                    Update Associated Person Dossier
                  </h3>
                  <span className="text-[10px] text-white font-mono uppercase font-bold tracking-widest text-glow-white">
                    Security Level 4 Authorization
                  </span>
                </div>
                <button 
                  onClick={() => setIsEditingDossier(false)}
                  className="p-1.5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white cursor-pointer transition-all"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto scrollbar-thin">
                
                {/* Visual indicator of whom is being edited */}
                <div className="p-3 bg-white/10 border border-white/20 rounded-xl flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-300">Currently Editing:</span>
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-widest text-glow-white">
                    {dossierPersonType} Record
                  </span>
                </div>

                {/* Grid inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="text-slate-400 font-mono block mb-1">Person / Victim Name</label>
                    <input 
                      type="text" 
                      value={dossierForm.name}
                      onChange={(e) => setDossierForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 font-mono block mb-1">Contact Number</label>
                    <input 
                      type="text" 
                      value={dossierForm.phone}
                      onChange={(e) => setDossierForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 font-mono block mb-1">Age (Years)</label>
                    <input 
                      type="number" 
                      value={dossierForm.age || ''}
                      onChange={(e) => setDossierForm(prev => ({ ...prev, age: Number(e.target.value) }))}
                      className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-white/40 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 font-mono block mb-1">Statement Testimony</label>
                    <textarea 
                      rows={2}
                      value={dossierForm.statement}
                      onChange={(e) => setDossierForm(prev => ({ ...prev, statement: e.target.value }))}
                      className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1 text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                    />
                  </div>
                </div>

                {/* Photo Update Section - The most critical piece requested! */}
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <h4 className="text-xs font-bold uppercase text-white tracking-wider">
                    Dossier Portrait Identification Photo
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    
                    {/* Left Column: Image preview */}
                    <div className="sm:col-span-4 flex flex-col items-center justify-center p-3 bg-white/[0.02] rounded-2xl border border-white/10">
                      <div className="relative">
                        <img 
                          src={dossierForm.photoUrl || PHOTO_PRESETS[1].url} 
                          alt="Intake Preview" 
                          referrerPolicy="no-referrer"
                          className="h-20 w-20 object-cover rounded-xl border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                        />
                        <div className="absolute top-1 right-1 h-3.5 w-3.5 bg-white border border-[#050505] rounded-full flex items-center justify-center">
                          <Check className="h-2 w-2 text-black font-bold" />
                        </div>
                      </div>
                      <span className="text-[9px] text-slate-400 font-mono mt-1.5 uppercase tracking-wide">Live biometric tag</span>
                    </div>

                    {/* Right Column: Dynamic Portrait updates */}
                    <div className="sm:col-span-8 space-y-3">
                      
                      {/* Paste image URL */}
                      <div>
                        <label className="text-[10px] text-slate-400 font-mono block mb-0.5">Method A: Direct Image Web URL</label>
                        <input 
                          type="text" 
                          placeholder="Paste portrait URL here..."
                          value={dossierForm.photoUrl.startsWith('data:') ? '' : dossierForm.photoUrl}
                          onChange={(e) => setDossierForm(prev => ({ ...prev, photoUrl: e.target.value }))}
                          className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                        />
                      </div>

                      {/* Drag & Drop Local Upload File */}
                      <div 
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${
                          dragActive 
                            ? 'border-white bg-white/10' 
                            : 'border-white/10 hover:border-white/30 bg-white/[0.02]'
                        }`}
                      >
                        <input 
                          type="file" 
                          ref={fileInputRef}
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) handlePhotoUpload(e.target.files[0]);
                          }}
                          className="hidden" 
                          accept="image/*"
                        />
                        <Upload className="h-4 w-4 text-white mx-auto mb-1 animate-pulse" />
                        <span className="text-[10px] font-bold text-slate-200 block">Method B: Drag & Drop photo file here</span>
                        <span className="text-[8px] text-slate-500 font-mono block mt-0.5">Supports PNG, JPG (rendered on-the-fly)</span>
                      </div>

                    </div>
                  </div>

                  {/* Method C: Preset Police dossiers */}
                  <div className="pt-2">
                    <label className="text-[10px] text-slate-400 font-mono block mb-1.5">Method C: Choose from KSP Dossier Presets (Karnataka Demographics)</label>
                    <div className="grid grid-cols-6 gap-1.5">
                      {PHOTO_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setDossierForm(prev => ({ ...prev, photoUrl: preset.url }));
                            triggerNotification(`Dossier loaded preset portrait: ${preset.name.split(' ')[0]}`, "info");
                          }}
                          className={`relative rounded-xl overflow-hidden border transition-all aspect-square cursor-pointer ${
                            dossierForm.photoUrl === preset.url ? 'border-white ring-2 ring-white/30' : 'border-white/10 hover:border-white/30'
                          }`}
                        >
                          <img src={preset.url} alt="preset" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

              {/* Action Footer */}
              <div className="p-4 bg-white/[0.02] border-t border-white/10 flex justify-end gap-3">
                <button 
                  onClick={() => setIsEditingDossier(false)}
                  className="px-4 py-2 glass-button text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel Audit
                </button>
                <button 
                  onClick={saveDossier}
                  className="px-4 py-2 glass-button-primary text-black font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Check className="h-4 w-4" />
                  <span>Verify & Update Dossier</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= MODAL 2: REGISTER NEW FIR / CASE RECORD ================= */}
      <AnimatePresence>
        {isNewCaseModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel max-w-2xl w-full rounded-[24px] overflow-hidden shadow-2xl border border-white/15 relative"
            >
              {/* Header */}
              <div className="p-4 border-b border-white/10 bg-white/[0.03] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold font-display uppercase text-white flex items-center gap-2">
                    <Shield className="h-4 w-4 text-white text-glow-white animate-pulse" />
                    <span>Register New Case File (First Information Report)</span>
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono block">Compliant under Karnataka Police Act of 1963</span>
                </div>
                <button 
                  onClick={() => setIsNewCaseModalOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white cursor-pointer transition-all"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleCreateCase}>
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs scrollbar-thin">
                  
                  {/* Case basic metadata */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-slate-400 font-mono block mb-1">FIR Incident Title</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Cash-In-Transit Robbery"
                        value={newCaseForm.title}
                        onChange={(e) => setNewCaseForm(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 font-mono block mb-1">Incident Category</label>
                      <select 
                        value={newCaseForm.category}
                        onChange={(e) => {
                          const val = e.target.value;
                          let codes = "Section 379 IPC (Theft)";
                          if (val === "Armed Robbery") codes = "Section 392 IPC (Robbery), Section 397 IPC";
                          if (val === "Cyber Crime") codes = "Section 66C IT Act (Identity Theft), Section 420 IPC";
                          if (val === "Burglary") codes = "Section 457 IPC (Lurking house-trespass), Section 380 IPC";
                          if (val === "Assault") codes = "Section 324 IPC (Voluntarily causing hurt by weapons)";
                          
                          setNewCaseForm(prev => ({ ...prev, category: val, sectionCodes: codes }));
                        }}
                        className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-slate-300 focus:outline-none focus:border-white/40"
                      >
                        <option value="General Theft" className="bg-[#0c0c0c]">General Theft</option>
                        <option value="Armed Robbery" className="bg-[#0c0c0c]">Armed Robbery</option>
                        <option value="Cyber Crime" className="bg-[#0c0c0c]">Cyber Crime</option>
                        <option value="Burglary" className="bg-[#0c0c0c]">Burglary</option>
                        <option value="Assault" className="bg-[#0c0c0c]">Assault / Homicide</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-slate-400 font-mono block mb-1">Applicable IPC / BNS Codes</label>
                      <input 
                        type="text" 
                        value={newCaseForm.sectionCodes}
                        onChange={(e) => setNewCaseForm(prev => ({ ...prev, sectionCodes: e.target.value }))}
                        className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-white focus:outline-none focus:border-white/40 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 font-mono block mb-1">Precinct Dispatch Station</label>
                      <input 
                        type="text" 
                        value={newCaseForm.location}
                        onChange={(e) => setNewCaseForm(prev => ({ ...prev, location: e.target.value }))}
                        className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-white focus:outline-none focus:border-white/40 font-mono"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="text-slate-400 font-mono block mb-1">Supplemental Crime Narrative / Modus Operandi</label>
                    <textarea 
                      rows={3}
                      required
                      placeholder="Input highly detailed preliminary dispatch data regarding the incident..."
                      value={newCaseForm.description}
                      onChange={(e) => setNewCaseForm(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                    />
                  </div>

                  <div className="h-px bg-white/10"></div>

                  {/* Victim / Complainant Info */}
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-mono font-bold text-white text-glow-white uppercase tracking-wider">
                      Intake A: Complainant / Victim Profile
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-slate-400 font-mono block mb-1">Full Name</label>
                        <input 
                          type="text" 
                          placeholder="Victim full name..."
                          value={newCaseForm.victimName}
                          onChange={(e) => setNewCaseForm(prev => ({ ...prev, victimName: e.target.value }))}
                          className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-2.5 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 font-mono block mb-1">Phone Contact</label>
                        <input 
                          type="text" 
                          placeholder="+91 98XXX XXXXX"
                          value={newCaseForm.victimPhone}
                          onChange={(e) => setNewCaseForm(prev => ({ ...prev, victimPhone: e.target.value }))}
                          className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-2.5 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 font-mono block mb-1">Age</label>
                        <input 
                          type="number" 
                          placeholder="Age"
                          value={newCaseForm.victimAge}
                          onChange={(e) => setNewCaseForm(prev => ({ ...prev, victimAge: e.target.value }))}
                          className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-2.5 py-1.5 text-white placeholder-slate-500 font-mono focus:outline-none focus:border-white/40"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-400 font-mono block mb-1">Complainant Statement</label>
                      <textarea 
                        rows={2}
                        placeholder="Statement verbatim, in English/Kannada..."
                        value={newCaseForm.victimStatement}
                        onChange={(e) => setNewCaseForm(prev => ({ ...prev, victimStatement: e.target.value }))}
                        className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-2.5 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                      />
                    </div>
                  </div>

                  <div className="h-px bg-white/10"></div>

                  {/* Suspect Intake */}
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-mono font-bold text-white text-glow-white uppercase tracking-wider">
                      Intake B: Suspect Profile (If Known)
                    </h4>
                    <div>
                      <label className="text-slate-400 font-mono block mb-1">Suspect Name / Physical Descriptors</label>
                      <input 
                        type="text" 
                        placeholder="Suspect Name, alias, vehicle tags or physical description..."
                        value={newCaseForm.suspectName}
                        onChange={(e) => setNewCaseForm(prev => ({ ...prev, suspectName: e.target.value }))}
                        className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-2.5 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-white/40"
                      />
                    </div>
                  </div>

                </div>

                {/* Footer buttons */}
                <div className="p-4 bg-white/[0.02] border-t border-white/10 flex justify-end gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsNewCaseModalOpen(false)}
                    className="px-4 py-2 glass-button text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                  >
                    Cancel Register
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 glass-button-primary text-black font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-lg"
                  >
                    <Check className="h-4 w-4" />
                    <span>Compile & Register FIR</span>
                  </button>
                </div>
              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
