import { CaseRecord, ChatMessage, SystemMetric } from './types';

export const PHOTO_PRESETS = [
  {
    name: "Aditya Kumar (Victim)",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    role: "Professional"
  },
  {
    name: "Priya Sharma (Victim)",
    url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80",
    role: "Consultant"
  },
  {
    name: "Rajesh Gowda (Complainant)",
    url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    role: "Merchant"
  },
  {
    name: "Ananya Rao (Witness)",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    role: "Developer"
  },
  {
    name: "Karan Patil (Suspect)",
    url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
    role: "Unknown"
  },
  {
    name: "Deepa Hegde (Victim)",
    url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
    role: "Analyst"
  }
];

export const INITIAL_CASES: CaseRecord[] = [
  {
    id: "FIR/2026/4102",
    title: "High-Value Jewelry Heist",
    category: "Armed Robbery",
    sectionCodes: "Section 392 IPC (Robbery), Section 397 IPC (Dacoity with attempt to cause death)",
    location: "Koramangala 4th Block PS, Bengaluru",
    dateReported: "2026-07-15 10:45 AM",
    status: "OPEN",
    priority: "CRITICAL",
    description: "In broad daylight, three masked individuals entered the 'Karnataka Royal Jewelers' showroom, brandishing firearms. The suspects disabled the offline alarm system, shattered two main display cases, and looted rare heritage temple jewelry worth approximately ₹1.8 Crores. They fled on two unregistered black performance motorcycles toward Outer Ring Road.",
    victim: {
      id: "vic-4102-1",
      name: "Sanjay Hegde",
      role: "VICTIM",
      phone: "+91 98450 12239",
      age: 48,
      photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
      statement: "I was checking the inventory at the register when two men in black helmets jumped over the counter. One pointed a 9mm pistol directly at me and screamed to open the safety vaults in Kannada. I had no option but to step back."
    },
    suspect: {
      id: "sus-4102-1",
      name: "Rohan 'Bullet' Naik (Prime Suspect)",
      role: "SUSPECT",
      phone: "+91 88765 43210",
      age: 29,
      photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
      statement: "Has a prior history of armed robberies in Mysuru. CCTV footage shows physical build matching his profile."
    },
    evidence: [
      {
        id: "ev-4102-1",
        name: "Shattered Glass Fragments",
        category: "Forensic",
        collectedBy: "Sub-Inspector M. Gowda",
        collectedAt: "2026-07-15 01:20 PM",
        status: "IN_LAB",
        location: "State Forensic Sciences Department, Madiwala",
        hash: "SHA256:8f4e2c1a93b0a7d8c5e6f3b2a1e0d4c8"
      },
      {
        id: "ev-4102-2",
        name: "Security DVR Storage Unit",
        category: "Digital",
        collectedBy: "Cyber Cell Tech S. Patil",
        collectedAt: "2026-07-15 02:00 PM",
        status: "SECURED",
        location: "Koramangala Station Evidence Locker B-4",
        hash: "SHA256:d5c2e1a90b7f8c3e4d5a6b7c8d9e0f1a"
      },
      {
        id: "ev-4102-3",
        name: "Discarded 9mm Bullet Shell",
        category: "Weapon",
        collectedBy: "Sub-Inspector M. Gowda",
        collectedAt: "2026-07-15 11:15 AM",
        status: "CATALOGED",
        location: "Ballistics Unit, Bengaluru City HQ",
        hash: "SHA256:2b9e8d7c6b5a4a3f2e1d0c9b8a7f6e5d"
      }
    ],
    timeline: [
      {
        id: "t-4102-1",
        timestamp: "2026-07-15 10:45 AM",
        officerName: "Officer J. Carter",
        badgeNumber: "KSP-8839",
        action: "First Information Report Registered",
        details: "FIR filed online and dispatched emergency patrol team to Karnataka Royal Jewelers, Koramangala."
      },
      {
        id: "t-4102-2",
        timestamp: "2026-07-15 11:30 AM",
        officerName: "Inspector Ramesh Kumar",
        badgeNumber: "KSP-4102",
        action: "Crime Scene Cordone Established",
        details: "Yellow perimeter cordoned. Forensic team arrived. Preliminary victim statement of संजय हेगड़े recorded."
      },
      {
        id: "t-4102-3",
        timestamp: "2026-07-17 04:15 PM",
        officerName: "Cyber Officer S. Patil",
        badgeNumber: "KSP-5421",
        action: "CCTV Analysis Completed",
        details: "Recovered partial license plates (KA-05-ES-XXXX) of the getaway motorcycle. Shared with traffic management centers."
      }
    ]
  },
  {
    id: "FIR/2026/1844",
    title: "Spear-Phishing Treasury Fraud",
    category: "Cyber Crime",
    sectionCodes: "Section 66C Information Technology Act (Identity Theft), Section 420 IPC (Cheating)",
    location: "Cyber Crime PS, CID HQ, Palace Road",
    dateReported: "2026-07-18 09:30 AM",
    status: "IN_PROGRESS",
    priority: "HIGH",
    description: "Finance Director of a local tech company received a spoofed email disguised as the Managing Director's login, authorizing an urgent offshore wire transfer of ₹45 Lakhs to an escrow account in Seychelles for a 'secret business acquisition'. The fraud was detected 4 hours later when the real MD was reached for call verification.",
    victim: {
      id: "vic-1844-1",
      name: "Sujatha Krishnan",
      role: "VICTIM",
      phone: "+91 97394 55670",
      age: 36,
      photoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80",
      statement: "The email header was perfectly matching. The signature had his exact sign-off. I was pressured to complete it within the hour, bypassing standard dual-signature checks. I feel absolutely devastated by this breach."
    },
    suspect: {
      id: "sus-1844-1",
      name: "IP Address Block 103.4.12.* (Nigeria Outbound)",
      role: "SUSPECT",
      phone: "N/A",
      age: 0,
      photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
      statement: "Unidentified hackers using sophisticated routing proxies and deepfake text generation engines."
    },
    evidence: [
      {
        id: "ev-1844-1",
        name: "Full Email Header Logs (.eml)",
        category: "Digital",
        collectedBy: "Cyber Cell Tech S. Patil",
        collectedAt: "2026-07-18 11:00 AM",
        status: "CATALOGED",
        location: "Secure Cyber Cloud Repository Node-3",
        hash: "SHA256:f1e2d3c4b5a69788d7c6b5a4a3f2e1d0"
      },
      {
        id: "ev-1844-2",
        name: "Bank Escrow Wire Transcripts",
        category: "Document",
        collectedBy: "Inspector Ramesh Kumar",
        collectedAt: "2026-07-18 03:30 PM",
        status: "SECURED",
        location: "CID HQ Vault Case Box #18",
        hash: "SHA256:0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d"
      }
    ],
    timeline: [
      {
        id: "t-1844-1",
        timestamp: "2026-07-18 09:30 AM",
        officerName: "Officer J. Carter",
        badgeNumber: "KSP-8839",
        action: "Case Registered",
        details: "Cyber portal case lodged. Initiated bank coordinate blocking sequence to freeze the recipient account."
      },
      {
        id: "t-1844-2",
        timestamp: "2026-07-19 11:00 AM",
        officerName: "Cyber Officer S. Patil",
        badgeNumber: "KSP-5421",
        action: "Escrow Frozen Successfully",
        details: "Liaised with HDFC Bank Nodal Officer. Secured and clawed back ₹38 Lakhs before international outbound hop. Investigation for remaining ₹7 Lakhs continues."
      }
    ]
  },
  {
    id: "FIR/2026/0912",
    title: "Double-Story Villa Break-in",
    category: "Burglary",
    sectionCodes: "Section 457 IPC (Lurking house-trespass by night), Section 380 IPC (Theft in dwelling house)",
    location: "Indiranagar 100ft Road PS, Bengaluru",
    dateReported: "2026-07-20 07:00 AM",
    status: "UNDER_INVESTIGATION",
    priority: "MEDIUM",
    description: "The complainant returned from a weekend trip to Chikmagalur to find their rear glass patio door shattered. Master bedroom lockers were pried open with a crowbar. Electronic gadgets, two high-end Swiss watches, and gold coins worth ₹12 Lakhs are missing.",
    victim: {
      id: "vic-0912-1",
      name: "Rajesh Gowda",
      role: "VICTIM",
      phone: "+91 91234 56789",
      age: 41,
      photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
      statement: "We left on Friday afternoon. The home security camera was turned off because of a local power cut scheduled in Indiranagar. The neighborhood security guard said he didn't hear anything suspicious."
    },
    suspect: {
      id: "sus-0912-1",
      name: "Gopi 'Tailor' Swamy",
      role: "SUSPECT",
      phone: "+91 76543 21098",
      age: 33,
      photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
      statement: "Local lockbreaker active in East Bengaluru. Released on bail three weeks prior to this incident."
    },
    evidence: [
      {
        id: "ev-0912-1",
        name: "Crowbar Tool Marks Cast",
        category: "Forensic",
        collectedBy: "Sub-Inspector M. Gowda",
        collectedAt: "2026-07-20 09:30 AM",
        status: "SECURED",
        location: "Indiranagar Station Room 2",
        hash: "SHA256:6d5c2b1a0e7f8c3e4d5a6b7c8d9e0f1a"
      },
      {
        id: "ev-0912-2",
        name: "Footprint Plaster Cast (Patio Dirt)",
        category: "Forensic",
        collectedBy: "Sub-Inspector M. Gowda",
        collectedAt: "2026-07-20 09:45 AM",
        status: "IN_LAB",
        location: "State Ballistics and Impressions Laboratory",
        hash: "SHA256:9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f"
      }
    ],
    timeline: [
      {
        id: "t-0912-1",
        timestamp: "2026-07-20 07:15 AM",
        officerName: "Officer J. Carter",
        badgeNumber: "KSP-8839",
        action: "Initial Response Team Dispatched",
        details: "Received complaint call. Dispatched emergency car Patrol 4 to secure the crime scene."
      },
      {
        id: "t-0912-2",
        timestamp: "2026-07-20 11:30 AM",
        officerName: "Sub-Inspector M. Gowda",
        badgeNumber: "KSP-7712",
        action: "Evidence Collected",
        details: "Photographed entries and shattered double-glazing. Completed crowbar tooling casts on wood frames."
      }
    ]
  }
];

