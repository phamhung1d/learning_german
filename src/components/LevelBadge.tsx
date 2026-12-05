import React from 'react';
import { CEFRLevel, GenderArticle, PartOfSpeech } from '../types';

export const LevelBadge: React.FC<{ level: CEFRLevel; size?: 'sm' | 'md' }> = ({
  level,
  size = 'sm',
}) => {
  const isA1 = level === 'A1';
  const sizeCls = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm';
  return (
    <span
      className={`inline-flex items-center font-bold rounded-full ${sizeCls} ${
        isA1
          ? 'bg-sky-100 text-navy-800 border border-sky-200'
          : 'bg-amber-100 text-amber-900 border border-amber-300'
      }`}
    >
      {level}
    </span>
  );
};

export const ArticleBadge: React.FC<{ article?: GenderArticle }> = ({ article }) => {
  if (!article) return null;
  const styles: Record<GenderArticle, string> = {
    der: 'bg-blue-100 text-blue-800 border-blue-200',
    die: 'bg-rose-100 text-rose-800 border-rose-200',
    das: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border ${styles[article]}`}
    >
      {article}
    </span>
  );
};

const POS_LABELS: Record<PartOfSpeech, string> = {
  noun: 'Danh từ',
  verb: 'Động từ',
  adjective: 'Tính từ',
  adverb: 'Trạng từ',
  phrase: 'Cụm giao tiếp',
  pronoun: 'Đại từ',
  preposition: 'Giới từ',
  numeral: 'Số đếm',
};

export const PosBadge: React.FC<{ pos: PartOfSpeech }> = ({ pos }) => {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
      {POS_LABELS[pos] || pos}
    </span>
  );
};

export function getPosLabel(pos: PartOfSpeech): string {
  return POS_LABELS[pos] || pos;
}
