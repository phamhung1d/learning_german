export function normalizeGermanAnswer(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/g, '')
    .toLowerCase();
}

export function isGermanAnswerMatch(
  userInput: string,
  correctAnswer: string,
  acceptableAnswers?: string[]
): boolean {
  const normUser = normalizeGermanAnswer(userInput);
  if (!normUser) return false;
  const candidates = [correctAnswer, ...(acceptableAnswers || [])];
  return candidates.some((cand) => normalizeGermanAnswer(cand) === normUser);
}

export function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const GERMAN_SPECIAL_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];
