import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  BookA,
  Scale,
  Headphones,
  BookOpenText,
  PenLine,
  ClipboardCheck,
  ArrowRight,
  Award,
} from 'lucide-react';
import { CEFRLevel } from '../types';
import { useProgress } from '../hooks/useProgress';
import { GRAMMAR_LESSONS, TOPICS, VOCABULARY } from '../data';
import { LevelBadge } from '../components/LevelBadge';
import { TopicIcon } from '../components/TopicIcon';

interface StageConfig {
  id: string;
  level: CEFRLevel;
  stageNumber: number;
  title: string;
  subtitle: string;
  topicIds: string[];
  grammarOrders: number[];
  practiceLinks: { label: string; to: string; type: string }[];
}

const ROADMAP_STAGES: StageConfig[] = [
  {
    id: 'stage-a1-1',
    level: 'A1',
    stageNumber: 1,
    title: 'Làm quen & Giao tiếp căn bản',
    subtitle: 'Chào hỏi, giới thiệu bản thân, số đếm, gia đình, quốc gia & nghề nghiệp.',
    topicIds: [
      'a1-begruessung',
      'a1-vorstellung',
      'a1-zahlen',
      'a1-familie',
      'a1-laender',
      'a1-berufe',
    ],
    grammarOrders: [1, 2, 3, 8, 9],
    practiceLinks: [
      { label: 'Flashcard phản xạ A1', to: '/flashcard?level=A1', type: 'flashcard' },
      { label: 'Luyện nghe hội thoại chào hỏi', to: '/luyen-nghe', type: 'listening' },
      { label: 'Viết câu giới thiệu bản thân', to: '/luyen-viet', type: 'writing' },
    ],
  },
  {
    id: 'stage-a1-2',
    level: 'A1',
    stageNumber: 2,
    title: 'Đời sống sinh hoạt & Mua sắm',
    subtitle: 'Trường học, nhà cửa, ẩm thực, mua sắm, quần áo và nhịp sống hằng ngày.',
    topicIds: [
      'a1-schule',
      'a1-wohnen',
      'a1-essen',
      'a1-einkaufen',
      'a1-kleidung',
      'a1-tagesablauf',
    ],
    grammarOrders: [4, 5, 6, 7, 10, 11],
    practiceLinks: [
      { label: 'Luyện nối mạo từ der/die/das', to: '/luyen-noi', type: 'matching' },
      { label: 'Đọc thực đơn & quảng cáo', to: '/luyen-doc', type: 'reading' },
      { label: 'Miêu tả một ngày của bạn', to: '/luyen-viet', type: 'writing' },
    ],
  },
  {
    id: 'stage-a1-3',
    level: 'A1',
    stageNumber: 3,
    title: 'Di chuyển, Thành phố & Hoàn tất A1',
    subtitle: 'Sở thích, thời tiết, tàu xe, nhà hàng, giờ giấc & tổng ôn thi A1.',
    topicIds: [
      'a1-freizeit',
      'a1-wetter',
      'a1-verkehr',
      'a1-stadt',
      'a1-restaurant',
      'a1-uhrzeit',
    ],
    grammarOrders: [12, 13],
    practiceLinks: [
      { label: 'Nghe thông báo giờ tàu & giá vé', to: '/luyen-nghe', type: 'listening' },
      { label: 'Viết email mời bạn & đặt lịch', to: '/luyen-viet', type: 'writing' },
      { label: 'Thi thử Tổng hợp A1', to: '/kiem-tra', type: 'quiz' },
    ],
  },
  {
    id: 'stage-a2-1',
    level: 'A2',
    stageNumber: 4,
    title: 'Du lịch, Sức khỏe & Y tế',
    subtitle: 'Sân bay, chăm sóc sức khỏe, cơ thể người, khám bác sĩ & kỳ nghỉ.',
    topicIds: [
      'a2-reisen',
      'a2-gesundheit',
      'a2-koerper',
      'a2-arztbesuch',
      'a2-urlaub',
    ],
    grammarOrders: [1, 2, 5, 6],
    practiceLinks: [
      { label: 'Đọc hiểu đặt phòng khách sạn & lịch tàu', to: '/luyen-doc', type: 'reading' },
      { label: 'Viết email xin nghỉ / dời lịch khám', to: '/luyen-viet', type: 'writing' },
    ],
  },
  {
    id: 'stage-a2-2',
    level: 'A2',
    stageNumber: 5,
    title: 'Công việc, Thuê nhà & Giao dịch',
    subtitle: 'Môi trường công sở, hồ sơ xin việc, tìm thuê căn hộ, ngân hàng & lịch hẹn.',
    topicIds: [
      'a2-arbeit',
      'a2-bewerbung',
      'a2-wohnungssuche',
      'a2-bank-post',
      'a2-termine',
    ],
    grammarOrders: [3, 4, 7, 11],
    practiceLinks: [
      { label: 'Nghe hội thoại công sở & dịch vụ', to: '/luyen-nghe', type: 'listening' },
      { label: 'Luyện nối động từ & giới từ', to: '/luyen-noi', type: 'matching' },
    ],
  },
  {
    id: 'stage-a2-3',
    level: 'A2',
    stageNumber: 6,
    title: 'Cảm xúc, Quá khứ, Tương lai & Đích đến A2',
    subtitle: 'Tính cách, cảm xúc, kể chuyện quá khứ, kế hoạch tương lai và xử lý sự cố.',
    topicIds: [
      'a2-persoenlichkeit',
      'a2-gefuehle',
      'a2-vergangenheit',
      'a2-zukunft',
      'a2-dienstleistungen',
      'a2-probleme',
    ],
    grammarOrders: [8, 9, 10],
    practiceLinks: [
      { label: 'Luyện nối cặp tính từ trái nghĩa', to: '/luyen-noi', type: 'matching' },
      { label: 'Đề thi Tổng hợp trình độ A2', to: '/kiem-tra', type: 'quiz' },
    ],
  },
];

