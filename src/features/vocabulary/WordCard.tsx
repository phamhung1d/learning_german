import React, { useState } from 'react';
import {
  Heart,
  CheckCircle2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ArrowLeftRight,
} from 'lucide-react';
import { TopicInfo, VocabWord, WordSRSState } from '../../types';
import { formatGermanDisplayWord } from '../../data';
import { AudioButton } from '../../components/AudioButton';
import { ArticleBadge, LevelBadge, PosBadge } from '../../components/LevelBadge';

interface WordCardProps {
  word: VocabWord;
  topic?: TopicInfo;
  srs?: WordSRSState;
  onToggleFavorite: (id: string) => void;
  onToggleMastered: (id: string, label: string) => void;
  onToggleReview: (id: string) => void;
}

export const WordCard: React.FC<WordCardProps> = ({
  word,
  topic,
  srs,
  onToggleFavorite,
  onToggleMastered,
  onToggleReview,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const fullGerman = formatGermanDisplayWord(word);

  const isFav = Boolean(srs?.favorite);
  const isMastered = Boolean(srs?.mastered);
  const inReview = Boolean(srs?.inReviewQueue);

  return (
    <div
      className={`card-surface p-5 flex flex-col justify-between transition-all ${
        isMastered ? 'border-emerald-300/80 bg-emerald-50/20' : ''
      }`}
    >
      <div className="space-y-3">
        {/* Top Metadata & Quick Actions */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <LevelBadge level={word.level} />
            <PosBadge pos={word.partOfSpeech} />
            {word.partOfSpeech === 'noun' && <ArticleBadge article={word.article} />}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(word.id)}
              title={isFav ? 'Bỏ yêu thích' : 'Đánh dấu yêu thích'}
              className={`p-1.5 rounded-lg border transition-colors ${
                isFav
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => onToggleReview(word.id)}
              title={
                inReview ? 'Gỡ khỏi danh sách cần ôn' : 'Thêm vào danh sách ôn tập'
              }
              className={`p-1.5 rounded-lg border transition-colors ${
                inReview
                  ? 'bg-amber-100 border-amber-300 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-amber-600'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onToggleMastered(word.id, fullGerman)}
              title={isMastered ? 'Đã thuộc (nhấn để đặt lại)' : 'Đánh dấu đã thuộc'}
              className={`p-1.5 rounded-lg border transition-colors ${
                isMastered
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-emerald-600'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Word & Audio */}
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              {word.emoji && <span className="text-xl">{word.emoji}</span>}
              <h3 className="text-xl font-extrabold text-navy-900 leading-tight">
                {fullGerman}
              </h3>
            </div>
            <p className="text-xs font-mono text-slate-500">{word.pronunciation}</p>
            <p className="text-base font-bold text-sky-700 pt-1">{word.vietnamese}</p>
          </div>

          <AudioButton text={fullGerman} size="sm" label="Nghe" />
        </div>

        {/* Specific Grammatical Metadata */}
        <div className="space-y-1.5 text-xs">
          {topic && (
            <div className="text-slate-500">
              Chủ đề:{' '}
              <span className="font-semibold text-slate-700">
                {topic.nameDe} – {topic.nameVi}
              </span>
            </div>
          )}

          {word.partOfSpeech === 'noun' && word.plural && (
            <div className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
              Số nhiều (Plural): <strong className="text-navy-900">{word.plural}</strong>
            </div>
          )}

          {word.partOfSpeech === 'adjective' && word.antonym && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200/70 font-medium">
              <ArrowLeftRight className="w-3.5 h-3.5 text-amber-600" />
              <span>
                Trái nghĩa: <strong>{word.antonym}</strong>
              </span>
            </div>
          )}

          {word.partOfSpeech === 'verb' && word.infinitive && (
            <div className="inline-block px-2.5 py-1 rounded-lg bg-sky-50 text-navy-800 font-medium">
              Nguyên mẫu: <strong>{word.infinitive}</strong>
            </div>
          )}
        </div>

        {/* Example Sentence */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-slate-800 leading-snug">
              „{word.exampleDe}“
            </p>
            <AudioButton text={word.exampleDe} size="sm" />
          </div>
          <p className="text-xs text-slate-600 italic">{word.exampleVi}</p>
        </div>

        {/* Expandable Verb Conjugation / Related Words */}
        {(word.conjugation || (word.relatedWords && word.relatedWords.length > 0)) && (
          <div>
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-bold text-navy-700 hover:text-navy-900"
            >
              <span>
                {showDetails
                  ? 'Thu gọn chi tiết'
                  : word.conjugation
                  ? 'Xem chia động từ Präsens & từ liên quan'
                  : 'Xem từ liên quan'}
              </span>
              {showDetails ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showDetails && (
              <div className="mt-2.5 space-y-2.5 pt-2.5 border-t border-slate-100 text-xs">
                {word.conjugation && (
                  <div className="rounded-xl bg-navy-50/70 p-3 border border-navy-100">
                    <div className="font-bold text-navy-900 mb-2">
                      Chia động từ thì Präsens ({word.infinitive || word.german}):
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-700">
                      <div>
                        <span className="text-slate-400">ich:</span>{' '}
                        <strong className="text-navy-900">{word.conjugation.ich}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">wir:</span>{' '}
                        <strong className="text-navy-900">{word.conjugation.wir}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">du:</span>{' '}
                        <strong className="text-navy-900">{word.conjugation.du}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">ihr:</span>{' '}
                        <strong className="text-navy-900">{word.conjugation.ihr}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">er/sie/es:</span>{' '}
                        <strong className="text-navy-900">
                          {word.conjugation.erSieEs}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400">sie/Sie:</span>{' '}
                        <strong className="text-navy-900">
                          {word.conjugation.sieSie}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {word.relatedWords && word.relatedWords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-500 font-medium">Từ liên quan:</span>
                    {word.relatedWords.map((rw) => (
                      <span
                        key={rw}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                      >
                        {rw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
