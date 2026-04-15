import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PersonProfile, CompletenessScores, DomainKey } from "@/types/profile";
import { createEmptyProfile } from "@/lib/profile/schema";
import { calculateCompleteness } from "@/lib/profile/completeness";
import type { IntakeAnswers } from "@/lib/intake/questions";

interface ProfileState {
  profile: PersonProfile;
  completeness: CompletenessScores;
  tensions: string[];
  intakeCompleted: boolean;
  intakeAnswers: IntakeAnswers | null;
  lastReportContent: string;

  updateProfile: (profile: PersonProfile) => void;
  recalculateCompleteness: () => void;
  addTension: (tension: string) => void;
  applyIntakeData: (answers: IntakeAnswers) => void;
  setLastReportContent: (content: string) => void;
  resetProfile: () => void;
}

const emptyProfile = createEmptyProfile();
const emptyCompleteness: CompletenessScores = {
  overall: 0,
  domains: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 },
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      profile: emptyProfile,
      completeness: emptyCompleteness,
      tensions: [],
      intakeCompleted: false,
      intakeAnswers: null,
      lastReportContent: "",

      updateProfile: (profile) => {
        const completeness = calculateCompleteness(profile);
        set({ profile, completeness });
      },

      recalculateCompleteness: () => {
        const { profile } = get();
        const completeness = calculateCompleteness(profile);
        set({ completeness });
      },

      addTension: (tension) => {
        set((state) => ({
          tensions: state.tensions.includes(tension)
            ? state.tensions
            : [...state.tensions, tension],
        }));
      },

      applyIntakeData: (answers) => {
        const { profile } = get();
        const updated = structuredClone(profile);

        // 维度映射表：intake question id → profile dimension id + value
        const dimensionMap: Record<string, { dimId: string; getValue: (v: string | string[]) => string }> = {
          age_range: { dimId: "E1.1", getValue: (v) => `${v}岁` },
          city_tier: { dimId: "A5.2", getValue: (v) => String(v) },
          city_name: { dimId: "A5.2", getValue: (v) => String(v) },
          education_level: { dimId: "A1.1", getValue: (v) => String(v) },
          major: { dimId: "A1.3", getValue: (v) => String(v) },
          career_status: { dimId: "A2.1", getValue: (v) => String(v) },
        };

        for (const [qId, mapping] of Object.entries(dimensionMap)) {
          const answer = answers[qId];
          if (!answer || (typeof answer === "string" && answer.trim() === "")) continue;

          const domainKey = mapping.dimId.charAt(0) as DomainKey;
          const domain = updated.domains[domainKey];
          if (!domain) continue;

          const dim = domain.dimensions.find((d) => d.id === mapping.dimId);
          if (!dim) continue;

          // city_name 补充到 city_tier
          if (qId === "city_name" && answers.city_tier) {
            dim.value = `${answers.city_tier} - ${answer}`;
          } else if (qId === "city_tier" && !answers.city_name) {
            dim.value = mapping.getValue(answer);
          } else if (qId !== "city_name") {
            dim.value = mapping.getValue(answer);
          }
          dim.confidence = 1.0;
          dim.source = ["intake"];
        }

        updated.updatedAt = Date.now();
        const completeness = calculateCompleteness(updated);
        set({
          profile: updated,
          completeness,
          intakeCompleted: true,
          intakeAnswers: answers,
        });
      },

      setLastReportContent: (content) => {
        set({ lastReportContent: content });
      },

      resetProfile: () => {
        set({
          profile: createEmptyProfile(),
          completeness: emptyCompleteness,
          tensions: [],
          intakeCompleted: false,
          intakeAnswers: null,
          lastReportContent: "",
        });
      },
    }),
    {
      name: "user-profile",
    }
  )
);
