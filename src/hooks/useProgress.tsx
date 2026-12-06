import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ActivityLogItem,
  CEFRLevel,
  QuizCategory,
  UserProgressData,
} from '../types';
import {
  appendActivity,
  applySpacedRepetition,
  clearStoredProgress,
  createInitialWordSRS,
  exportProgressJson,
  isWordDueForReview,
  loadProgress,
  parseImportedProgressJson,
  saveProgress,
  touchDailyStreak,
} from '../services/storageService';
import { getTodayDateKey } from '../utils/germanText';

interface ProgressContextValue {
  progress: UserProgressData;
  setSelectedLevel: (level: CEFRLevel) => void;
  setDailyGoals: (words: number, lessons: number) => void;
  toggleWordFavorite: (wordId: string) => void;
  toggleWordMastered: (wordId: string, wordLabel?: string) => void;
  toggleWordReviewQueue: (wordId: string) => void;
  reviewFlashcard: (wordId: string, remembered: boolean, wordLabel?: string) => void;
  markModuleCompleted: (
    moduleType: 'grammar' | 'listening' | 'matching' | 'reading' | 'writing' | 'speaking',
    id: string,
    title: string,
    path: string,
    scoreInfo?: string
  ) => void;
  saveWritingDraft: (exerciseId: string, text: string) => void;
  recordQuizResult: (params: {
    quizId: string;
    quizTitle: string;
    category: QuizCategory;
    level: CEFRLevel;
    score: number;
    total: number;
  }) => void;
  setLastVisitedLesson: (title: string, category: string, path: string) => void;
  getDueReviewWordIds: () => string[];
  exportBackup: () => void;
  importBackup: (rawJson: string) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<UserProgressData>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const bumpTodayMetric = (
    prev: UserProgressData,
    field: 'wordsLearned' | 'lessonsCompleted' | 'reviewsDone',
    delta = 1
  ): UserProgressData['dailyProgress'] => {
    const today = getTodayDateKey();
    const existing = prev.dailyProgress[today] ?? {
      wordsLearned: 0,
      lessonsCompleted: 0,
      reviewsDone: 0,
    };
    return {
      ...prev.dailyProgress,
      [today]: {
        ...existing,
        [field]: existing[field] + delta,
      },
    };
  };

  const setSelectedLevel = useCallback((level: CEFRLevel) => {
    setProgress((prev) => ({ ...prev, selectedLevel: level }));
  }, []);

  const setDailyGoals = useCallback((words: number, lessons: number) => {
    setProgress((prev) => ({
      ...prev,
      dailyGoalWords: Math.max(3, Math.min(100, words)),
      dailyGoalLessons: Math.max(1, Math.min(20, lessons)),
    }));
  }, []);

  const toggleWordFavorite = useCallback((wordId: string) => {
    setProgress((prev) => {
      const existing = prev.words[wordId] ?? createInitialWordSRS(wordId);
      return {
        ...prev,
        words: {
          ...prev.words,
          [wordId]: {
            ...existing,
            favorite: !existing.favorite,
          },
        },
      };
    });
  }, []);

  const toggleWordMastered = useCallback((wordId: string, wordLabel?: string) => {
    setProgress((prev) => {
      const touched = touchDailyStreak(prev);
      const existing = touched.words[wordId] ?? createInitialWordSRS(wordId);
      const nextMastered = !existing.mastered;
      const newlyLearned = !existing.learned;

      const nextReviewDate = new Date(
        Date.now() + (nextMastered ? 7 : 0) * 24 * 60 * 60 * 1000
      ).toISOString();

      return {
        ...touched,
        words: {
          ...touched.words,
          [wordId]: {
            ...existing,
            learned: true,
            mastered: nextMastered,
            inReviewQueue: !nextMastered ? existing.inReviewQueue : false,
            intervalDays: nextMastered ? Math.max(7, existing.intervalDays) : 1,
            nextReviewAt: nextReviewDate,
            lastReviewedAt: new Date().toISOString(),
          },
        },
        dailyProgress: newlyLearned
          ? bumpTodayMetric(touched, 'wordsLearned', 1)
          : touched.dailyProgress,
        activityLog: wordLabel
          ? appendActivity(touched, {
              type: 'vocab',
              title: `${nextMastered ? 'Đã thuộc từ' : 'Đánh dấu học lại'}: ${wordLabel}`,
              path: '/tu-vung',
            })
          : touched.activityLog,
      };
    });
  }, []);

  const toggleWordReviewQueue = useCallback((wordId: string) => {
    setProgress((prev) => {
      const existing = prev.words[wordId] ?? createInitialWordSRS(wordId);
      const nextQueue = !existing.inReviewQueue;
      return {
        ...prev,
        words: {
          ...prev.words,
          [wordId]: {
            ...existing,
            learned: true,
            inReviewQueue: nextQueue,
            nextReviewAt: nextQueue ? new Date().toISOString() : existing.nextReviewAt,
          },
        },
      };
    });
  }, []);

