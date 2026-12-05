import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Square,
  CheckCircle2,
  FileText,
  Volume2,
  Eye,
} from 'lucide-react';
import { CEFRLevel, ListeningExerciseType } from '../types';
import { LISTENING_LESSONS } from '../data';
import { useProgress } from '../hooks/useProgress';
import { speechService, GermanVoiceStatus } from '../services/speechService';
import { isGermanAnswerMatch } from '../utils/germanText';
import { VoiceStatusBanner } from '../components/VoiceStatusBanner';
import { LevelBadge } from '../components/LevelBadge';
import { GermanCharBar } from '../components/GermanCharBar';
import { AudioButton } from '../components/AudioButton';

const TYPE_TABS: { value: 'ALL' | ListeningExerciseType; label: string }[] = [
  { value: 'ALL', label: 'Tất cả dạng bài' },
  { value: 'word_meaning', label: '1. Nghe từ chọn nghĩa' },
  { value: 'sentence_choice', label: '2. Nghe câu chọn đáp án' },
  { value: 'dialogue', label: '3. Hội thoại ngắn' },
  { value: 'fill_blank', label: '4. Điền từ còn thiếu' },
  { value: 'info_detail', label: '5. Giờ, giá cả & địa điểm' },
  { value: 'true_false', label: '6. Đúng / Sai (R/F)' },
];

