import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppSettings } from "@/types/settings";

interface SettingsState extends AppSettings {
  updateSetting: <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  apiKey: "",
  baseUrl: "https://api.deepseek.com",
  model: "deepseek-chat",
  collectionMode: "deep",
  showTokenCount: false,
  theme: "light",
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      updateSetting: (key, value) =>
        set((state) => ({ ...state, [key]: value })),
      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: "app-settings",
    }
  )
);
