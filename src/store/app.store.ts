import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppStore {
  selectedChamaId: string | null;
  locale: 'en' | 'sw';
  setSelectedChamaId: (chamaId: string | null) => void;
  setLocale: (locale: 'en' | 'sw') => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      selectedChamaId: null,
      locale: 'en',
      setSelectedChamaId: (chamaId) => set({ selectedChamaId: chamaId }),
      setLocale: (locale) => set({ locale }),
    }),
    {
      name: 'app-storage',
    }
  )
);
