import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ClipboardCheck,
  Clock,
  CheckCircle2,
  RotateCcw,
  Award,
  ArrowLeft,
  BookA,
} from 'lucide-react';
import { QuizCategory, QuizPack } from '../types';
import { QUIZ_PACKS, TOPICS, generateTopicVocabQuiz } from '../data';
import { useProgress } from '../hooks/useProgress';
import { LevelBadge } from '../components/LevelBadge';
import { AudioButton } from '../components/AudioButton';

const CATEGORY_TABS: { value: 'ALL' | QuizCategory; label: string }[] = [
  { value: 'ALL', label: 'Tất cả bài kiểm tra' },
  { value: 'vocabulary', label: 'Từ vựng theo chủ đề' },
  { value: 'grammar', label: 'Ngữ pháp' },
  { value: 'listening', label: 'Kiểm tra Nghe' },
  { value: 'reading', label: 'Kiểm tra Đọc' },
  { value: 'comprehensive_a1', label: 'Tổng hợp A1' },
  { value: 'comprehensive_a2', label: 'Tổng hợp A2' },
];

export const QuizzesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { progress, recordQuizResult } = useProgress();

  const [catFilter, setCatFilter] = useState<'ALL' | QuizCategory>('ALL');
  const [selectedTopicQuizId, setSelectedTopicQuizId] = useState<string>(
    TOPICS[0]?.id || 'a1-begruessung'
  );
  const [activeQuiz, setActiveQuiz] = useState<QuizPack | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Auto-open topic quiz if navigated from /tu-vung?topic=... -> /kiem-tra?topic=...
  useEffect(() => {
    const topicParam = searchParams.get('topic');
    if (topicParam) {
      const generated = generateTopicVocabQuiz(topicParam);
      if (generated) {
        setSelectedTopicQuizId(topicParam);
        setActiveQuiz(generated);
        setAnswers({});
        setSubmitted(false);
      }
    }
  }, [searchParams]);

  const visiblePacks = useMemo(() => {
    if (catFilter === 'ALL') return QUIZ_PACKS;
    return QUIZ_PACKS.filter((q) => q.category === catFilter);
  }, [catFilter]);

  const startQuiz = (pack: QuizPack) => {
    setActiveQuiz(pack);
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTopicQuiz = () => {
    const generated = generateTopicVocabQuiz(selectedTopicQuizId);
    if (generated) {
      startQuiz(generated);
    }
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    setSubmitted(true);
    const score = activeQuiz.questions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    recordQuizResult({
      quizId: activeQuiz.id,
      quizTitle: activeQuiz.title,
      category: activeQuiz.category,
      level: activeQuiz.level,
      score,
      total: activeQuiz.questions.length,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const handleBackToList = () => {
    setActiveQuiz(null);
    setSearchParams({});
  };

  if (activeQuiz) {
    const total = activeQuiz.questions.length;
    const score = activeQuiz.questions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const pct = Math.round((score / Math.max(1, total)) * 100);

    return (
      <div className="space-y-6">
        {/* Quiz Top Bar */}
        <div className="card-surface p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={handleBackToList}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-navy-900 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại danh sách đề kiểm tra</span>
            </button>
            <div className="flex items-center gap-2">
              <LevelBadge level={activeQuiz.level} />
              <span className="text-xs font-bold text-slate-500">
                {activeQuiz.categoryLabel} • {total} câu hỏi
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900">
              {activeQuiz.title}
            </h1>
          </div>

          <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3.5 py-2 rounded-xl">
            Đã trả lời: <strong className="text-navy-900">{Object.keys(answers).length}</strong> /{' '}
            {total} câu
          </div>
        </div>

        {/* Result Banner */}
        {submitted && (
          <div
            className={`card-surface p-6 sm:p-8 border-2 ${
              pct >= 70
                ? 'border-emerald-400 bg-emerald-50/40'
                : 'border-amber-400 bg-amber-50/40'
            } flex flex-col sm:flex-row sm:items-center justify-between gap-5`}
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-navy-800">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Kết quả bài kiểm tra (Đã lưu vào Thống kê)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
                {score} / {total} câu đúng ({pct}%)
              </h2>
              <p className="text-sm text-slate-700">
                {pct >= 85
                  ? 'Xuất sắc! Bạn nắm rất vững kiến thức phần này.'
                  : pct >= 65
                  ? 'Đạt yêu cầu! Hãy xem lại giải thích các câu sai bên dưới để hoàn thiện hơn.'
                  : 'Cần ôn tập thêm! Hãy đọc kỹ lời giải từng câu và ôn lại bài học tương ứng nhé.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleRetry}
                className="btn-primary text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm lại đề này</span>
              </button>
              <button
                type="button"
                onClick={handleBackToList}
                className="btn-outline text-sm"
              >
                Chọn đề khác
              </button>
            </div>
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-4">
          {activeQuiz.questions.map((q, idx) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} className="card-surface p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm sm:text-base font-bold text-navy-900">
                    Câu {idx + 1}: {q.question}
                  </p>
                  {q.audioTextDe && (
                    <AudioButton
                      text={q.audioTextDe}
                      size="sm"
                      label="Nghe câu/từ"
                    />
                  )}
                </div>

                {q.passageSnippetDe && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 whitespace-pre-line font-medium">
                    {q.passageSnippetDe}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isChosen = chosen === optIdx;
                    const isCorrect = q.correctIndex === optIdx;

                    let cls =
                      'bg-white border-slate-200 text-slate-800 hover:border-navy-600';
                    if (submitted) {
                      if (isCorrect) {
                        cls =
                          'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                      } else if (isChosen && !isCorrect) {
                        cls =
                          'bg-rose-100 border-rose-400 text-rose-900 font-semibold';
                      }
                    } else if (isChosen) {
                      cls = 'bg-navy-800 border-navy-800 text-white font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition-all ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <strong className="text-navy-900">Giải thích đáp án: </strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && (
          <div className="card-surface p-5 flex items-center justify-between">
            <span className="text-xs sm:text-sm text-slate-600">
              Đã chọn <strong>{Object.keys(answers).length}</strong> / {total} câu
            </span>
            <button
              type="button"
              disabled={Object.keys(answers).length < total}
              onClick={handleSubmitQuiz}
              className="btn-primary px-6 py-3"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Nộp bài & Chấm điểm</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 sm:p-7 space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
          Trung tâm Kiểm tra & Đánh giá năng lực A1 – A2
        </h1>
        <p className="text-sm text-slate-600">
          Kiểm tra từ vựng theo từng chủ đề, ngữ pháp, nghe hiểu, đọc hiểu và đề thi tổng hợp chuẩn A1 / A2. Mọi kết quả đều được lưu riêng trên trình duyệt.
        </p>
      </div>

      {/* Dynamic Topic Vocabulary Quiz Generator */}
      <div className="card-surface p-6 bg-gradient-to-r from-sky-50 to-white border border-sky-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-700">
            <BookA className="w-4 h-4" />
            <span>Tạo đề nhanh • 34 Chủ đề A1–A2</span>
          </div>
          <h2 className="text-lg font-extrabold text-navy-900">
            Kiểm tra Từ vựng & Mạo từ theo Chủ đề bất kỳ
          </h2>
          <p className="text-xs text-slate-600">
            Chọn một trong 34 chủ đề để làm bài trắc nghiệm 10 câu kiểm tra nghĩa, mạo từ der/die/das và phát âm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedTopicQuizId}
            onChange={(e) => setSelectedTopicQuizId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold"
          >
            {TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                [{t.level}] {t.order}. {t.nameDe} – {t.nameVi}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleStartTopicQuiz}
            className="btn-primary text-sm"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Bắt đầu kiểm tra chủ đề</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setCatFilter(t.value)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              catFilter === t.value
                ? 'bg-navy-800 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Curated Quiz Packs Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {visiblePacks.map((pack) => {
          const bestAttempt = progress.quizResults
            .filter((r) => r.quizId === pack.id)
            .sort((a, b) => b.percentage - a.percentage)[0];

          return (
            <div
              key={pack.id}
              className="card-surface-hover p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <LevelBadge level={pack.level} />
                    <span className="text-xs font-bold text-sky-700">
                      {pack.categoryLabel}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" /> {pack.durationMinutes} phút
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-navy-900">
                  {pack.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {pack.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs text-slate-600">
                  <span>{pack.questions.length} câu hỏi</span>
                  {bestAttempt && (
                    <span className="ml-2 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold">
                      Cao nhất: {bestAttempt.percentage}%
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => startQuiz(pack)}
                  className="btn-primary py-2 px-4 text-xs"
                >
                  Làm bài ngay
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