export const INITIAL_CHAT: ChatMessage[] = [
  {
    id: "m-1",
    sender: "Commissioner Alok Rao",
    badgeNumber: "KSP-0012",
    role: "Commissioner",
    message: "Welcome to the KSP Secure Dashboard. Please ensure all active jewelry heist case files (FIR/2026/4102) are updated with latest ballistics report before today's press briefing.",
    timestamp: "09:12 AM"
  },
  {
    id: "m-2",
    sender: "Inspector Ramesh Kumar",
    badgeNumber: "KSP-4102",
    role: "Inspector",
    message: "Sir, Koramangala jewelers case file updated. We've secure the video storage and isolated a suspect matching Gopi's crew signature. Ballistics team in Madiwala promised the report by 2 PM.",
    timestamp: "10:02 AM"
  },
  {
    id: "m-3",
    sender: "Cyber Cell Tech Patil",
    badgeNumber: "KSP-5421",
    role: "Forensic Expert",
    message: "Just completed spoof mail trace on the offshore treasury case. IP routing was mapped through three European VPS nodes. Clawback request filed with bank is successful for ₹38 Lakhs.",
    timestamp: "11:15 AM"
  },
  {
    id: "m-4",
    sender: "Officer J. Carter",
    badgeNumber: "KSP-8839",
    role: "Sub-Inspector",
    message: "Standing by. Active cases dashboard loaded, updating complainant contact details and victim mugshots now.",
    timestamp: "11:20 AM"
  }
];

export const SYSTEM_METRICS_HISTORY: SystemMetric[] = [
  { time: "00:00", activeThreads: 42, cpuLoad: 24, networkRequests: 110 },
  { time: "04:00", activeThreads: 31, cpuLoad: 18, networkRequests: 65 },
  { time: "08:00", activeThreads: 68, cpuLoad: 52, networkRequests: 280 },
  { time: "12:00", activeThreads: 94, cpuLoad: 78, networkRequests: 420 },
  { time: "16:00", activeThreads: 82, cpuLoad: 65, networkRequests: 350 },
  { time: "20:00", activeThreads: 71, cpuLoad: 48, networkRequests: 210 },
  { time: "24:00", activeThreads: 49, cpuLoad: 31, networkRequests: 140 }
];
