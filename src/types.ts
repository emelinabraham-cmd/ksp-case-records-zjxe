export type CaseStatus = 'OPEN' | 'IN_PROGRESS' | 'UNDER_INVESTIGATION' | 'CLOSED';
export type Priority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type PersonType = 'VICTIM' | 'SUSPECT' | 'WITNESS' | 'COMPLAINANT';

export interface Person {
  id: string;
  name: string;
  role: PersonType;
  phone: string;
  age: number;
  photoUrl: string;
  statement: string;
}

export interface EvidenceItem {
  id: string;
  name: string;
  category: string;
  collectedBy: string;
  collectedAt: string;
  status: 'SECURED' | 'IN_LAB' | 'CATALOGED' | 'RELEASED';
  location: string;
  hash: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  officerName: string;
  badgeNumber: string;
  action: string;
  details: string;
}

export interface CaseRecord {
  id: string;
  title: string;
  category: string;
  sectionCodes: string; // Indian Penal Code references (e.g. Section 379 IPC, Section 302 IPC)
  location: string;      // Karnataka stations (e.g., Koramangala PS, Indiranagar PS, Mysuru Town PS)
  dateReported: string;
  status: CaseStatus;
  priority: Priority;
  description: string;
  victim: Person;
  suspect: Person;
  evidence: EvidenceItem[];
  timeline: TimelineEvent[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  badgeNumber: string;
  role: 'Inspector' | 'Sub-Inspector' | 'Commissioner' | 'Forensic Expert' | 'System';
  message: string;
  timestamp: string;
  caseId?: string; // Optional tag for a case
}

export interface SystemMetric {
  time: string;
  activeThreads: number;
  cpuLoad: number;
  networkRequests: number;
}
