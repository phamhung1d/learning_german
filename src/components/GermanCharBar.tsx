import React from 'react';
import { GERMAN_SPECIAL_CHARS } from '../utils/germanText';

interface GermanCharBarProps {
  onInsert: (char: string) => void;
  className?: string;
}

export const GermanCharBar: React.FC<GermanCharBarProps> = ({
  onInsert,
  className = '',
}) => {
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-slate-500 mr-1">Ký tự tiếng Đức:</span>
      {GERMAN_SPECIAL_CHARS.map((ch) => (
        <button
          key={ch}
          type="button"
          onClick={() => onInsert(ch)}
          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-navy-700 hover:text-white text-slate-800 font-semibold text-sm border border-slate-200 transition-colors"
        >
          {ch}
        </button>
      ))}
    </div>
  );
};