export const RoadmapPage: React.FC = () => {
  const { progress } = useProgress();
  const [filterLevel, setFilterLevel] = useState<'ALL' | CEFRLevel>('ALL');

  const visibleStages = ROADMAP_STAGES.filter(
    (s) => filterLevel === 'ALL' || s.level === filterLevel
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="card-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700">
            <Award className="w-4 h-4" />
            <span>Lộ trình chuẩn CEFR Châu Âu</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Lộ trình chinh phục tiếng Đức A1 – A2
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            6 chặng học tập tuần tự từ con số 0 đến giao tiếp độc lập A2. Mỗi chặng kết hợp chặt chẽ
            Từ vựng chủ đề, Ngữ pháp cốt lõi và thực hành 4 kỹ năng.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl self-start">
          {(['ALL', 'A1', 'A2'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterLevel(tab)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                filterLevel === tab
                  ? 'bg-navy-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {tab === 'ALL' ? 'Toàn bộ A1–A2' : `Trình độ ${tab}`}
            </button>
          ))}
        </div>
      </div>

      {/* Stages Timeline */}
      <div className="space-y-6">
        {visibleStages.map((stage) => {
          const stageTopics = TOPICS.filter((t) => stage.topicIds.includes(t.id));
          const stageGrammar = GRAMMAR_LESSONS.filter(
            (g) => g.level === stage.level && stage.grammarOrders.includes(g.order)
          );
          const stageWords = VOCABULARY.filter((w) => stage.topicIds.includes(w.topicId));
          const learnedStageWords = stageWords.filter(
            (w) => progress.words[w.id]?.learned
          ).length;
          const completedStageGrammar = stageGrammar.filter((g) =>
            progress.completedGrammarIds.includes(g.id)
          ).length;

          const totalItems = stageWords.length + stageGrammar.length;
          const doneItems = learnedStageWords + completedStageGrammar;
          const stagePct =
            totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

          return (
            <div key={stage.id} className="card-surface p-6 sm:p-7 space-y-6">
              {/* Stage Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 rounded-lg bg-navy-900 text-white text-xs font-bold">
                      Chặng {stage.stageNumber}
                    </span>
                    <LevelBadge level={stage.level} />
                    <span className="text-xs font-semibold text-emerald-700">
                      Hoàn thành {stagePct}%
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-navy-900 pt-1">
                    {stage.title}
                  </h2>
                  <p className="text-sm text-slate-600">{stage.subtitle}</p>
                </div>

                <div className="w-full sm:w-48">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Tiến độ chặng</span>
                    <span className="font-bold text-navy-900">{stagePct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${stagePct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                {/* Vocabulary Topics in Stage */}
                <div className="lg:col-span-6 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                    <BookA className="w-4 h-4 text-sky-600" />
                    <span>Chủ đề Từ vựng ({stageTopics.length} chủ đề)</span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {stageTopics.map((t) => {
                      const tWords = VOCABULARY.filter((w) => w.topicId === t.id);
                      const tLearned = tWords.filter(
                        (w) => progress.words[w.id]?.learned
                      ).length;
                      const isDone = tWords.length > 0 && tLearned === tWords.length;

                      return (
                        <Link
                          key={t.id}
                          to={`/tu-vung?topic=${t.id}`}
                          className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 hover:border-navy-600 hover:bg-sky-50/40 transition-all"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <TopicIcon
                              name={t.icon}
                              className="w-4 h-4 text-navy-700 shrink-0"
                            />
                            <div className="truncate">
                              <div className="text-xs font-bold text-navy-900 truncate">
                                {t.nameDe}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {t.nameVi} ({tLearned}/{tWords.length})
                              </div>
                            </div>
                          </div>
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Grammar & Skills in Stage */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                      <Scale className="w-4 h-4 text-amber-600" />
                      <span>Ngữ pháp trọng tâm ({stageGrammar.length} chuyên đề)</span>
                    </div>
                    <div className="space-y-2">
                      {stageGrammar.map((g) => {
                        const done = progress.completedGrammarIds.includes(g.id);
                        return (
                          <Link
                            key={g.id}
                            to={`/ngu-phap?lesson=${g.id}`}
                            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-amber-50/60 border border-slate-200/70 text-xs transition-colors"
                          >
                            <span className="font-semibold text-slate-800">
                              {g.titleVi} <span className="text-slate-400">({g.titleDe})</span>
                            </span>
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Thực hành kỹ năng khuyên dùng
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {stage.practiceLinks.map((pl) => {
                        const Icon =
                          pl.type === 'listening'
                            ? Headphones
                            : pl.type === 'reading'
                            ? BookOpenText
                            : pl.type === 'writing'
                            ? PenLine
                            : ClipboardCheck;
                        return (
                          <Link
                            key={pl.label}
                            to={pl.to}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-navy-800 border border-sky-200/80 text-xs font-semibold transition-colors"
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{pl.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
