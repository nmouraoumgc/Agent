export type AllianceRank = 'R1' | 'R2' | 'R3' | 'R4' | 'R5';
export type ActivityStatus = 'Active' | 'Inactive' | 'At Risk' | 'New' | 'Protected';
export type MemberRole = 'Rally leader' | 'Main attacker' | 'Defender' | 'Support' | 'Scout' | 'Reinforcer' | 'Recruiter' | 'Diplomat' | 'R4 candidate' | 'High risk' | 'Inactive risk' | 'Reliable' | 'Needs reminders' | 'Shield required' | 'Strong contributor' | 'Weak contributor' | 'New member' | 'Protected member' | 'Possible spy' | 'Do not promote' | 'Promotion candidate';

export interface Member {
  id: string;
  inGameName: string;
  discordName?: string;
  rank: AllianceRank;
  power: number;
  hqLevel: number;
  serverId: string;
  coordinatesX: number;
  coordinatesY: number;
  timeZone: string;
  language: string;
  country: string;
  mainRole: string;
  secondaryRole?: string;
  joinDate: string;
  lastActiveEstimate: string;
  reliabilityScore: number; // 0-100
  attendanceScore: number; // 0-100
  duelAverageScore: number;
  desertStormAttendance: number[]; // last 10 events, 1 = attended, 0 = missed
  warningCount: number;
  incidentCount: number;
  notes: string;
  tags: MemberRole[];
  status: ActivityStatus;
  shieldRequired: boolean;
  shieldConfirmed: 'yes' | 'no' | 'unknown';
  participating: 'yes' | 'no' | 'maybe';
  freeTeleportUsed: boolean;
  movedToAssembly: boolean;
  distanceToAssembly?: number;
}

export type EventType = 'Desert Storm' | 'Alliance Duel' | 'Crimson Legion' | 'Enemy Buster' | 'Alliance War' | 'Marshal Guard' | 'Capitol Fight' | 'Server War' | 'Recruitment Drive' | 'R4 Meeting' | 'Custom';
export type EventPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface AllianceEvent {
  id: string;
  title: string;
  type: EventType;
  date: string;
  serverTime: string;
  localTime?: string;
  description: string;
  requiredParticipants?: number;
  assignedOfficer?: string;
  priority: EventPriority;
  preparationChecklist: string[];
  attendanceList: { memberId: string; status: AvailabilityStatus }[];
  notes: string;
  finalBriefing?: string;
}

export type AvailabilityStatus = 'Available' | 'Unavailable' | 'Maybe' | 'Preferred' | 'Confirmed' | 'Backup' | 'No response';

export interface AvailabilityPoll {
  id: string;
  eventId: string;
  timeSlots: { id: string; time: string; responses: { memberId: string; status: AvailabilityStatus }[] }[];
  bestSlotId?: string;
}

export interface DesertStormTeam {
  id: string;
  name: 'Team A' | 'Team B' | 'Reserves';
  members: { memberId: string; role: string }[];
  captainId?: string;
  strategistId?: string;
  totalPower: number;
  averageReliability: number;
}

export interface DuelDay {
  day: string;
  theme: string;
  instructions: string;
  saveResources: string;
  spendResources: string;
  minExpectedPoints: number;
  reminderMessage: string;
  strategyNotes: string;
  scores: { memberId: string; score: number }[];
}

export interface AllianceDuelWeek {
  id: string;
  weekStart: string;
  opponentAlliance?: string;
  opponentNotes?: string;
  days: DuelDay[];
  memberTargets: { memberId: string; target: number }[];
  winLoss?: 'Win' | 'Loss' | 'Pending';
}

export type IncidentType = 'Internal plunder' | 'Attack against NAP' | 'Attack from NAP' | 'Base burning' | 'Shield failure' | 'Fake event signup' | 'Toxic chat' | 'Ignored instruction' | 'Recruitment betrayal' | 'Spy suspicion' | 'Other';
export type IncidentStatus = 'Open' | 'Waiting for proof' | 'Waiting for offender response' | 'Escalated to R4' | 'Escalated to R5' | 'Resolved' | 'Forgiven' | 'Compensation agreed' | 'Compensation completed' | 'Closed unresolved';

