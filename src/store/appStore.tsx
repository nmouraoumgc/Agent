import React, { createContext, useContext, useReducer, useCallback } from 'react';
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
  | { type: 'SET_REPORTS'; payload: WeeklyReport[] };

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

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_MEMBERS': return { ...state, members: action.payload };
    case 'UPDATE_MEMBER': return { ...state, members: state.members.map(m => m.id === action.payload.id ? action.payload : m) };
    case 'ADD_MEMBER': return { ...state, members: [...state.members, action.payload] };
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
    default: return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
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
    updateMember: useCallback((m: Member) => dispatch({ type: 'UPDATE_MEMBER', payload: m }), [dispatch]),
    addMember: useCallback((m: Member) => dispatch({ type: 'ADD_MEMBER', payload: m }), [dispatch]),
  };
}
