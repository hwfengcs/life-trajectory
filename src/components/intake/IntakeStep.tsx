"use client";

import { SelectionCard } from "./SelectionCard";
import type { IntakeStepData, IntakeAnswers } from "@/lib/intake/questions";

interface IntakeStepProps {
  step: IntakeStepData;
  answers: IntakeAnswers;
  onAnswer: (questionId: string, value: string | string[]) => void;
}

export function IntakeStep({ step, answers, onAnswer }: IntakeStepProps) {
  return (
    <div className="space-y-8">
      {step.questions.map((question) => {
        const currentValue = answers[question.id];

        return (
          <div key={question.id}>
            <h3 className="text-base font-semibold text-stone-800 mb-1">
              {question.title}
              {question.required && (
                <span className="text-red-400 ml-1">*</span>
              )}
            </h3>
            {question.subtitle && (
              <p className="text-sm text-stone-400 mb-3">{question.subtitle}</p>
            )}

            {/* 单选卡片 */}
            {question.type === "single" && question.options && (
              <div className="flex flex-wrap gap-2.5">
                {question.options.map((option) => (
                  <SelectionCard
                    key={option.value}
                    label={option.label}
                    selected={currentValue === option.value}
                    onClick={() => onAnswer(question.id, option.value)}
                  />
                ))}
              </div>
            )}

            {/* 多选卡片 */}
            {question.type === "multi" && question.options && (
              <div className="flex flex-wrap gap-2.5">
                {question.options.map((option) => {
                  const selected = Array.isArray(currentValue)
                    ? currentValue.includes(option.value)
                    : false;
                  const currentArr = Array.isArray(currentValue)
                    ? currentValue
                    : [];

                  return (
                    <SelectionCard
                      key={option.value}
                      label={option.label}
                      selected={selected}
                      onClick={() => {
                        if (selected) {
                          onAnswer(
                            question.id,
                            currentArr.filter((v) => v !== option.value)
                          );
                        } else if (
                          !question.maxSelect ||
                          currentArr.length < question.maxSelect
                        ) {
                          onAnswer(question.id, [
                            ...currentArr,
                            option.value,
                          ]);
                        }
                      }}
                    />
                  );
                })}
              </div>
            )}

            {/* 单行文本 */}
            {question.type === "text" && (
              <input
                type="text"
                value={(currentValue as string) || ""}
                onChange={(e) => onAnswer(question.id, e.target.value)}
                placeholder={question.placeholder}
                className="w-full max-w-lg px-4 py-2.5 bg-white border border-stone-300 rounded-lg text-base text-stone-900 placeholder:text-stone-400 outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            )}

            {/* 多行文本 */}
            {question.type === "textarea" && (
              <textarea
                value={(currentValue as string) || ""}
                onChange={(e) => onAnswer(question.id, e.target.value)}
                placeholder={question.placeholder}
                rows={question.rows || 3}
                className="w-full px-4 py-3 bg-white border border-stone-300 rounded-xl text-base text-stone-900 placeholder:text-stone-400 outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-y leading-relaxed"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