  const reviewFlashcard = useCallback(
    (wordId: string, remembered: boolean, wordLabel?: string) => {
      setProgress((prev) => {
        const touched = touchDailyStreak(prev);
        const existing = touched.words[wordId];
        const newlyLearned = !existing || !existing.learned;
        const updatedWord = applySpacedRepetition(existing, wordId, remembered);

        let nextDaily = bumpTodayMetric(touched, 'reviewsDone', 1);
        if (newlyLearned) {
          const today = getTodayDateKey();
          nextDaily = {
            ...nextDaily,
            [today]: {
              ...nextDaily[today],
              wordsLearned: nextDaily[today].wordsLearned + 1,
            },
          };
        }

        return {
          ...touched,
          words: {
            ...touched.words,
            [wordId]: updatedWord,
          },
          dailyProgress: nextDaily,
          activityLog: wordLabel
            ? appendActivity(touched, {
                type: 'flashcard',
                title: `Ôn thẻ Flashcard: ${wordLabel}`,
                path: '/flashcard',
                scoreInfo: remembered ? 'Đã nhớ' : 'Cần ôn lại',
              })
            : touched.activityLog,
        };
      });
    },
    []
  );

  const markModuleCompleted = useCallback(
    (
      moduleType: 'grammar' | 'listening' | 'matching' | 'reading' | 'writing' | 'speaking',
      id: string,
      title: string,
      path: string,
      scoreInfo?: string
    ) => {
      setProgress((prev) => {
        const touched = touchDailyStreak(prev);
        const mapField: Record<typeof moduleType, keyof UserProgressData> = {
          grammar: 'completedGrammarIds',
          listening: 'completedListeningIds',
          matching: 'completedMatchingIds',
          reading: 'completedReadingIds',
          writing: 'completedWritingIds',
          speaking: 'completedSpeakingIds',
        };
        const field = mapField[moduleType];
        const currentIds = touched[field] as string[];
        const alreadyDone = currentIds.includes(id);
        const updatedIds = alreadyDone ? currentIds : [...currentIds, id];

        const logType: ActivityLogItem['type'] = moduleType;

        return {
          ...touched,
          [field]: updatedIds,
          dailyProgress: !alreadyDone
            ? bumpTodayMetric(touched, 'lessonsCompleted', 1)
            : touched.dailyProgress,
          lastLesson: {
            title,
            category: moduleType,
            path,
            updatedAt: new Date().toISOString(),
          },
          activityLog: appendActivity(touched, {
            type: logType,
            title,
            path,
            scoreInfo,
          }),
        };
      });
    },
    []
  );

  const saveWritingDraft = useCallback((exerciseId: string, text: string) => {
    setProgress((prev) => ({
      ...prev,
      writingDrafts: {
        ...prev.writingDrafts,
        [exerciseId]: {
          text,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  }, []);

  const recordQuizResult = useCallback(
    (params: {
      quizId: string;
      quizTitle: string;
      category: QuizCategory;
      level: CEFRLevel;
      score: number;
      total: number;
    }) => {
      setProgress((prev) => {
        const touched = touchDailyStreak(prev);
        const percentage = Math.round((params.score / Math.max(1, params.total)) * 100);
        const entry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          quizId: params.quizId,
          quizTitle: params.quizTitle,
          category: params.category,
          level: params.level,
          score: params.score,
          total: params.total,
          percentage,
          completedAt: new Date().toISOString(),
        };

        return {
          ...touched,
          quizResults: [entry, ...touched.quizResults].slice(0, 100),
          dailyProgress: bumpTodayMetric(touched, 'lessonsCompleted', 1),
          lastLesson: {
            title: params.quizTitle,
            category: 'quiz',
            path: '/kiem-tra',
            updatedAt: new Date().toISOString(),
          },
          activityLog: appendActivity(touched, {
            type: 'quiz',
            title: `Kiểm tra: ${params.quizTitle}`,
            path: '/kiem-tra',
            scoreInfo: `${params.score}/${params.total} (${percentage}%)`,
          }),
        };
      });
    },
    []
  );

  const setLastVisitedLesson = useCallback(
    (title: string, category: string, path: string) => {
      setProgress((prev) => ({
        ...prev,
        lastLesson: {
          title,
          category,
          path,
          updatedAt: new Date().toISOString(),
        },
      }));
    },
    []
  );

  const getDueReviewWordIds = useCallback(() => {
    return Object.values(progress.words)
      .filter((w) => isWordDueForReview(w))
      .map((w) => w.wordId);
  }, [progress.words]);

  const exportBackup = useCallback(() => {
    exportProgressJson(progress);
  }, [progress]);

  const importBackup = useCallback((rawJson: string) => {
    const imported = parseImportedProgressJson(rawJson);
    setProgress(imported);
    saveProgress(imported);
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = clearStoredProgress();
    setProgress(fresh);
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        setSelectedLevel,
        setDailyGoals,
        toggleWordFavorite,
        toggleWordMastered,
        toggleWordReviewQueue,
        reviewFlashcard,
        markModuleCompleted,
        saveWritingDraft,
        recordQuizResult,
        setLastVisitedLesson,
        getDueReviewWordIds,
        exportBackup,
        importBackup,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return ctx;
}
