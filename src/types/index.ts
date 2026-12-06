export type CEFRLevel = 'A1' | 'A2';

export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'phrase'
  | 'pronoun'
  | 'preposition'
  | 'numeral';

export type GenderArticle = 'der' | 'die' | 'das';

export interface VerbConjugation {
  ich: string;
  du: string;
  erSieEs: string;
  wir: string;
  ihr: string;
  sieSie: string;
}

export interface TopicInfo {
  id: string;
  level: CEFRLevel;
  order: number;
  nameDe: string;
  nameVi: string;
  description: string;
  icon: string;
}

export interface VocabWord {
  id: string;
  german: string;
  vietnamese: string;
  level: CEFRLevel;
  topicId: string;
  partOfSpeech: PartOfSpeech;
  article?: GenderArticle;
  plural?: string;
  pronunciation: string;
  exampleDe: string;
  exampleVi: string;
  relatedWords?: string[];
  infinitive?: string;
  conjugation?: VerbConjugation;
  antonym?: string;
  emoji?: string;
}

export interface WordSRSState {
  wordId: string;
  learned: boolean;
  mastered: boolean;
  favorite: boolean;
  inReviewQueue: boolean;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt?: string;
}

export interface GrammarExerciseQuestion {
  id: string;
  kind?: 'mcq' | 'fill_blank';
  question: string;
  options: string[];
  correctIndex: number;
  correctText?: string;
  acceptableAnswers?: string[];
  hint?: string;
  explanation: string;
}

export interface GrammarLesson {
  id: string;
  level: CEFRLevel;
  order: number;
  titleDe: string;
  titleVi: string;
  summary: string;
  explanation: string[];
  formulas: {
    label: string;
    pattern: string;
    note?: string;
  }[];
  examples: {
    de: string;
    vi: string;
    note?: string;
  }[];
  commonMistakes: {
    wrong: string;
    right: string;
    reason: string;
  }[];
  exercises: GrammarExerciseQuestion[];
}

export type ListeningExerciseType =
  | 'word_meaning'
  | 'sentence_choice'
  | 'dialogue'
  | 'fill_blank'
  | 'info_detail'
  | 'true_false';

export interface ListeningAudioSegment {
  speaker?: string;
  textDe: string;
  textVi: string;
}

export interface ListeningQuestion {
  id: string;
  kind: 'mcq' | 'true_false' | 'fill_blank';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  explanation: string;
}

export interface ListeningLesson {
  id: string;
  level: CEFRLevel;
  type: ListeningExerciseType;
  typeLabel: string;
  title: string;
  situationVi: string;
  audioSegments: ListeningAudioSegment[];
  questions: ListeningQuestion[];
}

export type MatchingCategory =
  | 'word_meaning'
  | 'word_image'
  | 'noun_article'
  | 'qa_pair'
  | 'verb_conjugation'
  | 'antonym';

export interface MatchingPair {
  id: string;
  left: string;
  leftSub?: string;
  right: string;
  rightVisual?: string;
  explanation: string;
}

export interface MatchingExercise {
  id: string;
  level: CEFRLevel;
  category: MatchingCategory;
  categoryLabel: string;
  title: string;
  instruction: string;
  pairs: MatchingPair[];
}

export type ReadingFormat =
  | 'article'
  | 'email'
  | 'message'
  | 'notice'
  | 'ad'
  | 'menu'
  | 'schedule'
  | 'story';

export interface ReadingPassage {
  id: string;
  level: CEFRLevel;
  theme: string;
  format: ReadingFormat;
  titleDe: string;
  titleVi: string;
  contentDe: string[];
  translationVi: string[];
  newWords: {
    word: string;
    meaning: string;
    note?: string;
  }[];
  questions: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export type WritingExerciseType = 'fill_blank' | 'word_order' | 'guided_writing' | 'translation';

export interface WritingTranslationItem {
  id: string;
  sentenceVi: string;
  answerDe: string;
  acceptableAnswers?: string[];
  hint: string;
  explanation: string;
}

export interface SpeakingLine {
  id: string;
  contextSpeakerPromptDe?: string;
  contextSpeakerPromptVi?: string;
  de: string;
  ipa: string;
  vi: string;
  tip: string;
}

export interface SpeakingLesson {
  id: string;
  level: CEFRLevel;
  topic: string;
  title: string;
  description: string;
  lines: SpeakingLine[];
}

export interface WritingFillItem {
  id: string;
  sentenceBefore: string;
  sentenceAfter: string;
  answer: string;
  acceptableAnswers?: string[];
  hint: string;
  explanation: string;
}

export interface WritingScrambleItem {
  id: string;
  words: string[];
  answer: string;
  acceptableAnswers?: string[];
  translationVi: string;
  explanation: string;
}

export interface WritingExercise {
  id: string;
  level: CEFRLevel;
  type: WritingExerciseType;
  categoryLabel: string;
  title: string;
  promptVi: string;
  promptDe?: string;
  bulletPoints?: string[];
  vocabHints: { de: string; vi: string }[];
  fillItems?: WritingFillItem[];
  scrambleItems?: WritingScrambleItem[];
  translationItems?: WritingTranslationItem[];
  checklist?: string[];
  sampleAnswerDe?: string;
  sampleAnswerVi?: string;
}

export type QuizCategory =
  | 'vocabulary'
  | 'grammar'
  | 'listening'
  | 'reading'
  | 'comprehensive_a1'
  | 'comprehensive_a2';

export interface QuizQuestion {
  id: string;
  question: string;
  audioTextDe?: string;
  passageSnippetDe?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizPack {
  id: string;
  level: CEFRLevel;
  category: QuizCategory;
  categoryLabel: string;
  topicId?: string;
  title: string;
  description: string;
  durationMinutes: number;
  questions: QuizQuestion[];
}

export interface QuizResultRecord {
  id: string;
  quizId: string;
  quizTitle: string;
  category: QuizCategory;
  level: CEFRLevel;
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
}

export interface ActivityLogItem {
  id: string;
  type:
    | 'vocab'
    | 'flashcard'
    | 'grammar'
    | 'listening'
    | 'matching'
    | 'reading'
    | 'writing'
    | 'speaking'
    | 'quiz';
  title: string;
  path: string;
  scoreInfo?: string;
  timestamp: string;
}

export interface DailyProgressItem {
  wordsLearned: number;
  lessonsCompleted: number;
  reviewsDone: number;
}

export interface UserProgressData {
  version: number;
  selectedLevel: CEFRLevel;
  dailyGoalWords: number;
  dailyGoalLessons: number;
  streakDays: number;
  lastActiveDate: string;
  activeDates: string[];
  words: Record<string, WordSRSState>;
  completedGrammarIds: string[];
  completedListeningIds: string[];
  completedMatchingIds: string[];
  completedReadingIds: string[];
  completedWritingIds: string[];
  completedSpeakingIds: string[];
  writingDrafts: Record<string, { text: string; updatedAt: string }>;
  quizResults: QuizResultRecord[];
  activityLog: ActivityLogItem[];
  lastLesson?: {
    title: string;
    category: string;
    path: string;
    updatedAt: string;
  };
  dailyProgress: Record<string, DailyProgressItem>;
}
