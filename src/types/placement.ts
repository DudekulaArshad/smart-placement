export type Branch = 'CSE' | 'IT' | 'ECE' | 'EEE' | 'MECH' | 'AIML';

export type DriveTier = 'Dream' | 'Super Dream' | 'Core' | 'Mass Recruiter';

export type DriveStatus = 'open' | 'closing-soon' | 'upcoming' | 'completed';

export type ApplicationStatus =
  | 'Saved'
  | 'Applied'
  | 'Shortlisted'
  | 'Interview'
  | 'Offer'
  | 'Rejected';

export type PrepCategory =
  | 'DSA'
  | 'Core CS'
  | 'System Design'
  | 'Aptitude'
  | 'HR & Behavioral';

export interface StudentProfile {
  name: string;
  rollNumber: string;
  college: string;
  branch: Branch;
  graduationYear: number;
  cgpa: number;
  tenthPercent: number;
  twelfthPercent: number;
  activeBacklogs: number;
  skills: string[];
  targetRoles: string[];
  resumeChecklist: string[];
}

export interface HiringRound {
  name: string;
  duration: string;
  focus: string;
}

export interface CompanyDrive {
  id: string;
  company: string;
  initials: string;
  accentGradient: string;
  role: string;
  packageLpa: number;
  stipendMonthly?: string;
  location: string;
  workMode: 'On-site' | 'Hybrid' | 'Remote';
  tier: DriveTier;
  driveDate: string;
  deadlineDate: string;
  minCgpa: number;
  maxBacklogs: number;
  minTenthTwelfth?: number;
  eligibleBranches: Branch[];
  requiredSkills: string[];
  preferredSkills: string[];
  rounds: HiringRound[];
  description: string;
  status: DriveStatus;
  openings: number;
}

export interface ApplicationRecord {
  id: string;
  companyId: string;
  status: ApplicationStatus;
  updatedAt: string;
  appliedDate?: string;
  nextRound?: string;
  interviewDate?: string;
  notes: string;
}

export interface PrepTopic {
  id: string;
  category: PrepCategory;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  estimatedMins: number;
  summary: string;
  keyChecklist: string[];
}

export interface InterviewQuestion {
  id: string;
  companyTag: string;
  category: PrepCategory;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  hint: string;
  keyPoints: string[];
}

export interface EligibilityResult {
  isEligible: boolean;
  reasons: string[];
  skillMatchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  readinessLabel: 'Strong Match' | 'Good Fit' | 'Skill Gap' | 'Ineligible';
}

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  editedAt?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  pinned?: boolean;
  messages: ChatMessage[];
}

export type MemoryCategory =
  | 'Preference'
  | 'Goal'
  | 'Note'
  | 'Weakness'
  | 'Achievement';

export interface AssistantMemory {
  id: string;
  content: string;
  category: MemoryCategory;
  createdAt: string;
  sourceChatId?: string;
}

export type AiProviderMode = 'built-in' | 'openai' | 'gemini';

export interface AiAssistantSettings {
  provider: AiProviderMode;
  apiKey: string;
  model: string;
  autoSaveMemories: boolean;
}
