import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  Sparkles,
  PenLine,
  Languages,
  Search,
  Plus,
} from 'lucide-react';
import { CEFRLevel, WritingExerciseType } from '../types';
import { WRITING_EXERCISES, VOCABULARY, formatGermanDisplayWord } from '../data';
import { useProgress } from '../hooks/useProgress';
import { isGermanAnswerMatch } from '../utils/germanText';
import { LevelBadge } from '../components/LevelBadge';
import { GermanCharBar } from '../components/GermanCharBar';
import { AudioButton } from '../components/AudioButton';

const TYPE_TABS: { value: 'ALL' | WritingExerciseType; label: string }[] = [
  { value: 'ALL', label: 'Tất cả bài luyện viết' },
  { value: 'fill_blank', label: 'Điền từ còn thiếu' },
  { value: 'word_order', label: 'Sắp xếp từ thành câu' },
  { value: 'translation', label: 'Dịch câu Việt → Đức' },
  { value: 'guided_writing', label: 'Viết câu, đoạn văn & Email' },
];

export const WritingPage: React.FC = () => {
  const {
    progress,
    saveWritingDraft,
    markModuleCompleted,
    setLastVisitedLesson,
  } = useProgress();

  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | WritingExerciseType>('ALL');
  const [selectedId, setSelectedId] = useState<string>(WRITING_EXERCISES[0]?.id || '');

  // Fill-in-the-blank state
  const [fillInputs, setFillInputs] = useState<Record<string, string>>({});
  const [focusedInputId, setFocusedInputId] = useState<string | null>(null);
  const [fillSubmitted, setFillSubmitted] = useState(false);

  // Word-order scramble state
  const [scrambleBuilt, setScrambleBuilt] = useState<Record<string, number[]>>({});
  const [scrambleSubmitted, setScrambleSubmitted] = useState(false);

  // Translation Việt -> Đức state
  const [transInputs, setTransInputs] = useState<Record<string, string>>({});
  const [focusedTransId, setFocusedTransId] = useState<string | null>(null);
  const [transSubmitted, setTransSubmitted] = useState(false);

  // Guided / Free writing state
  const [essayText, setEssayText] = useState('');
  const [checkedCriteria, setCheckedCriteria] = useState<Record<number, boolean>>({});
  const [showSample, setShowSample] = useState(false);
  const [draftSavedToast, setDraftSavedToast] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Mini Vietnamese <-> German Quick Dictionary state
  const [dictQuery, setDictQuery] = useState('');
  const dictMatches = useMemo(() => {
    const q = dictQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return VOCABULARY.filter(
      (w) =>
        w.vietnamese.toLowerCase().includes(q) ||
        w.german.toLowerCase().includes(q) ||
        formatGermanDisplayWord(w).toLowerCase().includes(q)
    ).slice(0, 6);
  }, [dictQuery]);

  const filteredExercises = useMemo(() => {
    return WRITING_EXERCISES.filter((w) => {
      if (levelFilter !== 'ALL' && w.level !== levelFilter) return false;
      if (typeFilter !== 'ALL' && w.type !== typeFilter) return false;
      return true;
    });
  }, [levelFilter, typeFilter]);

  const activeEx =
    filteredExercises.find((w) => w.id === selectedId) || filteredExercises[0];

  useEffect(() => {
    if (!activeEx) return;
    setFillInputs({});
    setFillSubmitted(false);
    setScrambleBuilt({});
    setScrambleSubmitted(false);
    setTransInputs({});
    setTransSubmitted(false);
    setCheckedCriteria({});
    setShowSample(false);

    const saved = progress.writingDrafts[activeEx.id]?.text || '';
    setEssayText(saved);

    setLastVisitedLesson(
      `Luyện viết: ${activeEx.title}`,
      'writing',
      '/luyen-viet'
    );
  }, [activeEx?.id, setLastVisitedLesson]);

  const handleSaveDraft = () => {
    if (!activeEx) return;
    saveWritingDraft(activeEx.id, essayText);
    setDraftSavedToast(true);
    setTimeout(() => setDraftSavedToast(false), 2200);
  };

  const insertIntoEssay = (snippet: string) => {
    if (!textareaRef.current) {
      const next = essayText + snippet;
      setEssayText(next);
      if (activeEx) saveWritingDraft(activeEx.id, next);
      return;
    }
    const el = textareaRef.current;
    const start = el.selectionStart ?? essayText.length;
    const end = el.selectionEnd ?? essayText.length;
    const next = essayText.slice(0, start) + snippet + essayText.slice(end);
    setEssayText(next);
    if (activeEx) saveWritingDraft(activeEx.id, next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  const insertFromMiniDict = (germanPhrase: string) => {
    if (activeEx?.type === 'guided_writing') {
      insertIntoEssay(germanPhrase + ' ');
    } else if (activeEx?.type === 'translation') {
      const targetId = focusedTransId || activeEx.translationItems?.[0]?.id;
      if (!targetId || transSubmitted) return;
      setTransInputs((prev) => ({
        ...prev,
        [targetId]: (prev[targetId] ? prev[targetId].trimEnd() + ' ' : '') + germanPhrase,
      }));
    }
  };

  const handleCheckFill = () => {
    if (!activeEx || !activeEx.fillItems) return;
    setFillSubmitted(true);
    const correct = activeEx.fillItems.reduce(
      (acc, item) =>
        acc +
        (isGermanAnswerMatch(
          fillInputs[item.id] || '',
          item.answer,
          item.acceptableAnswers
        )
          ? 1
          : 0),
      0
    );
    markModuleCompleted(
      'writing',
      activeEx.id,
      `Luyện viết: ${activeEx.title}`,
      '/luyen-viet',
      `${correct}/${activeEx.fillItems.length}`
    );
  };

  const getBuiltSentence = (itemId: string, words: string[]) => {
    const indices = scrambleBuilt[itemId] || [];
    return indices.map((i) => words[i]).join(' ');
  };

  const handleCheckScramble = () => {
    if (!activeEx || !activeEx.scrambleItems) return;
    setScrambleSubmitted(true);
    const correct = activeEx.scrambleItems.reduce((acc, item) => {
      const built = getBuiltSentence(item.id, item.words);
      return (
        acc +
        (isGermanAnswerMatch(built, item.answer, item.acceptableAnswers) ? 1 : 0)
      );
    }, 0);
    markModuleCompleted(
      'writing',
      activeEx.id,
      `Luyện viết: ${activeEx.title}`,
      '/luyen-viet',
      `${correct}/${activeEx.scrambleItems.length}`
    );
  };

  const handleCheckTranslation = () => {
    if (!activeEx || !activeEx.translationItems) return;
    setTransSubmitted(true);
    const correct = activeEx.translationItems.reduce(
      (acc, item) =>
        acc +
        (isGermanAnswerMatch(
          transInputs[item.id] || '',
          item.answerDe,
          item.acceptableAnswers
        )
          ? 1
          : 0),
      0
    );
    markModuleCompleted(
      'writing',
      activeEx.id,
      `Luyện viết dịch: ${activeEx.title}`,
      '/luyen-viet',
      `${correct}/${activeEx.translationItems.length}`
    );
  };

  const handleCompleteFreeWriting = () => {
    if (!activeEx) return;
    saveWritingDraft(activeEx.id, essayText);
    const wordCount = essayText.trim().split(/\s+/).filter(Boolean).length;
    markModuleCompleted(
      'writing',
      activeEx.id,
      `Luyện viết: ${activeEx.title}`,
      '/luyen-viet',
      `${wordCount} từ`
    );
    setShowSample(true);
  };

  const essayWordCount = essayText.trim()
    ? essayText.trim().split(/\s+/).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Luyện viết tiếng Đức – Schreiben ({WRITING_EXERCISES.length} bài)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Điền từ, sắp xếp câu, <strong>dịch câu Việt → Đức</strong> và viết Email/đoạn văn tích hợp từ điển mini tra cứu nhanh & lưu nháp tự động.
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

      {/* Type Tabs */}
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
        {/* Exercise List */}
        <div className="lg:col-span-4 card-surface p-4 space-y-2 max-h-[600px] overflow-y-auto">
          {filteredExercises.map((ex) => {
            const isSelected = activeEx?.id === ex.id;
            const isDone = progress.completedWritingIds.includes(ex.id);
            const hasDraft = Boolean(progress.writingDrafts[ex.id]?.text);

            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setSelectedId(ex.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                  isSelected
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white hover:bg-slate-50 border-slate-200/80 text-slate-800'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-amber-400 text-navy-950'
                          : 'bg-sky-100 text-navy-800'
                      }`}
                    >
                      {ex.level}
                    </span>
                    <span
                      className={`text-[11px] font-medium truncate ${
                        isSelected ? 'text-sky-200' : 'text-slate-500'
                      }`}
                    >
                      {ex.categoryLabel}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold">{ex.title}</div>
                  {hasDraft && !isDone && (
                    <span className="inline-block text-[10px] font-semibold text-amber-500">
                      • Có bản nháp đã lưu
                    </span>
                  )}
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

        {/* Workspace */}
        {activeEx ? (
          <div className="lg:col-span-8 space-y-6">
            {/* Prompt & Vocabulary Hints */}
            <div className="card-surface p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LevelBadge level={activeEx.level} />
                  <span className="text-xs font-bold text-sky-700">
                    {activeEx.categoryLabel}
                  </span>
                </div>
                {progress.completedWritingIds.includes(activeEx.id) && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900">
                  {activeEx.title}
                </h2>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                  <strong>Đề bài:</strong> {activeEx.promptVi}
                </p>
              </div>

              {activeEx.promptDe && (
                <div className="p-4 rounded-2xl bg-navy-50/70 border border-navy-100 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-navy-700">
                    Tình huống tiếng Đức (Aufgabe):
                  </div>
                  <p className="text-sm font-semibold text-navy-950">
                    {activeEx.promptDe}
                  </p>
                  {activeEx.bulletPoints && activeEx.bulletPoints.length > 0 && (
                    <ul className="list-disc list-inside text-xs sm:text-sm text-slate-700 space-y-1 pt-1">
                      {activeEx.bulletPoints.map((bp, i) => (
                        <li key={i}>{bp}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Vocab Hints */}
              {activeEx.vocabHints.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>
                      Gợi ý từ vựng & cấu trúc câu{' '}
                      {(activeEx.type === 'guided_writing' ||
                        activeEx.type === 'translation') &&
                        '(Nhấn để chèn nhanh)'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeEx.vocabHints.map((vh, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => insertFromMiniDict(vh.de)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-sky-50 border border-slate-200 text-xs text-left transition-colors"
                      >
                        <strong className="text-navy-900">{vh.de}</strong>
                        <span className="text-slate-500"> — {vh.vi}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Mini Dictionary Việt <-> Đức right inside Writing */}
              {(activeEx.type === 'guided_writing' ||
                activeEx.type === 'translation') && (
                <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200/80 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-900">
                    <Languages className="w-4 h-4 text-sky-600" />
                    <span>Từ điển mini Việt ↔ Đức (Tra nhanh & chèn vào bài viết)</span>
                  </div>
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={dictQuery}
                      onChange={(e) => setDictQuery(e.target.value)}
                      placeholder="Gõ từ tiếng Việt (vd: đặt lịch, cảm ơn, tàu, bệnh) hoặc tiếng Đức..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-sky-200 bg-white text-xs sm:text-sm outline-none focus:border-navy-600"
                    />
                  </div>
                  {dictMatches.length > 0 && (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {dictMatches.map((w) => {
                        const displayDe = formatGermanDisplayWord(w);
                        return (
                          <div
                            key={w.id}
                            className="p-2.5 rounded-xl bg-white border border-sky-200/70 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-navy-900 truncate">
                                {displayDe}
                              </div>
                              <div className="text-slate-600 truncate">
                                {w.vietnamese}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <AudioButton text={displayDe} size="sm" />
                              <button
                                type="button"
                                onClick={() => insertFromMiniDict(displayDe)}
                                className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg bg-navy-800 hover:bg-navy-900 text-white font-bold text-[11px]"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Chèn</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* MODE 1: FILL IN THE BLANK */}
            {activeEx.type === 'fill_blank' && activeEx.fillItems && (
              <div className="card-surface p-6 space-y-5">
                <GermanCharBar
                  onInsert={(ch) => {
                    const id = focusedInputId || activeEx.fillItems?.[0]?.id;
                    if (!id || fillSubmitted) return;
                    setFillInputs((prev) => ({
                      ...prev,
                      [id]: (prev[id] || '') + ch,
                    }));
                  }}
                />

                <div className="space-y-4">
                  {activeEx.fillItems.map((item, idx) => {
                    const userVal = fillInputs[item.id] || '';
                    const isOk = isGermanAnswerMatch(
                      userVal,
                      item.answer,
                      item.acceptableAnswers
                    );

                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-navy-900">
                          <span>{idx + 1}.</span>
                          <span>{item.sentenceBefore}</span>
                          <input
                            type="text"
                            disabled={fillSubmitted}
                            value={userVal}
                            onFocus={() => setFocusedInputId(item.id)}
                            onChange={(e) =>
                              setFillInputs((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            placeholder={item.hint}
                            className={`px-3 py-1.5 rounded-lg border text-sm font-bold w-40 outline-none ${
                              fillSubmitted
                                ? isOk
                                  ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                                  : 'bg-rose-100 border-rose-500 text-rose-900'
                                : 'bg-white border-slate-300 focus:border-navy-700'
                            }`}
                          />
                          <span>{item.sentenceAfter}</span>
                        </div>

                        {fillSubmitted && (
                          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                            <div>
                              <strong className="text-emerald-700">
                                Đáp án chuẩn: {item.answer}
                              </strong>
                            </div>
                            <p className="text-slate-600">{item.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3">
                  {!fillSubmitted ? (
                    <button
                      type="button"
                      onClick={handleCheckFill}
                      className="btn-primary text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Kiểm tra đáp án</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setFillInputs({});
                        setFillSubmitted(false);
                      }}
                      className="btn-secondary text-sm"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Làm lại</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* MODE 2: WORD ORDER SCRAMBLE */}
            {activeEx.type === 'word_order' && activeEx.scrambleItems && (
              <div className="card-surface p-6 space-y-5">
                <p className="text-xs text-slate-500 font-medium">
                  Nhấn vào từng thẻ từ bên dưới theo đúng trật tự câu tiếng Đức. Nhấn vào từ trên khung câu để bỏ chọn.
                </p>

                <div className="space-y-5">
                  {activeEx.scrambleItems.map((item, idx) => {
                    const chosenIndices = scrambleBuilt[item.id] || [];
                    const builtStr = getBuiltSentence(item.id, item.words);
                    const isOk = isGermanAnswerMatch(
                      builtStr,
                      item.answer,
                      item.acceptableAnswers
                    );

                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
                      >
                        <div className="text-xs font-semibold text-sky-700">
                          Câu {idx + 1} — Nghĩa: „{item.translationVi}“
                        </div>

                        <div
                          className={`min-h-[50px] p-3 rounded-xl border-2 flex flex-wrap items-center gap-2 ${
                            scrambleSubmitted
                              ? isOk
                                ? 'bg-emerald-50 border-emerald-400'
                                : 'bg-rose-50 border-rose-400'
                              : 'bg-white border-dashed border-slate-300'
                          }`}
                        >
                          {chosenIndices.length === 0 ? (
                            <span className="text-xs text-slate-400">
                              Chọn các từ bên dưới để ghép thành câu hoàn chỉnh...
                            </span>
                          ) : (
                            chosenIndices.map((wordIdx, pos) => (
                              <button
                                key={`${wordIdx}-${pos}`}
                                type="button"
                                disabled={scrambleSubmitted}
                                onClick={() =>
                                  setScrambleBuilt((prev) => ({
                                    ...prev,
                                    [item.id]: (prev[item.id] || []).filter(
                                      (_, i) => i !== pos
                                    ),
                                  }))
                                }
                                className="px-3 py-1 rounded-lg bg-navy-800 text-white text-xs sm:text-sm font-bold shadow-xs"
                              >
                                {item.words[wordIdx]}
                              </button>
                            ))
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {item.words.map((w, wordIdx) => {
                            const used = chosenIndices.includes(wordIdx);
                            return (
                              <button
                                key={wordIdx}
                                type="button"
                                disabled={used || scrambleSubmitted}
                                onClick={() =>
                                  setScrambleBuilt((prev) => ({
                                    ...prev,
                                    [item.id]: [...(prev[item.id] || []), wordIdx],
                                  }))
                                }
                                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-all ${
                                  used
                                    ? 'bg-slate-100 text-slate-300 border-slate-200'
                                    : 'bg-white hover:bg-sky-50 text-navy-900 border-slate-300'
                                }`}
                              >
                                {w}
                              </button>
                            );
                          })}
                        </div>

                        {scrambleSubmitted && (
                          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                            <div className="font-bold text-emerald-700">
                              Câu chuẩn: {item.answer}
                            </div>
                            <p className="text-slate-600">{item.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3">
                  {!scrambleSubmitted ? (
                    <button
                      type="button"
                      onClick={handleCheckScramble}
                      className="btn-primary text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Chấm điểm sắp xếp câu</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setScrambleBuilt({});
                        setScrambleSubmitted(false);
                      }}
                      className="btn-secondary text-sm"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Ghép lại</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* MODE 3: VIETNAMESE -> GERMAN TRANSLATION */}
            {activeEx.type === 'translation' && activeEx.translationItems && (
              <div className="card-surface p-6 space-y-5">
                <GermanCharBar
                  onInsert={(ch) => {
                    const id = focusedTransId || activeEx.translationItems?.[0]?.id;
                    if (!id || transSubmitted) return;
                    setTransInputs((prev) => ({
                      ...prev,
                      [id]: (prev[id] || '') + ch,
                    }));
                  }}
                />

                <div className="space-y-4">
                  {activeEx.translationItems.map((item, idx) => {
                    const userVal = transInputs[item.id] || '';
                    const isOk = isGermanAnswerMatch(
                      userVal,
                      item.answerDe,
                      item.acceptableAnswers
                    );

                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5"
                      >
                        <div className="text-sm font-bold text-navy-900">
                          Câu {idx + 1}: „{item.sentenceVi}“
                        </div>
                        <p className="text-xs text-slate-500">
                          Gợi ý: {item.hint}
                        </p>

                        <input
                          type="text"
                          disabled={transSubmitted}
                          value={userVal}
                          onFocus={() => setFocusedTransId(item.id)}
                          onChange={(e) =>
                            setTransInputs((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Viết bản dịch tiếng Đức của bạn..."
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold outline-none ${
                            transSubmitted
                              ? isOk
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                : 'bg-rose-50 border-rose-400 text-rose-900'
                              : 'bg-white border-slate-300 focus:border-navy-700'
                          }`}
                        />

                        {transSubmitted && (
                          <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <strong className="text-emerald-700 text-sm">
                                Đáp án tham khảo: {item.answerDe}
                              </strong>
                              <AudioButton text={item.answerDe} size="sm" />
                            </div>
                            <p className="text-slate-600">{item.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3">
                  {!transSubmitted ? (
                    <button
                      type="button"
                      onClick={handleCheckTranslation}
                      className="btn-primary text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Kiểm tra bản dịch</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setTransInputs({});
                        setTransSubmitted(false);
                      }}
                      className="btn-secondary text-sm"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Dịch lại</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* MODE 4: GUIDED / FREE WRITING */}
            {activeEx.type === 'guided_writing' && (
              <div className="card-surface p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <GermanCharBar onInsert={insertIntoEssay} />
                  <span className="text-xs font-semibold text-slate-500">
                    Độ dài hiện tại: <strong className="text-navy-900">{essayWordCount}</strong> từ
                  </span>
                </div>

                <textarea
                  ref={textareaRef}
                  rows={8}
                  value={essayText}
                  onChange={(e) => {
                    setEssayText(e.target.value);
                    saveWritingDraft(activeEx.id, e.target.value);
                  }}
                  placeholder="Nhập bài viết tiếng Đức của bạn tại đây... (Bản nháp được lưu tự động trên trình duyệt)"
                  className="w-full p-4 rounded-2xl border border-slate-300 focus:border-navy-700 focus:ring-2 focus:ring-sky-100 outline-none text-sm leading-relaxed"
                />

                <p className="text-xs text-slate-500">
                  Lưu ý: Với bài viết tự do, có nhiều cách diễn đạt đúng khác nhau. Hãy sử dụng bảng tiêu chí tự kiểm tra và đối chiếu với bài mẫu tham khảo bên dưới.
                </p>

                {activeEx.checklist && activeEx.checklist.length > 0 && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-navy-800">
                      Tiêu chí tự rà soát bài viết:
                    </div>
                    {activeEx.checklist.map((crit, i) => (
                      <label
                        key={i}
                        className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(checkedCriteria[i])}
                          onChange={(e) =>
                            setCheckedCriteria((prev) => ({
                              ...prev,
                              [i]: e.target.checked,
                            }))
                          }
                          className="rounded border-slate-300 text-navy-700"
                        />
                        <span>{crit}</span>
                      </label>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCompleteFreeWriting}
                      disabled={essayWordCount < 3}
                      className="btn-primary text-sm"
                    >
                      <PenLine className="w-4 h-4" />
                      <span>Hoàn thành & Đối chiếu bài mẫu</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      className="btn-outline text-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>{draftSavedToast ? 'Đã lưu nháp!' : 'Lưu bản nháp'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSample((v) => !v)}
                    className="btn-secondary text-xs py-2 px-3.5"
                  >
                    {showSample ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Ẩn bài mẫu</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Xem bài mẫu tham khảo</span>
                      </>
                    )}
                  </button>
                </div>

                {showSample && activeEx.sampleAnswerDe && (
                  <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                        Bài mẫu tham khảo (Musterlösung)
                      </span>
                      <AudioButton
                        text={activeEx.sampleAnswerDe}
                        size="sm"
                        label="Nghe bài mẫu"
                      />
                    </div>
                    <p className="text-sm text-navy-950 font-medium whitespace-pre-line leading-relaxed">
                      {activeEx.sampleAnswerDe}
                    </p>
                    {activeEx.sampleAnswerVi && (
                      <p className="text-xs text-slate-600 border-t border-emerald-200/70 pt-2.5 whitespace-pre-line">
                        <strong>Tạm dịch:</strong> {activeEx.sampleAnswerVi}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
