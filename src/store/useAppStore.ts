import { create } from 'zustand';

interface AISession {
  isProcessing: boolean;
  progress: number;
  step: string;
  result: unknown | null;
}

interface QuoteRequest {
  id: string;
  projectName: string;
  projectTypes: string[];
  status: 'pending' | 'quoted' | 'accepted';
}

interface AppState {
  aiSession: AISession;
  quoteRequests: QuoteRequest[];
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  startAISession: () => void;
  updateAIProgress: (step: string, progress: number) => void;
  completeAISession: (result: unknown) => void;
  resetAISession: () => void;
  addQuoteRequest: (request: QuoteRequest) => void;
}

export const useAppStore = create<AppState>((set) => ({
  aiSession: { isProcessing: false, progress: 0, step: '', result: null },
  quoteRequests: [],
  mobileNavOpen: false,
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  startAISession: () => set({ aiSession: { isProcessing: true, progress: 0, step: 'Initializing...', result: null } }),
  updateAIProgress: (step, progress) => set((state) => ({ aiSession: { ...state.aiSession, step, progress } })),
  completeAISession: (result) => set({ aiSession: { isProcessing: false, progress: 100, step: 'Complete', result } }),
  resetAISession: () => set({ aiSession: { isProcessing: false, progress: 0, step: '', result: null } }),
  addQuoteRequest: (request) => set((state) => ({ quoteRequests: [...state.quoteRequests, request] })),
}));
