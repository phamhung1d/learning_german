import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Download,
  Upload,
  Trash2,
  Flame,
  Award,
  BookA,
  CheckCircle2,
  Target,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import {
  GRAMMAR_LESSONS,
  LISTENING_LESSONS,
  MATCHING_EXERCISES,
  READING_PASSAGES,
  TOPICS,
  VOCABULARY,
  WRITING_EXERCISES,
} from '../data';
import { getTodayDateKey } from '../utils/germanText';

export const AnalyticsPage: React.FC = () => {
  const {
    progress,
    setDailyGoals,
    exportBackup,
    importBackup,
    resetProgress,
  } = useProgress();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'ok' | 'err';
    message: string;
  } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [goalWords, setGoalWords] = useState(progress.dailyGoalWords);
  const [goalLessons, setGoalLessons] = useState(progress.dailyGoalLessons);

  const wordStates = Object.values(progress.words);
  const totalLearnedWords = wordStates.filter((w) => w.learned).length;
  const totalMasteredWords = wordStates.filter((w) => w.mastered).length;

  const totalCompletedLessons =
    progress.completedGrammarIds.length +
    progress.completedListeningIds.length +
    progress.completedMatchingIds.length +
    progress.completedReadingIds.length +
    progress.completedWritingIds.length +
    (progress.completedSpeakingIds?.length || 0);

  const avgQuizScore =
    progress.quizResults.length > 0
      ? Math.round(
          progress.quizResults.reduce((acc, r) => acc + r.percentage, 0) /
            progress.quizResults.length
        )
      : 0;

  // Level A1 & A2 Overall Progress Calculation
  const a1Words = VOCABULARY.filter((w) => w.level === 'A1');
  const a2Words = VOCABULARY.filter((w) => w.level === 'A2');
  const a1LearnedWords = a1Words.filter((w) => progress.words[w.id]?.learned).length;
  const a2LearnedWords = a2Words.filter((w) => progress.words[w.id]?.learned).length;

  const a1LessonsTotal =
    GRAMMAR_LESSONS.filter((x) => x.level === 'A1').length +
    LISTENING_LESSONS.filter((x) => x.level === 'A1').length +
    MATCHING_EXERCISES.filter((x) => x.level === 'A1').length +
    READING_PASSAGES.filter((x) => x.level === 'A1').length +
    WRITING_EXERCISES.filter((x) => x.level === 'A1').length;

  const a2LessonsTotal =
    GRAMMAR_LESSONS.filter((x) => x.level === 'A2').length +
    LISTENING_LESSONS.filter((x) => x.level === 'A2').length +
    MATCHING_EXERCISES.filter((x) => x.level === 'A2').length +
    READING_PASSAGES.filter((x) => x.level === 'A2').length +
    WRITING_EXERCISES.filter((x) => x.level === 'A2').length;

  const countCompletedByLevel = (lvl: 'A1' | 'A2') => {
    return (
      GRAMMAR_LESSONS.filter(
        (x) => x.level === lvl && progress.completedGrammarIds.includes(x.id)
      ).length +
      LISTENING_LESSONS.filter(
        (x) => x.level === lvl && progress.completedListeningIds.includes(x.id)
      ).length +
      MATCHING_EXERCISES.filter(
        (x) => x.level === lvl && progress.completedMatchingIds.includes(x.id)
      ).length +
      READING_PASSAGES.filter(
        (x) => x.level === lvl && progress.completedReadingIds.includes(x.id)
      ).length +
      WRITING_EXERCISES.filter(
        (x) => x.level === lvl && progress.completedWritingIds.includes(x.id)
      ).length
    );
  };

  const a1DoneLessons = countCompletedByLevel('A1');
  const a2DoneLessons = countCompletedByLevel('A2');

  const a1ProgressPct = Math.round(
    ((a1LearnedWords + a1DoneLessons * 3) /
      Math.max(1, a1Words.length + a1LessonsTotal * 3)) *
      100
  );
  const a2ProgressPct = Math.round(
    ((a2LearnedWords + a2DoneLessons * 3) /
      Math.max(1, a2Words.length + a2LessonsTotal * 3)) *
      100
  );

  const todayStats = progress.dailyProgress[getTodayDateKey()] ?? {
    wordsLearned: 0,
    lessonsCompleted: 0,
    reviewsDone: 0,
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const content = String(reader.result || '');
        importBackup(content);
        setStatusNotice({
          type: 'ok',
          message: 'Khôi phục dữ liệu tiến độ từ file JSON thành công!',
        });
      } catch (err) {
        setStatusNotice({
          type: 'err',
          message:
            err instanceof Error
              ? err.message
              : 'Không thể đọc file JSON. Vui lòng kiểm tra lại định dạng.',
        });
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    setDailyGoals(goalWords, goalLessons);
    setStatusNotice({
      type: 'ok',
      message: 'Đã cập nhật mục tiêu học tập hằng ngày!',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Thống kê Học tập & Quản lý Dữ liệu
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Toàn bộ dữ liệu được lưu riêng tư trong LocalStorage trên trình duyệt của bạn. Bạn có thể xuất/nhập JSON để chuyển đổi thiết bị bất kỳ lúc nào.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 font-extrabold text-sm self-start">
          <Flame className="w-5 h-5 fill-amber-500 text-amber-500" />
          <span>Chuỗi ngày học liên tiếp: {progress.streakDays} ngày</span>
        </div>
      </div>

      {statusNotice && (
        <div
          className={`p-4 rounded-2xl border text-sm font-semibold ${
            statusNotice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {statusNotice.message}
        </div>
      )}

      {/* Top 4 KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>TỔNG TỪ ĐÃ HỌC</span>
            <BookA className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-3xl font-extrabold text-navy-900">
            {totalLearnedWords}{' '}
            <span className="text-sm font-semibold text-slate-400">
              / {VOCABULARY.length}
            </span>
          </div>
          <p className="text-xs text-slate-500">Từ vựng đã tương tác & ôn tập</p>
        </div>

        <div className="card-surface p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>TỔNG TỪ ĐÃ THUỘC</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-700">
            {totalMasteredWords}
          </div>
          <p className="text-xs text-slate-500">Đã ghi nhớ vững qua Spaced Repetition</p>
        </div>

        <div className="card-surface p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>SỐ BÀI HOÀN THÀNH</span>
            <BarChart3 className="w-4 h-4 text-navy-700" />
          </div>
          <div className="text-3xl font-extrabold text-navy-900">
            {totalCompletedLessons}
          </div>
          <p className="text-xs text-slate-500">
            Ngữ pháp ({progress.completedGrammarIds.length}) • Kỹ năng (
            {totalCompletedLessons - progress.completedGrammarIds.length})
          </p>
        </div>

        <div className="card-surface p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>ĐIỂM TRUNG BÌNH</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-amber-600">
            {avgQuizScore}%
          </div>
          <p className="text-xs text-slate-500">
            Qua {progress.quizResults.length} lượt làm bài kiểm tra
          </p>
        </div>
      </div>

      {/* Level A1 & A2 Progress + Daily Goal */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-navy-900">
            Tiến độ hoàn thành theo trình độ A1 & A2
          </h2>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-navy-900 text-sm">
                  Trình độ A1 (Sơ cấp 1)
                </span>
                <span className="text-sm font-extrabold text-sky-700">
                  {a1ProgressPct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-sky-600 rounded-full transition-all"
                  style={{ width: `${a1ProgressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>
                  Từ vựng A1: {a1LearnedWords}/{a1Words.length}
                </span>
                <span>
                  Bài học A1: {a1DoneLessons}/{a1LessonsTotal}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-navy-900 text-sm">
                  Trình độ A2 (Sơ cấp 2)
                </span>
                <span className="text-sm font-extrabold text-amber-700">
                  {a2ProgressPct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all"
                  style={{ width: `${a2ProgressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>
                  Từ vựng A2: {a2LearnedWords}/{a2Words.length}
                </span>
                <span>
                  Bài học A2: {a2DoneLessons}/{a2LessonsTotal}
                </span>
              </div>
            </div>
          </div>

          {/* Topic Completion Summary */}
          <div className="pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Tiến độ theo chủ đề từ vựng tiêu biểu
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto pr-1">
              {TOPICS.map((t) => {
                const words = VOCABULARY.filter((w) => w.topicId === t.id);
                const learned = words.filter(
                  (w) => progress.words[w.id]?.learned
                ).length;
                const pct =
                  words.length > 0
                    ? Math.round((learned / words.length) * 100)
                    : 0;
                return (
                  <Link
                    key={t.id}
                    to={`/tu-vung?topic=${t.id}`}
                    className="p-2.5 rounded-xl border border-slate-200/80 hover:bg-sky-50/50 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-navy-900">
                      <span className="truncate pr-2">
                        [{t.level}] {t.nameDe}
                      </span>
                      <span>
                        {learned}/{words.length}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Daily Goal Config & Backup/Restore JSON */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSaveGoals}
            className="card-surface p-6 space-y-4"
          >
            <div className="flex items-center gap-2 font-extrabold text-navy-900">
              <Target className="w-5 h-5 text-sky-600" />
              <h2>Mục tiêu học tập mỗi ngày</h2>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Số từ mỗi ngày
                </label>
                <input
                  type="number"
                  min={3}
                  max={100}
                  value={goalWords}
                  onChange={(e) => setGoalWords(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Số bài học mỗi ngày
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={goalLessons}
                  onChange={(e) => setGoalLessons(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-sm"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-600">
              Hôm nay bạn đã học/ôn <strong>{todayStats.wordsLearned + todayStats.reviewsDone}</strong> từ
              và hoàn thành <strong>{todayStats.lessonsCompleted}</strong> bài học.
            </div>

            <button type="submit" className="btn-primary w-full text-sm">
              Cập nhật mục tiêu hằng ngày
            </button>
          </form>

          {/* LocalStorage Backup, Restore & Reset */}
          <div className="card-surface p-6 space-y-4">
            <h2 className="font-extrabold text-navy-900 text-base">
              Sao lưu & Khôi phục dữ liệu (JSON)
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Xuất toàn bộ từ đã học, lịch ôn Spaced Repetition, bản nháp bài viết và điểm kiểm tra thành file JSON để lưu trữ hoặc chuyển sang máy tính / điện thoại khác.
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  exportBackup();
                  setStatusNotice({
                    type: 'ok',
                    message: 'Đã tải xuống file sao lưu JSON tiến độ học tập!',
                  });
                }}
                className="btn-secondary w-full text-sm justify-center"
              >
                <Download className="w-4 h-4" />
                <span>Xuất dữ liệu học tập (.json)</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-outline w-full text-sm justify-center"
              >
                <Upload className="w-4 h-4" />
                <span>Nhập file JSON để khôi phục tiến độ</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Xóa toàn bộ dữ liệu học tập</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Results & Activity History */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-2 font-extrabold text-navy-900">
            <Award className="w-5 h-5 text-amber-500" />
            <h2>Lịch sử kết quả kiểm tra</h2>
          </div>

          {progress.quizResults.length > 0 ? (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {progress.quizResults.map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-navy-900">{r.quizTitle}</div>
                    <div className="text-slate-500 mt-0.5">
                      {new Date(r.completedAt).toLocaleString('vi-VN')}
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-extrabold shrink-0">
                    {r.score}/{r.total} ({r.percentage}%)
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl">
              Chưa có bài kiểm tra nào được hoàn thành.
            </p>
          )}
        </div>

        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-2 font-extrabold text-navy-900">
            <Clock className="w-5 h-5 text-sky-600" />
            <h2>Nhật ký hoạt động học tập</h2>
          </div>

          {progress.activityLog.length > 0 ? (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {progress.activityLog.map((log) => (
                <Link
                  key={log.id}
                  to={log.path}
                  className="p-3.5 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs transition-colors"
                >
                  <div className="truncate">
                    <div className="font-bold text-navy-900 truncate">
                      {log.title}
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      {new Date(log.timestamp).toLocaleString('vi-VN')}
                    </div>
                  </div>
                  {log.scoreInfo && (
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-bold text-navy-800 shrink-0">
                      {log.scoreInfo}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl">
              Nhật ký học tập sẽ tự động ghi lại khi bạn học từ vựng và làm bài tập.
            </p>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Resetting Progress */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-rose-700">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-lg text-navy-900">
                Xác nhận xóa dữ liệu học tập?
              </h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Thao tác này sẽ xóa toàn bộ tiến độ từ vựng, lịch ôn Flashcard, bản nháp bài viết và điểm kiểm tra trên trình duyệt hiện tại. (Nội dung bài học gốc của DeutschStart không bị ảnh hưởng).
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="btn-outline text-sm"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmResetOpen(false);
                  setStatusNotice({
                    type: 'ok',
                    message: 'Đã đặt lại toàn bộ tiến độ học tập trên thiết bị này về ban đầu.',
                  });
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm"
              >
                Đồng ý xóa dữ liệu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