export const ListeningPage: React.FC = () => {
  const { progress, markModuleCompleted, setLastVisitedLesson } = useProgress();

  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | ListeningExerciseType>('ALL');
  const [selectedId, setSelectedId] = useState<string>(LISTENING_LESSONS[0]?.id || '');

  const [playbackRate, setPlaybackRate] = useState<number>(0.95);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState<number | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<GermanVoiceStatus>(() =>
    speechService.getStatus()
  );

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showFallbackPreview, setShowFallbackPreview] = useState(false);
  const [focusedFillId, setFocusedFillId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = speechService.subscribe(setVoiceStatus);
    return () => {
      unsub();
      speechService.stop();
    };
  }, []);

  const filteredLessons = useMemo(() => {
    return LISTENING_LESSONS.filter((l) => {
      if (levelFilter !== 'ALL' && l.level !== levelFilter) return false;
      if (typeFilter !== 'ALL' && l.type !== typeFilter) return false;
      return true;
    });
  }, [levelFilter, typeFilter]);

  const activeLesson =
    filteredLessons.find((l) => l.id === selectedId) || filteredLessons[0];

  useEffect(() => {
    speechService.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveSegmentIdx(null);
    setAnswers({});
    setSubmitted(false);
    setShowFallbackPreview(false);
    if (activeLesson) {
      setLastVisitedLesson(
        `Luyện nghe: ${activeLesson.title}`,
        'listening',
        '/luyen-nghe'
      );
    }
  }, [activeLesson?.id, setLastVisitedLesson]);

  const handlePlayAll = () => {
    if (!activeLesson) return;
    if (isPaused) {
      speechService.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }
    startPlayback();
  };

  const startPlayback = () => {
    if (!activeLesson) return;
    setIsPlaying(true);
    setIsPaused(false);
    speechService.speakSegments(activeLesson.audioSegments, {
      rate: playbackRate,
      onSegmentChange: (idx) => setActiveSegmentIdx(idx),
      onFinish: () => {
        setIsPlaying(false);
        setIsPaused(false);
        setActiveSegmentIdx(null);
      },
      onError: () => {
        setIsPlaying(false);
        setIsPaused(false);
        setActiveSegmentIdx(null);
      },
    });
  };

  const handlePause = () => {
    speechService.pause();
    setIsPaused(true);
    setIsPlaying(false);
  };

  const handleStop = () => {
    speechService.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveSegmentIdx(null);
  };

  const handleReplay = () => {
    speechService.stop();
    setIsPaused(false);
    setTimeout(() => startPlayback(), 80);
  };

  const isQuestionCorrect = (q: NonNullable<typeof activeLesson>['questions'][number]) => {
    const val = answers[q.id] || '';
    if (q.kind === 'fill_blank') {
      return isGermanAnswerMatch(val, q.correctAnswer, q.acceptableAnswers);
    }
    return val === q.correctAnswer;
  };

  const handleSubmit = () => {
    if (!activeLesson) return;
    setSubmitted(true);
    const score = activeLesson.questions.reduce(
      (acc, q) => acc + (isQuestionCorrect(q) ? 1 : 0),
      0
    );
    markModuleCompleted(
      'listening',
      activeLesson.id,
      `Luyện nghe: ${activeLesson.title}`,
      '/luyen-nghe',
      `${score}/${activeLesson.questions.length}`
    );
  };

  const score = activeLesson
    ? activeLesson.questions.reduce(
        (acc, q) => acc + (isQuestionCorrect(q) ? 1 : 0),
        0
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Luyện nghe tiếng Đức – Hören ({LISTENING_LESSONS.length} bài)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            6 dạng bài luyện nghe thực tế A1–A2 với điều chỉnh tốc độ đọc, chấm điểm tự động và bản dịch song ngữ.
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

      {/* 6 Exercise Type Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {TYPE_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTypeFilter(t.value)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              typeFilter === t.value
                ? 'bg-navy-800 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Lesson List */}
        <div className="lg:col-span-4 card-surface p-4 space-y-2 max-h-[600px] overflow-y-auto">
          {filteredLessons.map((lesson) => {
            const isSelected = activeLesson?.id === lesson.id;
            const isDone = progress.completedListeningIds.includes(lesson.id);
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
                      {lesson.typeLabel}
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

        {/* Active Listening Workspace */}
        {activeLesson ? (
          <div className="lg:col-span-8 space-y-6">
            {/* Audio Player Studio */}
            <div className="card-surface p-6 space-y-5 bg-gradient-to-br from-navy-900 to-navy-800 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LevelBadge level={activeLesson.level} />
                  <span className="text-xs font-semibold text-sky-200">
                    {activeLesson.typeLabel}
                  </span>
                </div>
                <span className="text-xs text-slate-300">
                  {activeLesson.audioSegments.length} lượt thoại • Chuẩn de-DE
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold">
                  {activeLesson.title}
                </h2>
                <p className="text-sm text-sky-100/90 mt-1">
                  {activeLesson.situationVi}
                </p>
              </div>

              {/* Player Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/15">
                <div className="flex flex-wrap items-center gap-2.5">
                  {!isPlaying ? (
                    <button
                      type="button"
                      onClick={handlePlayAll}
                      className="btn-accent py-2.5 px-5 text-sm"
                    >
                      <Play className="w-4 h-4 fill-navy-950" />
                      <span>{isPaused ? 'Tiếp tục nghe' : 'Phát bài nghe'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePause}
                      className="btn-accent py-2.5 px-5 text-sm"
                    >
                      <Pause className="w-4 h-4" />
                      <span>Tạm dừng</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Phát lại</span>
                  </button>

                  {(isPlaying || isPaused) && (
                    <button
                      type="button"
                      onClick={handleStop}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-500/30 hover:bg-rose-500/50 text-xs font-semibold"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>Dừng</span>
                    </button>
                  )}
                </div>

                {/* Speed Control */}
                <div className="flex items-center gap-1.5 bg-navy-950/60 p-1 rounded-xl border border-white/10">
                  <span className="text-[11px] text-slate-300 px-2">Tốc độ:</span>
                  {[
                    { r: 0.75, label: '0.75x Chậm' },
                    { r: 0.95, label: '1.0x Chuẩn' },
                    { r: 1.15, label: '1.15x Nhanh' },
                  ].map((s) => (
                    <button
                      key={s.r}
                      type="button"
                      onClick={() => {
                        setPlaybackRate(s.r);
                        speechService.setRate(s.r);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        playbackRate === s.r
                          ? 'bg-sky-400 text-navy-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Speaking Indicator or Fallback Option */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200">
                <div className="flex items-center gap-2">
                  <Volume2
                    className={`w-4 h-4 ${
                      isPlaying ? 'text-amber-400 animate-bounce' : 'text-slate-400'
                    }`}
                  />
                  <span>
                    {isPlaying && activeSegmentIdx !== null
                      ? `Đang phát câu ${activeSegmentIdx + 1}/${activeLesson.audioSegments.length}...`
                      : 'Nhấn "Phát bài nghe" để lắng nghe và trả lời câu hỏi bên dưới.'}
                  </span>
                </div>

                {(!voiceStatus.supported || !voiceStatus.hasGermanVoice) && !submitted && (
                  <button
                    type="button"
                    onClick={() => setShowFallbackPreview((v) => !v)}
                    className="inline-flex items-center gap-1 underline text-amber-300 font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>
                      {showFallbackPreview
                        ? 'Ẩn thoại dự phòng'
                        : 'Mở thoại dự phòng (cho máy thiếu giọng Đức)'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Questions */}
            <div className="card-surface p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-navy-900">
                  Câu hỏi tương tác ({activeLesson.questions.length} câu)
                </h3>
                {submitted && (
                  <span className="px-3.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-sm">
                    Điểm số: {score} / {activeLesson.questions.length}
                  </span>
                )}
              </div>

              {activeLesson.questions.some((q) => q.kind === 'fill_blank') && (
                <GermanCharBar
                  onInsert={(ch) => {
                    const targetId =
                      focusedFillId ||
                      activeLesson.questions.find((q) => q.kind === 'fill_blank')?.id;
                    if (!targetId || submitted) return;
                    setAnswers((prev) => ({
                      ...prev,
                      [targetId]: (prev[targetId] || '') + ch,
                    }));
                  }}
                />
              )}

              <div className="space-y-4">
                {activeLesson.questions.map((q, idx) => {
                  const val = answers[q.id] || '';
                  const correct = isQuestionCorrect(q);

                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
                    >
                      <p className="text-sm font-bold text-navy-900">
                        Câu {idx + 1}: {q.prompt}
                      </p>

                      {q.kind === 'fill_blank' ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            disabled={submitted}
                            value={val}
                            onFocus={() => setFocusedFillId(q.id)}
                            onChange={(e) =>
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: e.target.value,
                              }))
                            }
                            placeholder="Nhập từ tiếng Đức nghe được..."
                            className={`w-full sm:w-80 px-3.5 py-2 rounded-xl border text-sm font-semibold outline-none ${
                              submitted
                                ? correct
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                                  : 'bg-rose-50 border-rose-400 text-rose-900'
                                : 'bg-white border-slate-300 focus:border-navy-700'
                            }`}
                          />
                          {submitted && !correct && (
                            <p className="text-xs font-bold text-emerald-700">
                              Đáp án đúng: {q.correctAnswer}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="grid sm:grid-cols-2 gap-2">
                          {(q.options || []).map((opt) => {
                            const isChosen = val === opt;
                            const isAns = opt === q.correctAnswer;

                            let cls =
                              'bg-white border-slate-200 text-slate-800 hover:border-navy-600';
                            if (submitted) {
                              if (isAns) {
                                cls =
                                  'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                              } else if (isChosen && !isAns) {
                                cls =
                                  'bg-rose-100 border-rose-400 text-rose-900 font-semibold';
                              }
                            } else if (isChosen) {
                              cls =
                                'bg-navy-800 border-navy-800 text-white font-semibold';
                            }

                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={submitted}
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                                }
                                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {submitted && (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                          <strong className="text-navy-900">Giải thích: </strong>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!submitted ? (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="btn-primary text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Nộp bài & Xem Transcript</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                    }}
                    className="btn-secondary text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Làm lại bài nghe</span>
                  </button>
                )}
              </div>
            </div>

            {/* Transcript & Vietnamese Translation (Unlocked after completion or fallback) */}
            {(submitted || showFallbackPreview) && (
              <div className="card-surface p-6 space-y-4 border-sky-200">
                <div className="flex items-center gap-2 text-navy-900 font-extrabold text-base">
                  <FileText className="w-5 h-5 text-sky-600" />
                  <h3>Transcript tiếng Đức & Bản dịch tiếng Việt</h3>
                </div>

                <div className="space-y-2.5">
                  {activeLesson.audioSegments.map((seg, i) => (
                    <div
                      key={i}
                      className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                        activeSegmentIdx === i
                          ? 'bg-sky-50 border-sky-300'
                          : 'bg-slate-50 border-slate-200/70'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-navy-900">
                          {seg.speaker && (
                            <span className="text-sky-700 mr-1.5">{seg.speaker}:</span>
                          )}
                          {seg.textDe}
                        </p>
                        <p className="text-xs text-slate-600">{seg.textVi}</p>
                      </div>
                      <AudioButton text={seg.textDe} size="sm" rate={playbackRate} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
