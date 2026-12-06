import topicsJson from './topics.json';
import vocabA1Json from './vocab-a1.json';
import vocabA2Json from './vocab-a2.json';
import vocabLinie1Part1Json from './vocab-linie1-part1.json';
import vocabLinie1Part2Json from './vocab-linie1-part2.json';
import vocabEverydayExtraJson from './vocab-everyday-extra.json';
import grammarJson from './grammar.json';
import grammarExtraA1Json from './grammar-extra-a1.json';
import grammarExtraA2Json from './grammar-extra-a2.json';
import listeningJson from './listening.json';
import matchingJson from './matching.json';
import readingJson from './reading.json';
import writingJson from './writing.json';
import writingTranslateJson from './writing-translate.json';
import speakingJson from './speaking.json';
import quizzesJson from './quizzes.json';

import {
  GrammarExerciseQuestion,
  GrammarLesson,
  ListeningLesson,
  MatchingExercise,
  QuizPack,
  QuizQuestion,
  ReadingPassage,
  SpeakingLesson,
  TopicInfo,
  VocabWord,
  WritingExercise,
} from '../types';

export const TOPICS: TopicInfo[] = topicsJson as TopicInfo[];

function deduplicateWords(words: VocabWord[]): VocabWord[] {
  const seen = new Set<string>();
  return words.filter((w) => {
    const key = `${w.level}:${w.german.trim().toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const everydayWords = vocabEverydayExtraJson as VocabWord[];
const everydayA1 = everydayWords.filter((w) => w.level === 'A1');
const everydayA2 = everydayWords.filter((w) => w.level === 'A2');

export const VOCABULARY_A1: VocabWord[] = deduplicateWords([
  ...(vocabA1Json as VocabWord[]),
  ...(vocabLinie1Part1Json as VocabWord[]),
  ...(vocabLinie1Part2Json as VocabWord[]),
  ...everydayA1,
]);
export const VOCABULARY_A2: VocabWord[] = deduplicateWords([
  ...(vocabA2Json as VocabWord[]),
  ...everydayA2,
]);
export const VOCABULARY: VocabWord[] = [...VOCABULARY_A1, ...VOCABULARY_A2];

const extraGrammarMap: Record<string, GrammarExerciseQuestion[]> = {
  ...(grammarExtraA1Json as Record<string, GrammarExerciseQuestion[]>),
  ...(grammarExtraA2Json as Record<string, GrammarExerciseQuestion[]>),
};

export const GRAMMAR_LESSONS: GrammarLesson[] = (grammarJson as GrammarLesson[]).map(
  (lesson) => ({
    ...lesson,
    exercises: [...lesson.exercises, ...(extraGrammarMap[lesson.id] || [])],
  })
);

export const LISTENING_LESSONS: ListeningLesson[] = listeningJson as ListeningLesson[];
export const MATCHING_EXERCISES: MatchingExercise[] = matchingJson as MatchingExercise[];
export const READING_PASSAGES: ReadingPassage[] = readingJson as ReadingPassage[];
export const WRITING_EXERCISES: WritingExercise[] = [
  ...(writingJson as WritingExercise[]),
  ...(writingTranslateJson as WritingExercise[]),
];
export const SPEAKING_LESSONS: SpeakingLesson[] = speakingJson as SpeakingLesson[];
export const QUIZ_PACKS: QuizPack[] = quizzesJson as QuizPack[];

export function getTopicById(topicId: string): TopicInfo | undefined {
  return TOPICS.find((t) => t.id === topicId);
}

export function getWordsByTopic(topicId: string): VocabWord[] {
  return VOCABULARY.filter((w) => w.topicId === topicId);
}

export function formatGermanDisplayWord(word: VocabWord): string {
  if (word.partOfSpeech === 'noun' && word.article) {
    return `${word.article} ${word.german}`;
  }
  return word.german;
}

export function generateTopicVocabQuiz(topicId: string): QuizPack | null {
  const topic = getTopicById(topicId);
  const words = getWordsByTopic(topicId);
  if (!topic || words.length < 4) return null;

  const sameLevelPool = VOCABULARY.filter(
    (w) => w.level === topic.level && w.topicId !== topicId
  );

  // Pick up to 15 words if topic is large (e.g., with Linie 1 + everyday additions)
  const selectedWords = words.slice(0, 15);

  const questions: QuizQuestion[] = selectedWords.map((word, idx) => {
    const askArticle = word.partOfSpeech === 'noun' && word.article && idx % 3 === 1;

    if (askArticle && word.article) {
      const articles: ('der' | 'die' | 'das')[] = ['der', 'die', 'das'];
      const correctIdx = articles.indexOf(word.article);
      return {
        id: `dyn-${topicId}-q${idx + 1}`,
        question: `Chọn mạo từ đúng cho danh từ: "___ ${word.german}" (${word.vietnamese})`,
        options: ['der', 'die', 'das', 'không dùng mạo từ'],
        correctIndex: correctIdx,
        explanation: `"${word.article} ${word.german}" có nghĩa là "${word.vietnamese}" (Số nhiều: ${word.plural || '—'}). Ví dụ: ${word.exampleDe}`,
      };
    }

    const distractors = [...sameLevelPool]
      .sort((a, b) => {
        const hashA = (a.id.charCodeAt(a.id.length - 1) + idx * 7) % 19;
        const hashB = (b.id.charCodeAt(b.id.length - 1) + idx * 7) % 19;
        return hashA - hashB;
      })
      .slice(0, 3)
      .map((d) => d.vietnamese);

    const rawOptions = [word.vietnamese, ...distractors];
    const shift = idx % 4;
    const rotated = rawOptions.map((_, i) => rawOptions[(i + 4 - shift) % 4]);
    const correctIndex = rotated.indexOf(word.vietnamese);

    return {
      id: `dyn-${topicId}-q${idx + 1}`,
      question: `Từ tiếng Đức "${formatGermanDisplayWord(word)}" có nghĩa tiếng Việt là gì?`,
      audioTextDe: formatGermanDisplayWord(word),
      options: rotated,
      correctIndex,
      explanation: `"${formatGermanDisplayWord(word)}" (${word.pronunciation}) nghĩa là "${word.vietnamese}". Ví dụ: "${word.exampleDe}" (${word.exampleVi}).`,
    };
  });

  return {
    id: `topic-quiz-${topicId}`,
    level: topic.level,
    category: 'vocabulary',
    categoryLabel: 'Từ vựng theo chủ đề',
    topicId,
    title: `Chủ đề: ${topic.nameDe} – ${topic.nameVi}`,
    description: `Kiểm tra nhanh từ vựng và mạo từ thuộc chủ đề ${topic.nameDe} (${topic.level}).`,
    durationMinutes: 10,
    questions,
  };
}
