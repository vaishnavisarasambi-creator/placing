// Standardized Analysis Entry Schema
// All fields are required, use empty values/arrays if not applicable

export type SkillConfidence = "know" | "practice";

export interface ExtractedSkills {
  coreCS: string[];
  languages: string[];
  web: string[];
  data: string[];
  cloud: string[];
  testing: string[];
  other: string[];
}

export interface RoundMappingItem {
  roundTitle: string;
  focusAreas: string[];
  whyItMatters: string;
}

export interface ChecklistItem {
  text: string;
  completed: boolean;
}

export interface ChecklistRound {
  roundTitle: string;
  items: ChecklistItem[];
}

export interface DayPlan {
  day: number;
  focus: string;
  tasks: string[];
}

export interface AnalysisEntry {
  // Identity
  id: string;
  createdAt: string;
  updatedAt: string;

  // Input
  company: string;
  role: string;
  jdText: string;

  // Analysis Results
  extractedSkills: ExtractedSkills;
  roundMapping: RoundMappingItem[];
  checklist: ChecklistRound[];
  plan7Days: DayPlan[];
  questions: string[];

  // Scoring
  baseScore: number;
  skillConfidenceMap: Record<string, SkillConfidence>;
  finalScore: number;
}

// Default values for empty schema
export const DEFAULT_EXTRACTED_SKILLS: ExtractedSkills = {
  coreCS: [],
  languages: [],
  web: [],
  data: [],
  cloud: [],
  testing: [],
  other: [],
};

// Default skills when no skills detected
export const DEFAULT_SKILLS_OTHER = [
  "Communication",
  "Problem solving",
  "Basic coding",
  "Projects",
];

// Validation helpers
export function isValidAnalysisEntry(entry: unknown): entry is AnalysisEntry {
  if (!entry || typeof entry !== "object") return false;
  
  const e = entry as Partial<AnalysisEntry>;
  
  // Required string fields
  if (typeof e.id !== "string") return false;
  if (typeof e.createdAt !== "string") return false;
  if (typeof e.updatedAt !== "string") return false;
  if (typeof e.company !== "string") return false;
  if (typeof e.role !== "string") return false;
  if (typeof e.jdText !== "string") return false;
  
  // Required number fields
  if (typeof e.baseScore !== "number") return false;
  if (typeof e.finalScore !== "number") return false;
  
  // Required arrays
  if (!Array.isArray(e.roundMapping)) return false;
  if (!Array.isArray(e.checklist)) return false;
  if (!Array.isArray(e.plan7Days)) return false;
  if (!Array.isArray(e.questions)) return false;
  
  // Required objects
  if (!e.extractedSkills || typeof e.extractedSkills !== "object") return false;
  if (!e.skillConfidenceMap || typeof e.skillConfidenceMap !== "object") return false;
  
  // Validate extractedSkills structure
  const skills = e.extractedSkills as Partial<ExtractedSkills>;
  if (!Array.isArray(skills.coreCS)) return false;
  if (!Array.isArray(skills.languages)) return false;
  if (!Array.isArray(skills.web)) return false;
  if (!Array.isArray(skills.data)) return false;
  if (!Array.isArray(skills.cloud)) return false;
  if (!Array.isArray(skills.testing)) return false;
  if (!Array.isArray(skills.other)) return false;
  
  return true;
}

// Sanitize entry to ensure it matches schema
export function sanitizeAnalysisEntry(entry: Partial<AnalysisEntry>): AnalysisEntry {
  const now = new Date().toISOString();
  
  return {
    id: entry.id || generateId(),
    createdAt: entry.createdAt || now,
    updatedAt: entry.updatedAt || now,
    
    company: entry.company || "",
    role: entry.role || "",
    jdText: entry.jdText || "",
    
    extractedSkills: {
      coreCS: entry.extractedSkills?.coreCS || [],
      languages: entry.extractedSkills?.languages || [],
      web: entry.extractedSkills?.web || [],
      data: entry.extractedSkills?.data || [],
      cloud: entry.extractedSkills?.cloud || [],
      testing: entry.extractedSkills?.testing || [],
      other: entry.extractedSkills?.other || [],
    },
    
    roundMapping: entry.roundMapping || [],
    checklist: entry.checklist || [],
    plan7Days: entry.plan7Days || [],
    questions: entry.questions || [],
    
    baseScore: typeof entry.baseScore === "number" ? entry.baseScore : 0,
    skillConfidenceMap: entry.skillConfidenceMap || {},
    finalScore: typeof entry.finalScore === "number" ? entry.finalScore : (entry.baseScore || 0),
  };
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Calculate final score based on base score and skill confidence
export function calculateFinalScore(
  baseScore: number,
  skillConfidenceMap: Record<string, SkillConfidence>
): number {
  let adjustment = 0;
  
  Object.values(skillConfidenceMap).forEach((confidence) => {
    if (confidence === "know") {
      adjustment += 2;
    } else if (confidence === "practice") {
      adjustment -= 2;
    }
  });
  
  // Clamp between 0 and 100
  return Math.max(0, Math.min(100, baseScore + adjustment));
}
