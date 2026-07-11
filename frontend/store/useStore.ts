import { create } from 'zustand';

interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  status: 'Processing' | 'Ready' | 'Failed';
  date: string;
}

interface AppState {
  selectedDocument: Document | null;
  setSelectedDocument: (doc: Document | null) => void;
  
  isGenerating: boolean;
  setIsGenerating: (isGenerating: boolean) => void;
  
  uploadProgress: number;
  setUploadProgress: (progress: number) => void;
  
  sidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  selectedDocument: null,
  setSelectedDocument: (doc) => set({ selectedDocument: doc }),
  
  isGenerating: false,
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  
  uploadProgress: 0,
  setUploadProgress: (progress) => set({ uploadProgress: progress }),
  
  sidebarOpen: true,
  setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),
}));
