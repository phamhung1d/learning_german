import {
  ActivityLogItem,
  CEFRLevel,
  QuizResultRecord,
  UserProgressData,
  WordSRSState,
} from '../types';
import { getTodayDateKey, getYesterdayDateKey } from '../utils/germanText';

const STORAGE_KEY = 'deutschstart_progress_v1';

export function createDefaultProgress(): UserProgressData {
  return {
    version: 1,
    selectedLevel: 'A1',
    dailyGoalWords: 10,
    dailyGoalLessons: 2,
    streakDays: 0,
    lastActiveDate: '',
    activeDates: [],
    words: {},
    completedGrammarIds: [],
    completedListeningIds: [],
    completedMatchingIds: [],
    completedReadingIds: [],
    completedWritingIds: [],
    completedSpeakingIds: [],
    writingDrafts: {},
    quizResults: [],
    activityLog: [],
    dailyProgress: {},
  };
}

export function loadProgress(): UserProgressData {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgressData>;
    const defaults = createDefaultProgress();
    return {
      ...defaults,
      ...parsed,
      words: parsed.words && typeof parsed.words === 'object' ? parsed.words : {},
      completedGrammarIds: Array.isArray(parsed.completedGrammarIds) ? parsed.completedGrammarIds : [],
      completedListeningIds: Array.isArray(parsed.completedListeningIds) ? parsed.completedListeningIds : [],
      completedMatchingIds: Array.isArray(parsed.completedMatchingIds) ? parsed.completedMatchingIds : [],
      completedReadingIds: Array.isArray(parsed.completedReadingIds) ? parsed.completedReadingIds : [],
      completedWritingIds: Array.isArray(parsed.completedWritingIds) ? parsed.completedWritingIds : [],
      completedSpeakingIds: Array.isArray(parsed.completedSpeakingIds) ? parsed.completedSpeakingIds : [],
      writingDrafts: parsed.writingDrafts && typeof parsed.writingDrafts === 'object' ? parsed.writingDrafts : {},
      quizResults: Array.isArray(parsed.quizResults) ? parsed.quizResults : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
      activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : [],
      dailyProgress: parsed.dailyProgress && typeof parsed.dailyProgress === 'object' ? parsed.dailyProgress : {},
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(data: UserProgressData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save progress to LocalStorage:', err);
  }
}

export function touchDailyStreak(prev: UserProgressData): UserProgressData {
  const today = getTodayDateKey();
  const yesterday = getYesterdayDateKey();

  if (prev.lastActiveDate === today) {
    return prev;
  }

  let newStreak = 1;
  if (prev.lastActiveDate === yesterday) {
    newStreak = (prev.streakDays || 0) + 1;
  }

  const activeDates = prev.activeDates.includes(today)
    ? prev.activeDates
    : [...prev.activeDates.slice(-89), today];

  return {
    ...prev,
    streakDays: newStreak,
    lastActiveDate: today,
    activeDates,
  };
}

export function createInitialWordSRS(wordId: string): WordSRSState {
  return {
    wordId,
    learned: false,
    mastered: false,
    favorite: false,
    inReviewQueue: false,
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewAt: new Date().toISOString(),
  };
}

export function applySpacedRepetition(
  current: WordSRSState | undefined,
  wordId: string,
  remembered: boolean
): WordSRSState {
  const base = current ?? createInitialWordSRS(wordId);
  const now = new Date();

  if (remembered) {
    const nextReps = base.repetitions + 1;
    let nextInterval = 1;
    if (nextReps === 1) nextInterval = 1;
    else if (nextReps === 2) nextInterval = 3;
    else nextInterval = Math.max(4, Math.round(base.intervalDays * base.easeFactor));

    const nextDate = new Date(now.getTime() + nextInterval * 24 * 60 * 60 * 1000);
    return {
      ...base,
      learned: true,
      mastered: nextReps >= 2 || base.mastered,
      inReviewQueue: false,
      repetitions: nextReps,
      intervalDays: nextInterval,
      easeFactor: Math.min(3.0, base.easeFactor + 0.1),
      nextReviewAt: nextDate.toISOString(),
      lastReviewedAt: now.toISOString(),
    };
  } else {
    // Forgot -> show again today / immediately in review list
    return {
      ...base,
      learned: true,
      mastered: false,
      inReviewQueue: true,
      repetitions: 0,
      intervalDays: 0,
      easeFactor: Math.max(1.3, base.easeFactor - 0.2),
      nextReviewAt: now.toISOString(),
      lastReviewedAt: now.toISOString(),
    };
  }
}

export function isWordDueForReview(state: WordSRSState | undefined): boolean {
  if (!state) return false;
  if (state.inReviewQueue) return true;
  if (!state.learned) return false;
  const now = Date.now();
  const dueTime = new Date(state.nextReviewAt).getTime();
  return !Number.isNaN(dueTime) && dueTime <= now;
}

export function appendActivity(
  prev: UserProgressData,
  item: Omit<ActivityLogItem, 'id' | 'timestamp'>
): ActivityLogItem[] {
  const entry: ActivityLogItem = {
    ...item,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  return [entry, ...prev.activityLog].slice(0, 60);
}

export function exportProgressJson(data: UserProgressData): void {
  const payload = {
    app: 'DeutschStart',
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateKey = getTodayDateKey();
  a.href = url;
  a.download = `deutschstart-tien-do-${dateKey}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedProgressJson(rawJson: string): UserProgressData {
  const parsed = JSON.parse(rawJson);
  const candidate = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;

  if (!candidate || typeof candidate !== 'object') {
    throw new Error('File JSON không hợp lệ.');
  }

  if (
    !('words' in candidate) &&
    !('completedGrammarIds' in candidate) &&
    !('quizResults' in candidate)
  ) {
    throw new Error('File JSON không đúng định dạng dữ liệu học tập của DeutschStart.');
  }

  const defaults = createDefaultProgress();
  const selectedLevel: CEFRLevel = candidate.selectedLevel === 'A2' ? 'A2' : 'A1';

  return {
    ...defaults,
    ...candidate,
    selectedLevel,
    words: candidate.words && typeof candidate.words === 'object' ? candidate.words : {},
    completedGrammarIds: Array.isArray(candidate.completedGrammarIds) ? candidate.completedGrammarIds : [],
    completedListeningIds: Array.isArray(candidate.completedListeningIds) ? candidate.completedListeningIds : [],
    completedMatchingIds: Array.isArray(candidate.completedMatchingIds) ? candidate.completedMatchingIds : [],
    completedReadingIds: Array.isArray(candidate.completedReadingIds) ? candidate.completedReadingIds : [],
    completedWritingIds: Array.isArray(candidate.completedWritingIds) ? candidate.completedWritingIds : [],
    completedSpeakingIds: Array.isArray(candidate.completedSpeakingIds) ? candidate.completedSpeakingIds : [],
    writingDrafts: candidate.writingDrafts && typeof candidate.writingDrafts === 'object' ? candidate.writingDrafts : {},
    quizResults: Array.isArray(candidate.quizResults) ? (candidate.quizResults as QuizResultRecord[]) : [],
    activityLog: Array.isArray(candidate.activityLog) ? candidate.activityLog : [],
    activeDates: Array.isArray(candidate.activeDates) ? candidate.activeDates : [],
    dailyProgress: candidate.dailyProgress && typeof candidate.dailyProgress === 'object' ? candidate.dailyProgress : {},
  };
}

export function clearStoredProgress(): UserProgressData {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return createDefaultProgress();
}
