"use client";

import { useState } from "react";
import { IntakeStep } from "./IntakeStep";
import { INTAKE_STEPS, type IntakeAnswers } from "@/lib/intake/questions";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

interface IntakeFlowProps {
  onComplete: (answers: IntakeAnswers) => void;
}

export function IntakeFlow({ onComplete }: IntakeFlowProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<IntakeAnswers>({});

  const step = INTAKE_STEPS[currentStep];
  const isLastStep = currentStep === INTAKE_STEPS.length - 1;
  const isFirstStep = currentStep === 0;
  const totalQuestions = INTAKE_STEPS.reduce((sum, s) => sum + s.questions.length, 0);
  const answeredQuestions = Object.keys(answers).filter(
    (k) => {
      const v = answers[k];
      return v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0);
    }
  ).length;
  const progressPercent = Math.round((answeredQuestions / totalQuestions) * 100);

  const handleAnswer = (questionId: string, value: string | string[]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const isStepValid = () => {
    return step.questions.every((q) => {
      if (!q.required) return true;
      const val = answers[q.id];
      if (Array.isArray(val)) return val.length > 0;
      return val !== undefined && val !== "";
    });
  };

  const handleNext = () => {
    if (isLastStep) {
      onComplete(answers);
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* 顶部进度条 */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-stone-400">
            第 {currentStep + 1} / {INTAKE_STEPS.length} 步
          </span>
          <span className="text-xs text-stone-400">
            已填 {progressPercent}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${((currentStep + 1) / INTAKE_STEPS.length) * 100}%`,
              background: "linear-gradient(90deg, #6366F1, #8B5CF6)",
            }}
          />
        </div>
      </div>

      {/* 步骤指示器 */}
      <div className="flex items-center justify-center gap-1.5 mb-8">
        {INTAKE_STEPS.map((s, i) => (
          <div
            key={s.id}
            className="h-1.5 rounded-full transition-all duration-300"
            style={{
              width: i === currentStep ? "32px" : "8px",
              background:
                i < currentStep
                  ? "#6366F1"
                  : i === currentStep
                  ? "#6366F1"
                  : "#E7E5E4",
            }}
          />
        ))}
      </div>

      {/* 步骤标题 */}
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-stone-800 mb-1">{step.title}</h2>
        <p className="text-sm text-stone-500">{step.subtitle}</p>
      </div>

      {/* 问题区域 */}
      <div
        className="bg-white rounded-2xl border border-stone-200 p-6 mb-6"
        style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
      >
        <IntakeStep step={step} answers={answers} onAnswer={handleAnswer} />
      </div>

      {/* 导航按钮 */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleBack}
          disabled={isFirstStep}
          className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-stone-500 rounded-lg hover:bg-stone-100 transition-colors disabled:opacity-0 disabled:pointer-events-none"
        >
          <ChevronLeft size={18} />
          上一步
        </button>

        <button
          onClick={handleNext}
          disabled={!isStepValid()}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-150"
          style={{
            background: isStepValid() ? "#6366F1" : "#6366F1",
            opacity: isStepValid() ? 1 : 0.4,
            cursor: isStepValid() ? "pointer" : "not-allowed",
            boxShadow: isStepValid()
              ? "0 2px 8px rgba(99,102,241,0.3)"
              : "none",
          }}
        >
          {isLastStep ? (
            <>
              <Sparkles size={18} />
              生成我的时间线
            </>
          ) : (
            <>
              下一步
              <ChevronRight size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
