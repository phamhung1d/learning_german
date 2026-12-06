import React, { useState, useMemo, useEffect } from 'react';
import {
  Mic,
  MicOff,
  CheckCircle2,
  RotateCcw,
  MessageSquare,
  Volume2,
  Sparkles,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { CEFRLevel } from '../types';
import { SPEAKING_LESSONS } from '../data';
import { useProgress } from '../hooks/useProgress';
import { LevelBadge } from '../components/LevelBadge';
import { AudioButton } from '../components/AudioButton';
import { VoiceStatusBanner } from '../components/VoiceStatusBanner';

function tokenizeGerman(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,!?;:„“"()—–-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function evaluateSpeechMatch(target: string, spoken: string) {
  const targetWords = target.split(/\s+/).filter(Boolean);
  const spokenSet = new Set(tokenizeGerman(spoken));

  const wordResults = targetWords.map((rawWord) => {
    const clean = rawWord.toLowerCase().replace(/[.,!?;:„“"()—–-]/g, '');
    const matched = clean.length === 0 || spokenSet.has(clean);
    return { word: rawWord, matched };
  });

  const matchedCount = wordResults.filter((w) => w.matched).length;
  const score =
    targetWords.length > 0
      ? Math.round((matchedCount / targetWords.length) * 100)
      : 0;

  return { score, wordResults };
}

export const SpeakingPage: React.FC = () => {
  const { progress, markModuleCompleted, setLastVisitedLesson } = useProgress();

  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [mode, setMode] = useState<'shadowing' | 'roleplay'>('shadowing');
  const [selectedId, setSelectedId] = useState<string>(SPEAKING_LESSONS[0]?.id || '');
  const [lineIdx, setLineIdx] = useState(0);

  const [listeningMic, setListeningMic] = useState(false);
  const [spokenResult, setSpokenResult] = useState<{
    transcript: string;
    score: number;
    wordResults: { word: string; matched: boolean }[];
  } | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [practicedLines, setPracticedLines] = useState<Record<string, number>>({});

  const filteredLessons = useMemo(() => {
    return SPEAKING_LESSONS.filter(
      (l) => levelFilter === 'ALL' || l.level === levelFilter
    );
  }, [levelFilter]);

  const activeLesson =
    filteredLessons.find((l) => l.id === selectedId) || filteredLessons[0];

  useEffect(() => {
    setLineIdx(0);
    setSpokenResult(null);
    setMicError(null);
    setPracticedLines({});
    if (activeLesson) {
      setLastVisitedLesson(
        `Luyện nói: ${activeLesson.title}`,
        'speaking',
        '/sprechen'
      );
    }
  }, [activeLesson?.id, setLastVisitedLesson]);

  const currentLine = activeLesson?.lines[lineIdx];

  const markLinePracticed = (lineId: string, score: number) => {
    setPracticedLines((prev) => {
      const next = { ...prev, [lineId]: Math.max(prev[lineId] || 0, score) };
      if (activeLesson && Object.keys(next).length >= activeLesson.lines.length) {
        const avg = Math.round(
          Object.values(next).reduce((a, b) => a + b, 0) / activeLesson.lines.length
        );
        markModuleCompleted(
          'speaking',
          activeLesson.id,
          `Luyện nói: ${activeLesson.title}`,
          '/sprechen',
          `${avg}%`
        );
      }
      return next;
    });
  };

  const handleRecordSpeech = () => {
    if (!currentLine) return;
    setMicError(null);

    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicError(
        'Trình duyệt hiện tại chưa hỗ trợ thu âm SpeechRecognition. Bạn hãy mở bằng Google Chrome hoặc Microsoft Edge để chấm điểm Micro, hoặc dùng nút "Đánh dấu đã luyện đọc câu này" bên dưới.'
      );
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechRec as any)();
      recognition.lang = 'de-DE';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setListeningMic(true);
      setSpokenResult(null);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        const evalRes = evaluateSpeechMatch(currentLine.de, transcript);
        setSpokenResult({
          transcript,
          score: evalRes.score,
          wordResults: evalRes.wordResults,
        });
        markLinePracticed(currentLine.id, evalRes.score);
        setListeningMic(false);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (event: any) => {
        setListeningMic(false);
        if (event.error === 'not-allowed') {
          setMicError(
            'Bạn chưa cấp quyền Micro cho trình duyệt. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ để cho phép Micro.'
          );
        } else {
          setMicError(
            'Không nghe rõ giọng nói hoặc micro bị ngắt. Hãy thử bấm thu âm lại và nói to, rõ từng từ tiếng Đức nhé.'
          );
        }
      };

      recognition.onend = () => {
        setListeningMic(false);
      };

      recognition.start();
    } catch {
      setListeningMic(false);
      setMicError('Không thể khởi động Micro trên thiết bị này.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Luyện nói tiếng Đức – Sprechen ({SPEAKING_LESSONS.length} tình huống)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Luyện phát âm chuẩn IPA, đóng vai hội thoại thực tế A1–A2 và chấm điểm độ khớp từng từ trực tiếp qua Micro.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start">
          {(['ALL', 'A1', 'A2'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                levelFilter === lvl
                  ? 'bg-navy-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {lvl === 'ALL' ? 'Tất cả' : `Trình độ ${lvl}`}
            </button>
          ))}
        </div>
      </div>

      <VoiceStatusBanner showWhenReady />

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode('shadowing')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 ${
            mode === 'shadowing'
              ? 'bg-navy-800 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <span>Chế độ 1: Nghe nhại phát âm (Shadowing)</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('roleplay')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 ${
            mode === 'roleplay'
              ? 'bg-amber-400 text-navy-950 shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Chế độ 2: Đóng vai hội thoại (Roleplay)</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Scenario Sidebar */}
        <div className="lg:col-span-4 card-surface p-4 space-y-2 max-h-[600px] overflow-y-auto">
          {filteredLessons.map((lesson) => {
            const isSelected = activeLesson?.id === lesson.id;
            const isDone = progress.completedSpeakingIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setSelectedId(lesson.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                  isSelected
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white hover:bg-slate-50 border-slate-200/80 text-slate-800'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-amber-400 text-navy-950'
                          : 'bg-sky-100 text-navy-800'
                      }`}
                    >
                      {lesson.level}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-sky-200' : 'text-slate-500'
                      }`}
                    >
                      {lesson.topic}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold">{lesson.title}</div>
                </div>
                {isDone && (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-1 ${
                      isSelected ? 'text-emerald-400' : 'text-emerald-600'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Speaking Studio */}
        {activeLesson && currentLine ? (
          <div className="lg:col-span-8 space-y-5">
            <div className="card-surface p-6 sm:p-7 space-y-5">
              {/* Top Info */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <LevelBadge level={activeLesson.level} />
                    <span className="text-xs font-bold text-sky-700">
                      {activeLesson.topic}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-navy-900 mt-1">
                    {activeLesson.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {activeLesson.description}
                  </p>
                </div>

                <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-navy-900">
                  Câu {lineIdx + 1} / {activeLesson.lines.length} • Đã luyện:{' '}
                  {Object.keys(practicedLines).length}/{activeLesson.lines.length}
                </div>
              </div>

              {/* Roleplay Partner Prompt */}
              {mode === 'roleplay' && currentLine.contextSpeakerPromptDe && (
                <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-800">
                      Người đối thoại hỏi bạn:
                    </span>
                    <AudioButton
                      text={currentLine.contextSpeakerPromptDe}
                      size="sm"
                      label="Nghe câu hỏi"
                    />
                  </div>
                  <p className="text-base font-bold text-navy-900">
                    „{currentLine.contextSpeakerPromptDe}“
                  </p>
                  {currentLine.contextSpeakerPromptVi && (
                    <p className="text-xs text-slate-600">
                      {currentLine.contextSpeakerPromptVi}
                    </p>
                  )}
                </div>
              )}

              {/* Target Sentence to Speak */}
              <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {mode === 'roleplay'
                    ? 'Câu trả lời tiếng Đức của bạn:'
                    : 'Câu mẫu cần luyện phát âm:'}
                </div>

                <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 leading-snug">
                  {currentLine.de}
                </p>

                <p className="text-sm font-mono text-indigo-700">
                  {currentLine.ipa}
                </p>

                <p className="text-sm text-slate-700 font-medium">
                  Nghĩa: {currentLine.vi}
                </p>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-950">
                  <strong>Mẹo phát âm:</strong> {currentLine.tip}
                </div>

                {/* Audio + Mic Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <AudioButton
                    text={currentLine.de}
                    label="Nghe chuẩn (1.0x)"
                    rate={0.95}
                  />
                  <AudioButton
                    text={currentLine.de}
                    label="Nghe chậm (0.75x)"
                    rate={0.75}
                  />

                  <button
                    type="button"
                    onClick={handleRecordSpeech}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm ${
                      listeningMic
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {listeningMic ? (
                      <>
                        <MicOff className="w-4 h-4" />
                        <span>Đang nghe bạn nói...</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        <span>Bấm để nói vào Micro</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => markLinePracticed(currentLine.id, 100)}
                    className="btn-outline text-xs py-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Đã tự luyện đọc câu này</span>
                  </button>
                </div>
              </div>

              {/* Mic Error Notice */}
              {micError && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{micError}</span>
                </div>
              )}

              {/* Speech Recognition Feedback & Word-by-Word Highlight */}
              {spokenResult && (
                <div
                  className={`p-5 rounded-2xl border-2 space-y-3 ${
                    spokenResult.score >= 75
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : 'bg-amber-50/70 border-amber-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-extrabold text-navy-900">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Độ khớp phát âm: {spokenResult.score}%</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRecordSpeech}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Nói lại</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-600">
                    Hệ thống nghe được:{' '}
                    <strong className="text-navy-900">
                      „{spokenResult.transcript}“
                    </strong>
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {spokenResult.wordResults.map((wr, idx) => (
                      <span
                        key={idx}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          wr.matched
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                            : 'bg-rose-100 border-rose-300 text-rose-900'
                        }`}
                      >
                        {wr.word}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Màu xanh lá: phát âm khớp rõ • Màu đỏ: cần đọc rõ hơn âm này.
                  </p>
                </div>
              )}

              {/* Navigation between lines */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={lineIdx === 0}
                  onClick={() => {
                    setLineIdx((i) => Math.max(0, i - 1));
                    setSpokenResult(null);
                    setMicError(null);
                  }}
                  className="btn-outline text-sm disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Câu trước</span>
                </button>

                <div className="flex items-center gap-1.5">
                  {activeLesson.lines.map((ln, idx) => (
                    <button
                      key={ln.id}
                      type="button"
                      onClick={() => {
                        setLineIdx(idx);
                        setSpokenResult(null);
                        setMicError(null);
                      }}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                        idx === lineIdx
                          ? 'bg-navy-900 text-white'
                          : practicedLines[ln.id] !== undefined
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={lineIdx >= activeLesson.lines.length - 1}
                  onClick={() => {
                    setLineIdx((i) =>
                      Math.min(activeLesson.lines.length - 1, i + 1)
                    );
                    setSpokenResult(null);
                    setMicError(null);
                  }}
                  className="btn-primary text-sm disabled:opacity-40"
                >
                  <span>Câu tiếp theo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
