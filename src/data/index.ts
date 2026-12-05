import topicsJson from './topics.json';
import vocabA1Json from './vocab-a1.json';
import vocabA2Json from './vocab-a2.json';
import grammarJson from './grammar.json';
import listeningJson from './listening.json';
import matchingJson from './matching.json';
import readingJson from './reading.json';
import writingJson from './writing.json';
import quizzesJson from './quizzes.json';

import {
  GrammarLesson,
  ListeningLesson,
  MatchingExercise,
  QuizPack,
  QuizQuestion,
  ReadingPassage,
  TopicInfo,
  VocabWord,
  WritingExercise,
} from '../types';

export const TOPICS: TopicInfo[] = topicsJson as TopicInfo[];

export const VOCABULARY_A1: VocabWord[] = vocabA1Json as VocabWord[];
export const VOCABULARY_A2: VocabWord[] = vocabA2Json as VocabWord[];
export const VOCABULARY: VocabWord[] = [...VOCABULARY_A1, ...VOCABULARY_A2];

export const GRAMMAR_LESSONS: GrammarLesson[] = grammarJson as GrammarLesson[];
export const LISTENING_LESSONS: ListeningLesson[] = listeningJson as ListeningLesson[];
export const MATCHING_EXERCISES: MatchingExercise[] = matchingJson as MatchingExercise[];
export const READING_PASSAGES: ReadingPassage[] = readingJson as ReadingPassage[];
export const WRITING_EXERCISES: WritingExercise[] = writingJson as WritingExercise[];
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

  const questions: QuizQuestion[] = words.map((word, idx) => {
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

    // Standard meaning question
    const distractors = [...sameLevelPool]
      .sort((a, b) => {
        const hashA = (a.id.charCodeAt(a.id.length - 1) + idx * 7) % 19;
        const hashB = (b.id.charCodeAt(b.id.length - 1) + idx * 7) % 19;
        return hashA - hashB;
      })
      .slice(0, 3)
      .map((d) => d.vietnamese);

    const rawOptions = [word.vietnamese, ...distractors];
    // Deterministic rotation based on idx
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
    description: `Kiểm tra nhanh toàn bộ từ vựng và mạo từ thuộc chủ đề ${topic.nameDe} (${topic.level}).`,
    durationMinutes: 8,
    questions,
  };
}
