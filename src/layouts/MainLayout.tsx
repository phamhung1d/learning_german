import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import {
  Home,
  Map,
  BookA,
  Layers,
  Scale,
  Headphones,
  GitCompareArrows,
  BookOpenText,
  PenLine,
  Mic,
  ClipboardCheck,
  BarChart3,
  Menu,
  X,
  Flame,
  RotateCcw,
} from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { speechService } from '../services/speechService';

interface NavItem {
  to: string;
  label: string;
  subDe: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Trang chủ', subDe: 'Startseite', icon: Home },
  { to: '/lo-trinh', label: 'Lộ trình học', subDe: 'Lernpfad', icon: Map },
  { to: '/tu-vung', label: 'Từ vựng', subDe: 'Wortschatz', icon: BookA },
  { to: '/flashcard', label: 'Flashcard', subDe: 'Lernkarten', icon: Layers },
  { to: '/ngu-phap', label: 'Ngữ pháp', subDe: 'Grammatik', icon: Scale },
  { to: '/luyen-nghe', label: 'Luyện nghe', subDe: 'Hören', icon: Headphones },
  { to: '/luyen-noi', label: 'Luyện nối', subDe: 'Zuordnen', icon: GitCompareArrows },
  { to: '/luyen-doc', label: 'Luyện đọc', subDe: 'Lesen', icon: BookOpenText },
  { to: '/luyen-viet', label: 'Luyện viết', subDe: 'Schreiben', icon: PenLine },
  { to: '/sprechen', label: 'Luyện nói', subDe: 'Sprechen', icon: Mic },
  { to: '/kiem-tra', label: 'Kiểm tra', subDe: 'Prüfung', icon: ClipboardCheck },
  { to: '/thong-ke', label: 'Thống kê học tập', subDe: 'Statistik', icon: BarChart3 },
];

export const MainLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { progress, setSelectedLevel, getDueReviewWordIds } = useProgress();

  const dueCount = getDueReviewWordIds().length;

  useEffect(() => {
    setMobileOpen(false);
    speechService.stop();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-navy-900 text-white z-30 shadow-xl">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 px-5 py-5 border-b border-white/10 hover:bg-white/5 transition-colors"
        >
          <div className="w-10 h-10 rounded-xl bg-white/10 flex flex-col items-center justify-center relative overflow-hidden border border-white/15 shrink-0">
            <span className="text-lg font-extrabold tracking-tight text-white">D</span>
            <div className="flex w-7 h-1 rounded-full overflow-hidden mt-0.5">
              <span className="flex-1 bg-slate-950" />
              <span className="flex-1 bg-red-500" />
              <span className="flex-1 bg-amber-400" />
            </div>
          </div>
          <div>
            <div className="font-extrabold text-lg tracking-tight leading-none">
              Deutsch<span className="text-amber-400">Start</span>
            </div>
            <div className="text-[11px] text-sky-200/80 mt-1 font-medium">
              Tiếng Đức A1–A2 cho người Việt
            </div>
          </div>
        </Link>

        {/* Level Switcher */}
        <div className="px-4 py-3 border-b border-white/10">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">
            Trình độ đang chọn
          </div>
          <div className="grid grid-cols-2 gap-1.5 bg-navy-950/70 p-1 rounded-xl border border-white/10">
            {(['A1', 'A2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                  progress.selectedLevel === lvl
                    ? 'bg-amber-400 text-navy-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Trình độ {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-sky-500/20 text-white border border-sky-400/30 shadow-sm'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0 text-sky-300 group-hover:text-amber-300 transition-colors" />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.to === '/flashcard' && dueCount > 0 ? (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-400 text-navy-950">
                    {dueCount}
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400 group-hover:text-slate-300">
                    {item.subDe}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Streak Summary */}
        <div className="p-4 border-t border-white/10 bg-navy-950/50">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-amber-300 font-semibold">
              <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>Chuỗi ngày học: {progress.streakDays} ngày</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Lưu tự động trên trình duyệt này
          </p>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-navy-900 text-white px-4 py-3 flex items-center justify-between shadow-md">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex flex-col items-center justify-center border border-white/15">
            <span className="text-sm font-extrabold text-white leading-none">D</span>
            <div className="flex w-5 h-0.5 rounded-full overflow-hidden mt-0.5">
              <span className="flex-1 bg-slate-950" />
              <span className="flex-1 bg-red-500" />
              <span className="flex-1 bg-amber-400" />
            </div>
          </div>
          <span className="font-extrabold text-base tracking-tight">
            Deutsch<span className="text-amber-400">Start</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
            <Flame className="w-3.5 h-3.5 fill-amber-400" />
            <span>{progress.streakDays}</span>
          </div>
          {dueCount > 0 && (
            <Link
              to="/flashcard?mode=due"
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-navy-950 text-xs font-bold"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{dueCount}</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Mở menu điều hướng"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-navy-900 text-white h-full flex flex-col z-50 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
              <span className="font-extrabold text-lg">
                Deutsch<span className="text-amber-400">Start</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-white/10">
              <div className="grid grid-cols-2 gap-1.5 bg-navy-950 p-1 rounded-xl">
                {(['A1', 'A2'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={`py-1.5 rounded-lg text-xs font-bold ${
                      progress.selectedLevel === lvl
                        ? 'bg-amber-400 text-navy-950'
                        : 'text-slate-300'
                    }`}
                  >
                    Trình độ {lvl}
                  </button>
                ))}
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                        isActive
                          ? 'bg-sky-500/20 text-white border border-sky-400/30'
                          : 'text-slate-300 hover:bg-white/10'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-sky-300" />
                      <span>{item.label}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{item.subDe}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Desktop Top Utility Bar */}
        <div className="hidden lg:flex items-center justify-between px-8 py-3.5 bg-white border-b border-slate-200/80 sticky top-0 z-20">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-semibold text-navy-800">
              Học tự do • Không cần tài khoản
            </span>
            <span className="text-slate-300">|</span>
            <span>Tiến độ lưu riêng tư trên trình duyệt của bạn</span>
          </div>
          <div className="flex items-center gap-3">
            {dueCount > 0 && (
              <Link
                to="/flashcard?mode=due"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                <span>Cần ôn hôm nay: {dueCount} từ</span>
              </Link>
            )}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Streak: {progress.streakDays} ngày</span>
            </div>
          </div>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 sm:px-8 py-5 mt-12">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-bold text-navy-900">DeutschStart</span>
              <span>— Nền tảng tự học tiếng Đức chuẩn CEFR A1–A2 dành cho người Việt.</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/lo-trinh" className="hover:text-navy-700">
                Lộ trình A1–A2
              </Link>
              <Link to="/tu-vung" className="hover:text-navy-700">
                340+ Từ vựng
              </Link>
              <Link to="/thong-ke" className="hover:text-navy-700">
                Sao lưu & Khôi phục JSON
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
