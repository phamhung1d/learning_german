import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookA,
  CheckCircle2,
  Clock,
  Flame,
  GitCompareArrows,
  Headphones,
  BookOpenText,
  PenLine,
  Mic,
  Layers,
  RotateCcw,
  Sparkles,
  Target,
  Settings2,
  X,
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
  formatGermanDisplayWord,
} from '../data';
import { getTodayDateKey } from '../utils/germanText';
import { LevelBadge } from '../components/LevelBadge';
import { TopicIcon } from '../components/TopicIcon';
import { AudioButton } from '../components/AudioButton';

const SPEAKING_DRILLS = [
  {
    level: 'A1' as const,
    de: 'Guten Tag! Ich heiße Minh und komme aus Vietnam.',
    ipa: '/ˈɡuːtn̩ taːk | ɪç ˈhaɪ̯sə mɪn ʊnt ˈkɔmə aʊ̯s viɛtˈnam/',
    vi: 'Xin chào! Tôi tên là Minh và đến từ Việt Nam.',
    tip: 'Chú ý âm "ch" trong "ich" phát âm nhẹ ở vòm miệng trước, chữ "ß" đọc như "s" vô thanh.',
  },
  {
    level: 'A1' as const,
    de: 'Entschuldigung, wie komme ich zum Hauptbahnhof?',
    ipa: '/ɛntˈʃʊldɪɡʊŋ | viː ˈkɔmə ɪç tsʊm ˈhaʊ̯ptbaːnhoːf/',
    vi: 'Xin lỗi, tôi đi đến nhà ga trung tâm bằng cách nào?',
    tip: 'Âm "sch" đọc tròn môi giống "s" nặng tiếng Việt; "z" trong "zum" đọc là /ts/.',
  },
  {
    level: 'A1' as const,
    de: 'Ich möchte bitte einen Kaffee ohne Zucker bestellen.',
    ipa: '/ɪç ˈmœçtə ˈbɪtə ˈaɪ̯nən ˈkafe ˈoːnə ˈtsʊkɐ bəˈʃtɛlən/',
    vi: 'Cho tôi gọi một ly cà phê không đường ạ.',
    tip: 'Nguyên âm "ö" tròn môi khi phát âm âm /e/; đuôi "-er" cuối từ "Zucker" hạ nhẹ thành âm /ɐ/.',
  },
  {
    level: 'A2' as const,
    de: 'Könnten Sie mir bitte helfen? Mein Zug hat zwanzig Minuten Verspätung.',
    ipa: '/ˈkœntən ziː miːɐ̯ ˈbɪtə ˈhɛlfən | maɪ̯n tsuːk hat ˈtsvantsɪç mɪˈnuːtn̩ fɛɐ̯ˈʃpɛːtʊŋ/',
    vi: 'Ngài có thể giúp tôi được không? Chuyến tàu của tôi bị trễ 20 phút.',
    tip: 'Nhấn trọng âm vào âm tiết "-spä-" trong "Verspätung", giữ ngữ điệu lên nhẹ ở cuối câu hỏi lịch sự.',
  },
  {
    level: 'A2' as const,
    de: 'Ich lerne jeden Tag Deutsch, weil ich in Deutschland arbeiten möchte.',
    ipa: '/ɪç ˈlɛʁnə ˈjeːdn̩ taːk dɔʏ̯tʃ | vaɪ̯l ɪç ɪn ˈdɔʏ̯tʃlant ˈaʁbaɪ̯tn̩ ˈmœçtə/',
    vi: 'Tôi học tiếng Đức mỗi ngày vì tôi muốn làm việc tại Đức.',
    tip: 'Nghỉ nhịp ngắn trước liên từ "weil", đẩy động từ khuyết thiếu "möchte" rõ ràng ở cuối câu phụ.',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    progress,
    setSelectedLevel,
    setDailyGoals,
    getDueReviewWordIds,
  } = useProgress();

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalWordsInput, setGoalWordsInput] = useState(progress.dailyGoalWords);
  const [goalLessonsInput, setGoalLessonsInput] = useState(progress.dailyGoalLessons);
  const [showSpeakingModal, setShowSpeakingModal] = useState(false);
  const [drillIdx, setDrillIdx] = useState(0);
  const [speechText, setSpeechText] = useState<string | null>(null);
  const [listeningMic, setListeningMic] = useState(false);

  const wordStates = Object.values(progress.words);
  const learnedWordsCount = wordStates.filter((w) => w.learned).length;
  const masteredWordsCount = wordStates.filter((w) => w.mastered).length;
  const dueWordIds = getDueReviewWordIds();
  const dueWords = VOCABULARY.filter((w) => dueWordIds.includes(w.id)).slice(0, 5);

  const totalCompletedLessons =
    progress.completedGrammarIds.length +
    progress.completedListeningIds.length +
    progress.completedMatchingIds.length +
    progress.completedReadingIds.length +
    progress.completedWritingIds.length;

  const totalAvailableLessons =
    GRAMMAR_LESSONS.length +
    LISTENING_LESSONS.length +
    MATCHING_EXERCISES.length +
    READING_PASSAGES.length +
    WRITING_EXERCISES.length;

  const todayKey = getTodayDateKey();
  const todayStats = progress.dailyProgress[todayKey] ?? {
    wordsLearned: 0,
    lessonsCompleted: 0,
    reviewsDone: 0,
  };

  const wordGoalPercent = Math.min(
    100,
    Math.round(
      ((todayStats.wordsLearned + todayStats.reviewsDone) /
        Math.max(1, progress.dailyGoalWords)) *
        100
    )
  );
  const lessonGoalPercent = Math.min(
    100,
    Math.round(
      (todayStats.lessonsCompleted / Math.max(1, progress.dailyGoalLessons)) * 100
    )
  );

  const featuredTopics = TOPICS.filter(
    (t) => t.level === progress.selectedLevel
  ).slice(0, 6);

  const a1WordsTotal = VOCABULARY.filter((w) => w.level === 'A1').length;
  const a2WordsTotal = VOCABULARY.filter((w) => w.level === 'A2').length;
  const a1Learned = VOCABULARY.filter(
    (w) => w.level === 'A1' && progress.words[w.id]?.learned
  ).length;
  const a2Learned = VOCABULARY.filter(
    (w) => w.level === 'A2' && progress.words[w.id]?.learned
  ).length;

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    setDailyGoals(goalWordsInput, goalLessonsInput);
    setEditingGoal(false);
  };

  const handlePracticeMic = () => {
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRec) {
      setSpeechText(
        'Trình duyệt hiện tại không hỗ trợ nhận diện giọng nói trực tiếp. Hãy nghe mẫu bên trên, đọc to theo phiên âm IPA và tự đối chiếu!'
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
      setSpeechText('Đang lắng nghe... Hãy đọc câu tiếng Đức bên trên!');

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setSpeechText(`Hệ thống nghe được: "${transcript}"`);
        setListeningMic(false);
      };
      recognition.onerror = () => {
        setSpeechText(
          'Không nhận diện được micro hoặc chưa cấp quyền micro. Bạn có thể luyện đọc to trực tiếp theo audio mẫu!'
        );
        setListeningMic(false);
      };
      recognition.onend = () => {
        setListeningMic(false);
      };
      recognition.start();
    } catch {
      setListeningMic(false);
    }
  };

  const currentDrill = SPEAKING_DRILLS[drillIdx];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white p-6 sm:p-10 shadow-xl">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-sky-400/10 blur-2xl pointer-events-none" />
        <div className="absolute right-16 bottom-0 w-48 h-48 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-sky-200">
              <span className="flex h-2 w-2 rounded-full bg-amber-400" />
              <span>DeutschStart • Nền tảng E-learning chuẩn CEFR A1–A2</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Học tiếng Đức từ <span className="text-amber-400">con số 0</span>
            </h1>

            <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
              Lộ trình bài bản dành riêng cho người Việt mới bắt đầu: hơn{' '}
              <strong className="text-white">{VOCABULARY.length} từ vựng</strong> theo 34 chủ đề,
              Flashcard lặp lại ngắt quãng, 24 bài ngữ pháp chuyên sâu cùng đầy đủ kỹ năng Nghe,
              Nối, Đọc, Viết — học ngay không cần đăng nhập.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/lo-trinh" className="btn-accent text-base px-6 py-3">
                <span>Bắt đầu học ngay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/tu-vung"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-all"
              >
                <BookA className="w-4 h-4 text-sky-300" />
                <span>Khám phá Từ vựng</span>
              </Link>
            </div>
          </div>

          {/* Today Snapshot Card inside Hero */}
          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-sky-200 font-semibold">
                  Tiến độ thiết bị hiện tại
                </p>
                <h2 className="text-lg font-bold text-white mt-0.5">
                  Tổng quan hôm nay
                </h2>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/30 text-amber-300 text-sm font-bold">
                <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{progress.streakDays} ngày</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-navy-950/50 p-3 border border-white/10">
                <div className="text-2xl font-extrabold text-white">{learnedWordsCount}</div>
                <div className="text-[11px] text-slate-300 mt-0.5">Từ đã học</div>
              </div>
              <div className="rounded-xl bg-navy-950/50 p-3 border border-white/10">
                <div className="text-2xl font-extrabold text-emerald-400">
                  {masteredWordsCount}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">Từ đã thuộc</div>
              </div>
              <div className="rounded-xl bg-navy-950/50 p-3 border border-white/10">
                <div className="text-2xl font-extrabold text-sky-300">
                  {totalCompletedLessons}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">Bài hoàn thành</div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-200">
                  Mục tiêu từ vựng hôm nay ({todayStats.wordsLearned + todayStats.reviewsDone}/
                  {progress.dailyGoalWords})
                </span>
                <span className="font-bold text-amber-300">{wordGoalPercent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-navy-950/70 overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${wordGoalPercent}%` }}
                />
              </div>
            </div>

            {progress.lastLesson ? (
              <Link
                to={progress.lastLesson.path}
                className="flex items-center justify-between p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors text-xs"
              >
                <div className="truncate pr-2">
                  <span className="text-sky-200 block">Bài học gần nhất:</span>
                  <span className="font-semibold text-white truncate block">
                    {progress.lastLesson.title}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-300 shrink-0" />
              </Link>
            ) : (
              <Link
                to="/tu-vung?topic=a1-begruessung"
                className="flex items-center justify-between p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors text-xs"
              >
                <div>
                  <span className="text-sky-200 block">Gợi ý khởi đầu:</span>
                  <span className="font-semibold text-white">
                    Bài 1: Begrüßung – Chào hỏi tiếng Đức
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-300 shrink-0" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Level Chooser: A1 & A2 */}
      <section className="grid md:grid-cols-2 gap-5">
        <div
          onClick={() => setSelectedLevel('A1')}
          className={`card-surface-hover p-6 cursor-pointer border-2 ${
            progress.selectedLevel === 'A1'
              ? 'border-navy-700 ring-4 ring-sky-100'
              : 'border-slate-200/80'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-navy-800">
                Sơ cấp 1 • Anfänger A1
              </span>
              <h3 className="text-xl font-bold text-navy-900 mt-3">
                Trình độ A1 – Nền tảng giao tiếp
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Làm quen bảng chữ cái, phát âm, 18 chủ đề sinh hoạt thiết yếu, chia động từ
                Präsens, mạo từ der/die/das và mẫu câu giao tiếp hằng ngày.
              </p>
            </div>
            {progress.selectedLevel === 'A1' && (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            )}
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Đã học: {a1Learned}/{a1WordsTotal} từ vựng A1
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedLevel('A1');
                navigate('/tu-vung?level=A1');
              }}
              className="font-bold text-navy-700 hover:text-navy-900 inline-flex items-center gap-1"
            >
              Vào học A1 <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div
          onClick={() => setSelectedLevel('A2')}
          className={`card-surface-hover p-6 cursor-pointer border-2 ${
            progress.selectedLevel === 'A2'
              ? 'border-amber-500 ring-4 ring-amber-50'
              : 'border-slate-200/80'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                Sơ cấp 2 • Grundlegende Kenntnisse A2
              </span>
              <h3 className="text-xl font-bold text-navy-900 mt-3">
                Trình độ A2 – Mở rộng & Thực tiễn
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Tự tin xử lý 16 chủ đề công việc, khám bệnh, tìm nhà, ngân hàng, du lịch; làm chủ
                thì quá khứ Perfekt, câu phụ weil/dass/wenn và cách Dativ.
              </p>
            </div>
            {progress.selectedLevel === 'A2' && (
              <CheckCircle2 className="w-6 h-6 text-amber-600 shrink-0" />
            )}
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Đã học: {a2Learned}/{a2WordsTotal} từ vựng A2
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedLevel('A2');
                navigate('/tu-vung?level=A2');
              }}
              className="font-bold text-amber-700 hover:text-amber-900 inline-flex items-center gap-1"
            >
              Vào học A2 <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Personal Dashboard Row: Reviews Due Today + Daily Goal + Recent Lesson */}
      <section className="grid lg:grid-cols-3 gap-5">
        {/* Words to Review Today */}
        <div className="card-surface p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-navy-900 font-bold">
                <RotateCcw className="w-5 h-5 text-amber-500" />
                <h3>Từ vựng cần ôn hôm nay</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                {dueWordIds.length} từ
              </span>
            </div>

            {dueWords.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {dueWords.map((w) => (
                  <li
                    key={w.id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-navy-900">
                        {formatGermanDisplayWord(w)}
                      </span>
                      <span className="text-slate-500 ml-2">— {w.vietnamese}</span>
                    </div>
                    <AudioButton text={formatGermanDisplayWord(w)} size="sm" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 p-4 rounded-xl bg-emerald-50/70 border border-emerald-100 text-sm text-emerald-900">
                <p className="font-semibold">Tuyệt vời! Chưa có từ nào quá hạn ôn tập.</p>
                <p className="text-xs text-emerald-700 mt-1">
                  Hãy học thêm từ mới trong mục Từ vựng hoặc Flashcard để hệ thống tự động lên lịch Spaced Repetition.
                </p>
              </div>
            )}
          </div>

          <Link
            to={dueWordIds.length > 0 ? '/flashcard?mode=due' : '/flashcard'}
            className="btn-primary w-full mt-5 text-sm"
          >
            <Layers className="w-4 h-4" />
            <span>
              {dueWordIds.length > 0
                ? `Ôn ngay ${dueWordIds.length} từ đến hạn`
                : 'Mở bộ thẻ Flashcard'}
            </span>
          </Link>
        </div>

        {/* Daily Learning Goals */}
        <div className="card-surface p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-navy-900 font-bold">
                <Target className="w-5 h-5 text-sky-600" />
                <h3>Mục tiêu học tập hằng ngày</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGoalWordsInput(progress.dailyGoalWords);
                  setGoalLessonsInput(progress.dailyGoalLessons);
                  setEditingGoal((v) => !v);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                title="Chỉnh mục tiêu"
              >
                <Settings2 className="w-4 h-4" />
              </button>
            </div>

            {editingGoal ? (
              <form onSubmit={handleSaveGoals} className="mt-4 space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Số từ vựng mỗi ngày:
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={100}
                    value={goalWordsInput}
                    onChange={(e) => setGoalWordsInput(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Số bài học/luyện tập mỗi ngày:
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={goalLessonsInput}
                    onChange={(e) => setGoalLessonsInput(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary py-1.5 px-3 text-xs flex-1">
                    Lưu mục tiêu
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGoal(false)}
                    className="btn-outline py-1.5 px-3 text-xs"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span className="text-slate-600">Từ vựng học & ôn hôm nay</span>
                    <span className="font-bold text-navy-900">
                      {todayStats.wordsLearned + todayStats.reviewsDone} / {progress.dailyGoalWords} từ
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${wordGoalPercent}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span className="text-slate-600">Bài học & bài tập hoàn thành</span>
                    <span className="font-bold text-navy-900">
                      {todayStats.lessonsCompleted} / {progress.dailyGoalLessons} bài
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-navy-700 rounded-full transition-all"
                      style={{ width: `${lessonGoalPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Tổng kho bài học đã xong:</span>
            <span className="font-bold text-navy-800">
              {totalCompletedLessons} / {totalAvailableLessons} bài
            </span>
          </div>
        </div>

        {/* Recent Activity & Quick Resume */}
        <div className="card-surface p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-navy-900 font-bold">
              <Clock className="w-5 h-5 text-emerald-600" />
              <h3>Hoạt động & Bài học gần nhất</h3>
            </div>

            {progress.activityLog.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {progress.activityLog.slice(0, 4).map((act) => (
                  <li key={act.id}>
                    <Link
                      to={act.path}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-100 transition-colors text-xs"
                    >
                      <span className="font-medium text-slate-800 truncate pr-2">
                        {act.title}
                      </span>
                      {act.scoreInfo && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-semibold shrink-0">
                          {act.scoreInfo}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-600">
                Chưa có lịch sử học tập trên trình duyệt này. Mọi bài học bạn hoàn thành sẽ tự động hiển thị tại đây!
              </div>
            )}
          </div>

          <Link to="/thong-ke" className="btn-secondary w-full mt-5 text-sm">
            <span>Xem thống kê chi tiết & Sao lưu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Featured Topics */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-navy-900">
              Chủ đề nổi bật trình độ {progress.selectedLevel}
            </h2>
            <p className="text-sm text-slate-600">
              Học từ vựng kèm mạo từ, chia động từ, phát âm và ví dụ giao tiếp thực tế
            </p>
          </div>
          <Link
            to={`/tu-vung?level=${progress.selectedLevel}`}
            className="text-sm font-bold text-navy-700 hover:text-navy-900 inline-flex items-center gap-1"
          >
            Xem tất cả 34 chủ đề <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredTopics.map((topic) => {
            const topicWords = VOCABULARY.filter((w) => w.topicId === topic.id);
            const learnedInTopic = topicWords.filter(
              (w) => progress.words[w.id]?.learned
            ).length;
            const pct =
              topicWords.length > 0
                ? Math.round((learnedInTopic / topicWords.length) * 100)
                : 0;

            return (
              <Link
                key={topic.id}
                to={`/tu-vung?topic=${topic.id}`}
                className="card-surface-hover p-5 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 text-navy-700 flex items-center justify-center group-hover:bg-navy-700 group-hover:text-white transition-colors">
                      <TopicIcon name={topic.icon} className="w-5 h-5" />
                    </div>
                    <LevelBadge level={topic.level} />
                  </div>
                  <h3 className="font-bold text-navy-900 text-base mt-3">
                    {topic.nameDe}
                  </h3>
                  <p className="text-sm font-semibold text-sky-700">{topic.nameVi}</p>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {topic.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="flex justify-between text-xs text-slate-600 mb-1.5">
                    <span>{topicWords.length} từ vựng</span>
                    <span className="font-semibold text-navy-800">{pct}% đã học</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Four Core German Skills: Hören, Lesen, Schreiben, Sprechen */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold text-navy-900">
            Rèn luyện toàn diện 4 kỹ năng chuẩn Đức ngữ
          </h2>
          <p className="text-sm text-slate-600">
            Bám sát cấu trúc bài thi chứng chỉ quốc tế Goethe-Zertifikat A1 & A2
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/luyen-nghe" className="card-surface-hover p-5 space-y-3">
            <div className="w-11 h-11 rounded-xl bg-sky-100 text-navy-800 flex items-center justify-center">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                Kỹ năng 1
              </span>
              <h3 className="text-lg font-bold text-navy-900">Hören – Nghe</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {LISTENING_LESSONS.length} bài nghe hội thoại, thông báo nhà ga, giá cả, điền từ với điều chỉnh tốc độ & transcript song ngữ.
              </p>
            </div>
            <div className="text-xs font-bold text-navy-700 inline-flex items-center gap-1 pt-1">
              Luyện nghe ngay <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          <Link to="/luyen-doc" className="card-surface-hover p-5 space-y-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <BookOpenText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Kỹ năng 2
              </span>
              <h3 className="text-lg font-bold text-navy-900">Lesen – Đọc</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {READING_PASSAGES.length} bài đọc email, thực đơn, lịch tàu, tin nhắn, quảng cáo kèm từ mới và giải thích đáp án chi tiết.
              </p>
            </div>
            <div className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 pt-1">
              Luyện đọc ngay <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          <Link to="/luyen-viet" className="card-surface-hover p-5 space-y-3">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center">
              <PenLine className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Kỹ năng 3
              </span>
              <h3 className="text-lg font-bold text-navy-900">Schreiben – Viết</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {WRITING_EXERCISES.length} bài điền từ, sắp xếp câu, viết email đặt lịch, xin nghỉ, lời mời có lưu nháp & bài mẫu.
              </p>
            </div>
            <div className="text-xs font-bold text-amber-700 inline-flex items-center gap-1 pt-1">
              Luyện viết ngay <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          <button
            type="button"
            onClick={() => {
              setSpeechText(null);
              setShowSpeakingModal(true);
            }}
            className="card-surface-hover p-5 space-y-3 text-left"
          >
            <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Kỹ năng 4
              </span>
              <h3 className="text-lg font-bold text-navy-900">Sprechen – Nói</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Luyện phát âm chuẩn IPA, nghe nhại mẫu câu giao tiếp thực tế (Shadowing) và thử phản xạ qua micro.
              </p>
            </div>
            <div className="text-xs font-bold text-indigo-700 inline-flex items-center gap-1 pt-1">
              Mở phòng luyện nói <Sparkles className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </section>

      {/* Zuordnen – Interactive Matching Highlight Banner */}
      <section className="card-surface p-6 sm:p-8 bg-gradient-to-r from-sky-50 via-white to-amber-50/60 border border-sky-200/70">
        <div className="grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-900 text-white text-xs font-semibold">
              <GitCompareArrows className="w-3.5 h-3.5 text-amber-400" />
              <span>Trò chơi học thuật • Zuordnen</span>
            </div>
            <h2 className="text-2xl font-extrabold text-navy-900">
              Luyện tập nối từ phản xạ nhanh (Zuordnen)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Ghi nhớ mạo từ <strong>der / die / das</strong>, chia ngôi động từ, cặp câu hỏi – trả lời,
              hình ảnh minh họa và từ trái nghĩa thông qua kéo thả hoặc chạm nối hai thẻ tương tác.
            </p>
          </div>
          <div className="md:col-span-4 flex md:justify-end">
            <Link to="/luyen-noi" className="btn-primary px-6 py-3">
              <GitCompareArrows className="w-4 h-4" />
              <span>Thử sức {MATCHING_EXERCISES.length} bài nối từ</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Speaking Practice Modal (Sprechen) */}
      {showSpeakingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-navy-900">
                    Sprechen – Phòng luyện phát âm & Shadowing
                  </h3>
                  <p className="text-xs text-slate-500">
                    Nghe giọng đọc de-DE, đọc nhại to và kiểm tra phát âm
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSpeakingModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <LevelBadge level={currentDrill.level} />
                <span className="text-xs font-semibold text-slate-500">
                  Mẫu câu {drillIdx + 1} / {SPEAKING_DRILLS.length}
                </span>
              </div>

              <p className="text-xl font-bold text-navy-900 leading-snug">
                {currentDrill.de}
              </p>
              <p className="text-sm font-mono text-indigo-700">{currentDrill.ipa}</p>
              <p className="text-sm text-slate-700">{currentDrill.vi}</p>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-950">
                <strong>Mẹo phát âm:</strong> {currentDrill.tip}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <AudioButton text={currentDrill.de} label="Nghe tốc độ chuẩn" rate={0.95} />
                <AudioButton text={currentDrill.de} label="Nghe chậm (0.75x)" rate={0.75} />
                <button
                  type="button"
                  onClick={handlePracticeMic}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                    listeningMic
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>{listeningMic ? 'Đang thu âm...' : 'Đọc thử bằng Micro'}</span>
                </button>
              </div>

              {speechText && (
                <div className="p-3 rounded-xl bg-white border border-indigo-200 text-xs text-slate-800 font-medium">
                  {speechText}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setSpeechText(null);
                  setDrillIdx(
                    (i) => (i - 1 + SPEAKING_DRILLS.length) % SPEAKING_DRILLS.length
                  );
                }}
                className="btn-outline text-sm"
              >
                Câu trước
              </button>
              <button
                type="button"
                onClick={() => {
                  setSpeechText(null);
                  setDrillIdx((i) => (i + 1) % SPEAKING_DRILLS.length);
                }}
                className="btn-primary text-sm"
              >
                Mẫu câu tiếp theo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
