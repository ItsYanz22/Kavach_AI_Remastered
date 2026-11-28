/**
 * Kavach AI Remastered - Learning Hub & Defense Academy
 * Phase 4 / F6 — Interactive defense modules with on-device quiz generation.
 */

import React, { useState } from "react";
import { runTask } from "@/ai/router";
import { LearningQuizResult, QuizQuestion } from "@/ai/types";
import { recordLessonProgress, updateUserXP } from "@/lib/firestore";
import { XP_AWARDS } from "@/lib/xpEngine";
import { useAuth } from "@/auth/AuthContext";
import { aiStateActions } from "@/features/motion/aiStateStore";
import {
  BookGlyph,
  ShieldGlyph,
  CheckGlyph,
  CpuGlyph,
  ArrowRightGlyph,
  InfoGlyph,
} from "@/components/kavach/Glyphs";
import { LESSON_MODULES as MODULES_DATA, LessonModule } from "@/data/lessons";

export default function LearningModulesPage() {
  const { user, refreshProfile } = useAuth();
  const [activeModule, setActiveModule] = useState<LessonModule | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);

  const handleOpenModule = (mod: LessonModule) => {
    setActiveModule(mod);
    setQuizQuestions(mod.offlineQuestions);
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const handleGenerateOnDeviceQuiz = async () => {
    if (!activeModule) return;
    setIsGeneratingQuiz(true);
    aiStateActions.setAnalysing();

    try {
      const result = await runTask<LearningQuizResult>("learningQuiz", {
        moduleId: activeModule.id,
        lessonText: activeModule.summary,
      });

      if (result.data.questions?.length > 0) {
        setQuizQuestions(result.data.questions);
      }
    } catch (err) {
      console.warn("[Learning] On-device quiz fallback to offline curated questions:", err);
      setQuizQuestions(activeModule.offlineQuestions);
    } finally {
      setIsGeneratingQuiz(false);
      aiStateActions.setIdle();
    }
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    if (!activeModule) return;
    setQuizSubmitted(true);

    let correctCount = 0;
    quizQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    });

    const score = Math.round((correctCount / quizQuestions.length) * 100);

    // Save lesson progress and award XP
    if (user?.uid) {
      recordLessonProgress(user.uid, activeModule.id, score).catch((err) =>
        console.warn("[Firestore] Lesson progress sync skipped:", err)
      );

      const xpEarned = XP_AWARDS.LESSON_COMPLETED + correctCount * XP_AWARDS.QUIZ_CORRECT_ANSWER;
      updateUserXP(user.uid, xpEarned).then(() => {
        refreshProfile().catch(() => {});
      }).catch(() => {});
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* 1. Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <BookGlyph size={22} className="text-[var(--signal)]" weight="bold" />
          <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--signal)" }}>
            Tactical Defense Academy
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
          Cyber Threat Curriculum
        </h1>
        <p className="text-sm max-w-2xl leading-relaxed" style={{ color: "var(--text-2)" }}>
          Master the psychological patterns of social engineering. Learn the key indicators, test your reflexes with on-device quizzes, and build permanent defense habits.
        </p>
      </div>

      {/* 2. Module Grid or Active Lesson */}
      {!activeModule ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {MODULES_DATA.map((mod) => (
            <div
              key={mod.id}
              className="rounded-card border p-5 flex flex-col justify-between space-y-4"
              style={{
                backgroundColor: "var(--ink-1)",
                borderColor: "var(--line)",
              }}
            >
              <div className="space-y-2">
                <span className="text-xs font-mono" style={{ color: "var(--signal)" }}>
                  {mod.category}
                </span>
                <h3 className="text-base font-semibold leading-snug" style={{ color: "var(--text-1)" }}>
                  {mod.title}
                </h3>
                <p className="text-xs leading-relaxed line-clamp-3" style={{ color: "var(--text-2)" }}>
                  {mod.summary}
                </p>
              </div>

              <button
                onClick={() => handleOpenModule(mod)}
                className="w-full py-2.5 rounded-control text-xs font-mono font-medium flex items-center justify-center gap-2 border transition-colors cursor-pointer"
                style={{
                  backgroundColor: "var(--ink-2)",
                  borderColor: "var(--line-strong)",
                  color: "var(--text-1)",
                }}
              >
                <span>Read Lesson & Quiz</span>
                <ArrowRightGlyph size={14} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Back button */}
          <button
            onClick={() => setActiveModule(null)}
            className="text-xs font-mono flex items-center gap-2 px-3 py-1.5 rounded-control border"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line)",
              color: "var(--text-2)",
            }}
          >
            <span>&lt; Back to Modules</span>
          </button>

          {/* Lesson Card */}
          <div
            className="rounded-card border p-6 space-y-6"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line-strong)",
            }}
          >
            <div className="space-y-2 border-b pb-4" style={{ borderColor: "var(--line)" }}>
              <span className="text-xs font-mono uppercase tracking-wider" style={{ color: "var(--signal)" }}>
                {activeModule.category}
              </span>
              <h2 className="text-xl font-semibold" style={{ color: "var(--text-1)" }}>
                {activeModule.title}
              </h2>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
              {activeModule.summary}
            </p>

            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
                Core Defense Tactics
              </span>
              <ul className="space-y-2 text-xs" style={{ color: "var(--text-1)" }}>
                {activeModule.keyTactics.map((tactic, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[var(--signal)] font-mono font-bold">&gt;</span>
                    <span>{tactic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Dynamic Quiz Card */}
          <div
            className="rounded-card border p-6 space-y-6"
            style={{
              backgroundColor: "var(--ink-1)",
              borderColor: "var(--line)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--line)" }}>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider block" style={{ color: "var(--text-3)" }}>
                  Tactical Verification Quiz
                </span>
                <h3 className="text-base font-semibold" style={{ color: "var(--text-1)" }}>
                  Test Your Knowledge (+50 XP)
                </h3>
              </div>

              <button
                onClick={handleGenerateOnDeviceQuiz}
                disabled={isGeneratingQuiz}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-control text-xs font-mono border"
                style={{
                  backgroundColor: "var(--signal-dim)",
                  borderColor: "var(--signal-border)",
                  color: "var(--signal)",
                }}
              >
                <CpuGlyph size={14} weight="bold" />
                <span>{isGeneratingQuiz ? "Generating Nano Quiz..." : "Regenerate with On-Device AI"}</span>
              </button>
            </div>

            {/* Questions List */}
            <div className="space-y-6">
              {quizQuestions.map((q, qIdx) => (
                <div key={q.id || qIdx} className="space-y-3">
                  <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
                    QUESTION {qIdx + 1} OF {quizQuestions.length}
                  </span>
                  <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>
                    {q.question}
                  </p>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedAnswers[q.id] === optIdx;
                      const isCorrect = q.correctIndex === optIdx;

                      let optBg = "var(--ink-2)";
                      let optBorder = "var(--line)";
                      let optColor = "var(--text-2)";

                      if (isSelected) {
                        optBorder = "var(--signal-border)";
                        optColor = "var(--signal)";
                      }
                      if (quizSubmitted) {
                        if (isCorrect) {
                          optBg = "var(--safe-dim)";
                          optBorder = "var(--safe-border)";
                          optColor = "var(--safe)";
                        } else if (isSelected && !isCorrect) {
                          optBg = "var(--threat-dim)";
                          optBorder = "var(--threat-border)";
                          optColor = "var(--threat)";
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className="w-full p-3 rounded-control text-xs text-left border transition-all flex items-center justify-between"
                          style={{
                            backgroundColor: optBg,
                            borderColor: optBorder,
                            color: optColor,
                          }}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && isCorrect && <CheckGlyph size={16} weight="bold" />}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="p-3 rounded-control text-xs border" style={{ backgroundColor: "var(--ink-2)", borderColor: "var(--line)", color: "var(--text-2)" }}>
                      <span className="font-semibold block mb-1 text-[var(--text-1)]">Explanation:</span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {!quizSubmitted ? (
              <div className="pt-4 flex justify-end">
                <button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                  className="px-5 py-2.5 rounded-control text-xs font-mono font-semibold transition-all disabled:opacity-40"
                  style={{
                    backgroundColor: "var(--signal)",
                    color: "var(--ink-0)",
                  }}
                >
                  Submit Quiz & Claim XP
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-control border text-xs font-mono flex items-center justify-between" style={{ backgroundColor: "var(--safe-dim)", borderColor: "var(--safe-border)", color: "var(--safe)" }}>
                <span>PASS — Quiz Evaluated. Progress and XP recorded.</span>
                <button
                  onClick={() => setActiveModule(null)}
                  className="px-3 py-1 rounded text-xs font-mono border"
                  style={{ backgroundColor: "var(--ink-1)", borderColor: "var(--safe)", color: "var(--safe)" }}
                >
                  Finish Lesson
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
