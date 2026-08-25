import { create } from 'zustand';

type Language = 'en' | 'es' | 'fr' | 'ar';

type KioskState = {
  language: Language;
  isCheckingIn: boolean;
  patientName: string | null;
  sessionExpired: boolean;
  setLanguage: (language: Language) => void;
  setPatientName: (name: string | null) => void;
  setCheckingIn: (isCheckingIn: boolean) => void;
  clearSession: () => void;
};

export const useKioskStore = create<KioskState>((set) => ({
  language: 'en',
  isCheckingIn: false,
  patientName: null,
  sessionExpired: false,
  setLanguage: (language) => set({ language }),
  setPatientName: (patientName) => set({ patientName }),
  setCheckingIn: (isCheckingIn) => set({ isCheckingIn }),
  clearSession: () => set({ patientName: null, isCheckingIn: false, sessionExpired: true }),
}));
