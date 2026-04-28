import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import type {
  Member, AllianceEvent, AvailabilityPoll, DesertStormTeam, AllianceDuelWeek,
  Incident, DiplomaticAlliance, RecruitmentCandidate, R4Task, ScreenshotImport,
  AppSettings, WeeklyReport
} from '@/types';
import {
  sampleMembers, sampleEvents, sampleAvailabilityPolls, sampleDesertStormTeams,
  sampleDuelWeek, sampleIncidents, sampleDiplomacy, sampleRecruitment,
  sampleTasks, sampleScreenshots, defaultSettings, sampleReports
} from '@/data/mockData';

interface AppState {
  members: Member[];
  events: AllianceEvent[];
  polls: AvailabilityPoll[];
  dsTeams: DesertStormTeam[];
  duelWeek: AllianceDuelWeek | null;
  incidents: Incident[];
  diplomacy: DiplomaticAlliance[];
  recruitment: RecruitmentCandidate[];
  tasks: R4Task[];
  screenshots: ScreenshotImport[];
  settings: AppSettings;
  reports: WeeklyReport[];
}

type Action =
  | { type: 'SET_MEMBERS'; payload: Member[] }
  | { type: 'UPDATE_MEMBER'; payload: Member }
  | { type: 'ADD_MEMBER'; payload: Member }
  | { type: 'DELETE_MEMBER'; payload: string }
  | { type: 'SET_EVENTS'; payload: AllianceEvent[] }
  | { type: 'ADD_EVENT'; payload: AllianceEvent }
  | { type: 'UPDATE_EVENT'; payload: AllianceEvent }
  | { type: 'SET_POLLS'; payload: AvailabilityPoll[] }
  | { type: 'SET_DS_TEAMS'; payload: DesertStormTeam[] }
  | { type: 'SET_DUEL_WEEK'; payload: AllianceDuelWeek }
  | { type: 'SET_INCIDENTS'; payload: Incident[] }
  | { type: 'ADD_INCIDENT'; payload: Incident }
  | { type: 'UPDATE_INCIDENT'; payload: Incident }
  | { type: 'SET_DIPLOMACY'; payload: DiplomaticAlliance[] }
  | { type: 'SET_RECRUITMENT'; payload: RecruitmentCandidate[] }
  | { type: 'ADD_CANDIDATE'; payload: RecruitmentCandidate }
  | { type: 'UPDATE_CANDIDATE'; payload: RecruitmentCandidate }
  | { type: 'SET_TASKS'; payload: R4Task[] }
  | { type: 'UPDATE_TASK'; payload: R4Task }
  | { type: 'ADD_TASK'; payload: R4Task }
  | { type: 'SET_SCREENSHOTS'; payload: ScreenshotImport[] }
  | { type: 'SET_SETTINGS'; payload: AppSettings }
  | { type: 'SET_REPORTS'; payload: WeeklyReport[] }
  | { type: 'RESET_APP_DATA' };

const STORAGE_KEY = 'r5-command-center-state-v1';

const initialState: AppState = {
  members: sampleMembers,
  events: sampleEvents,
  polls: sampleAvailabilityPolls,
  dsTeams: sampleDesertStormTeams,
  duelWeek: sampleDuelWeek,
  incidents: sampleIncidents,
  diplomacy: sampleDiplomacy,
  recruitment: sampleRecruitment,
  tasks: sampleTasks,
  screenshots: sampleScreenshots,
  settings: defaultSettings,
  reports: sampleReports,
};

function loadInitialState(): AppState {
  if (typeof window === 'undefined') return initialState;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;

    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...initialState,
      ...parsed,
      settings: { ...initialState.settings, ...(parsed.settings ?? {}) },
      members: Array.isArray(parsed.members) ? parsed.members : initialState.members,
      events: Array.isArray(parsed.events) ? parsed.events : initialState.events,
      polls: Array.isArray(parsed.polls) ? parsed.polls : initialState.polls,
      dsTeams: Array.isArray(parsed.dsTeams) ? parsed.dsTeams : initialState.dsTeams,
      incidents: Array.isArray(parsed.incidents) ? parsed.incidents : initialState.incidents,
      diplomacy: Array.isArray(parsed.diplomacy) ? parsed.diplomacy : initialState.diplomacy,
      recruitment: Array.isArray(parsed.recruitment) ? parsed.recruitment : initialState.recruitment,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : initialState.tasks,
      screenshots: Array.isArray(parsed.screenshots) ? parsed.screenshots : initialState.screenshots,
      reports: Array.isArray(parsed.reports) ? parsed.reports : initialState.reports,
    };
  } catch (error) {
    console.warn('Failed to load saved R5 Command Center data. Falling back to sample data.', error);
    return initialState;
  }
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_MEMBERS': return { ...state, members: action.payload };
    case 'UPDATE_MEMBER': return { ...state, members: state.members.map(m => m.id === action.payload.id ? action.payload : m) };
    case 'ADD_MEMBER': return { ...state, members: [...state.members, action.payload] };
    case 'DELETE_MEMBER': return { ...state, members: state.members.filter(m => m.id !== action.payload) };
    case 'SET_EVENTS': return { ...state, events: action.payload };
    case 'ADD_EVENT': return { ...state, events: [...state.events, action.payload] };
    case 'UPDATE_EVENT': return { ...state, events: state.events.map(e => e.id === action.payload.id ? action.payload : e) };
    case 'SET_POLLS': return { ...state, polls: action.payload };
    case 'SET_DS_TEAMS': return { ...state, dsTeams: action.payload };
    case 'SET_DUEL_WEEK': return { ...state, duelWeek: action.payload };
    case 'SET_INCIDENTS': return { ...state, incidents: action.payload };
    case 'ADD_INCIDENT': return { ...state, incidents: [...state.incidents, action.payload] };
    case 'UPDATE_INCIDENT': return { ...state, incidents: state.incidents.map(i => i.id === action.payload.id ? action.payload : i) };
    case 'SET_DIPLOMACY': return { ...state, diplomacy: action.payload };
    case 'SET_RECRUITMENT': return { ...state, recruitment: action.payload };
    case 'ADD_CANDIDATE': return { ...state, recruitment: [...state.recruitment, action.payload] };
    case 'UPDATE_CANDIDATE': return { ...state, recruitment: state.recruitment.map(c => c.id === action.payload.id ? action.payload : c) };
    case 'SET_TASKS': return { ...state, tasks: action.payload };
    case 'UPDATE_TASK': return { ...state, tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'ADD_TASK': return { ...state, tasks: [...state.tasks, action.payload] };
    case 'SET_SCREENSHOTS': return { ...state, screenshots: action.payload };
    case 'SET_SETTINGS': return { ...state, settings: action.payload };
    case 'SET_REPORTS': return { ...state, reports: action.payload };
    case 'RESET_APP_DATA': return initialState;
    default: return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState, loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Failed to save R5 Command Center data.', error);
    }
  }, [state]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}

export function useMembers() {
  const { state } = useApp();
  return state.members;
}

export function useMemberActions() {
  const { dispatch } = useApp();
  return {
    setMembers: useCallback((members: Member[]) => dispatch({ type: 'SET_MEMBERS', payload: members }), [dispatch]),
    updateMember: useCallback((member: Member) => dispatch({ type: 'UPDATE_MEMBER', payload: member }), [dispatch]),
    addMember: useCallback((member: Member) => dispatch({ type: 'ADD_MEMBER', payload: member }), [dispatch]),
    deleteMember: useCallback((memberId: string) => dispatch({ type: 'DELETE_MEMBER', payload: memberId }), [dispatch]),
  };
}
