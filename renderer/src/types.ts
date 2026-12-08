// Shapes of the records the main process returns over IPC (see db.js).
// Only the fields the React views read are typed; records carry more.

export type OppStatus = 'new' | 'saved' | 'applied' | 'dismissed';

export interface Opportunity {
  id: string;
  title: string;
  company?: string;
  location?: string;
  source?: string;
  url?: string;
  description?: string;
  role?: string;
  kind?: string;
  status: OppStatus;
  matchScore?: number;
  matchReason?: string;
  postedAt?: string;
  createdAt?: string;
}

export interface Course {
  id: string;
  title: string;
  roleFor?: string;
}

export interface Settings {
  jobKeywords?: string[];
  jobLocation?: string;
  hideSeniorRoles?: boolean;
  anthropicApiKey?: string;
  [key: string]: unknown;
}

export interface RefreshResult { added: number; removed: number; total: number; errors: string[] }
export interface MatchResult { matched: number; rescored: boolean }

/** The subset of the preload bridge (preload.js) the React code calls. */
export interface HubApi {
  opps: {
    list(): Promise<Record<string, Opportunity>>;
    save(opp: Partial<Opportunity> & { id: string }): Promise<unknown>;
    refresh(): Promise<RefreshResult>;
  };
  ai: {
    match(): Promise<MatchResult>;
    courseRole(role: string): Promise<Course>;
  };
  openExternal(url: string): Promise<void>;
}

declare global {
  interface Window { api: HubApi }
}
