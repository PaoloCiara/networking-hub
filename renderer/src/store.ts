import { create } from 'zustand';
import type { Course, Opportunity, Settings } from '@/types';

/**
 * Navigation and refresh hooks that still live in the legacy app.js. It
 * registers them at startup; React views call them until those screens are
 * migrated too.
 */
export interface LegacyActions {
  refreshAll(): Promise<void>;
  showView(name: string): void;
  openCompany(name: string): void;
  /** Reload courses, open one in Learn, and start writing all its lessons. */
  openNewCourse(courseId: string): Promise<void>;
  openCourse(courseId: string): void;
}

interface HubState {
  opportunities: Record<string, Opportunity>;
  courses: Record<string, Course>;
  settings: Settings;
  legacy: LegacyActions | null;
}

/**
 * Shared renderer state. During the migration app.js still loads the data
 * and publishes it here (useHub.setState), so React and legacy screens stay
 * in sync off the same records.
 */
export const useHub = create<HubState>(() => ({
  opportunities: {},
  courses: {},
  settings: {},
  legacy: null,
}));

export const legacy = (): LegacyActions => {
  const actions = useHub.getState().legacy;
  if (!actions) throw new Error('Legacy app.js has not registered its actions yet');
  return actions;
};