export interface Incident {
  id: string;
  type: IncidentType;
  date: string;
  offenderId?: string;
  victimId?: string;
  allianceTag?: string;
  serverId?: string;
  coordinatesX?: number;
  coordinatesY?: number;
  description: string;
  evidenceScreenshots: string[];
  status: IncidentStatus;
  assignedR4?: string;
  resolutionDeadline?: string;
  compensationRequested?: string;
  compensationCompleted: boolean;
  repeatOffender: boolean;
  notes: string;
}

export type DiplomaticStatus = 'Allied' | 'NAP' | 'Neutral' | 'Enemy' | 'Soft blacklist' | 'Hard blacklist' | 'Watchlist';

export interface DiplomaticAlliance {
  id: string;
  tag: string;
  name: string;
  server: string;
  status: DiplomaticStatus;
  r5Contact?: string;
  r4Contact?: string;
  discordContact?: string;
  rules?: string;
  expiryDate?: string;
  notes: string;
  recentIncidents: string[];
}

export type RecruitmentStatus = 'Identified' | 'Contacted' | 'Interested' | 'Waiting' | 'Invited' | 'Joined' | 'Rejected' | 'Not suitable';

export interface RecruitmentCandidate {
  id: string;
  playerName: string;
  currentAlliance?: string;
  server: string;
  power: number;
  hqLevel: number;
  coordinatesX?: number;
  coordinatesY?: number;
  language: string;
  timeZone: string;
  source: string;
  status: RecruitmentStatus;
  notes: string;
  followUpDate?: string;
  recruiterAssigned?: string;
  fitScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
}

export type TaskStatus = 'To do' | 'In progress' | 'Waiting' | 'Done';
export type TaskPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface R4Task {
  id: string;
  title: string;
  description: string;
  assignedOfficer?: string;
  priority: TaskPriority;
  dueDate?: string;
  relatedEvent?: string;
  relatedMember?: string;
  relatedIncident?: string;
  status: TaskStatus;
  notes: string;
}

export type MessageType = 'Daily briefing' | 'Desert Storm availability' | 'Desert Storm final teams' | 'Desert Storm reminder' | 'Alliance Duel instructions' | 'Enemy Buster warning' | 'Shield reminder' | 'Base relocation reminder' | 'Recruitment post' | 'Victory announcement' | 'Warning message' | 'Kick warning' | 'NAP reminder' | 'Diplomatic message' | 'R4 internal note' | 'New member welcome' | 'Promotion announcement' | 'Demotion announcement' | 'Inactivity warning';
export type MessageTone = 'Short and direct' | 'Friendly' | 'Strict' | 'Motivational' | 'Diplomatic' | 'Formal' | 'High-energy' | 'Calm and serious';

export interface Announcement {
  id: string;
  messageType: MessageType;
  tone: MessageTone;
  length: 'Short' | 'Medium' | 'Long';
  audience: string;
  event?: string;
  keyFacts: string;
  membersMentioned: string[];
  deadline?: string;
  callToAction?: string;
  outputFormat: 'In-game short' | 'Discord long' | 'Officer-only';
  content: string;
  language: string;
  createdAt: string;
}

export interface ScreenshotImport {
  id: string;
  type: 'Alliance member list' | 'Alliance Duel ranking' | 'Desert Storm registration' | 'Battle report' | 'Incident proof' | 'Map coordinates' | 'Power ranking';
  imageUrl: string;
  extractedData: Record<string, string>;
  confirmed: boolean;
  linkedIncident?: string;
}

export interface AppSettings {
  allianceName: string;
  allianceTag: string;
  serverId: string;
  r5Name: string;
  defaultLanguage: string;
  defaultTimeZone: string;
  serverResetTime: string;
  discordWebhookUrl?: string;
  enableExternalApi: boolean;
  apiBaseUrl?: string;
  apiKey?: string;
  memberScoreThresholds: { promotion: number; warning: number; kick: number };
  reliabilityWeights: { attendance: number; response: number; duel: number; war: number; compliance: number };
  customTags: string[];
  customRoles: string[];
  assemblyPointX?: number;
  assemblyPointY?: number;
}

export interface WeeklyReport {
  id: string;
  weekStart: string;
  topContributors: { memberId: string; score: number }[];
  weakContributors: { memberId: string; score: number }[];
  attendanceStats: { eventId: string; attended: number; missed: number; noShow: number }[];
  noShows: string[];
  openIncidents: number;
  recruitmentProgress: { identified: number; contacted: number; invited: number; joined: number };
  recommendedActions: string[];
  suggestedMessages: string[];
  allianceHealthScore: number;
}
