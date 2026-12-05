import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { speechService, GermanVoiceStatus } from '../services/speechService';

interface AudioButtonProps {
  text: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  rate?: number;
  className?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text,
  label,
  size = 'md',
  rate,
  className = '',
}) => {
  const [playing, setPlaying] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<GermanVoiceStatus>(() =>
    speechService.getStatus()
  );
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    return speechService.subscribe(setVoiceStatus);
  }, []);

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!voiceStatus.supported) {
      setNotice('Trình duyệt không hỗ trợ phát giọng nói.');
      setTimeout(() => setNotice(null), 3500);
      return;
    }

    if (!voiceStatus.hasGermanVoice) {
      setNotice('Thiết bị chưa cài gói giọng tiếng Đức (de-DE). Đang dùng giọng mặc định.');
      setTimeout(() => setNotice(null), 4000);
    }

    setPlaying(true);
    speechService.speak(text, {
      rate,
      onEnd: () => setPlaying(false),
      onError: (msg) => {
        setPlaying(false);
        setNotice(msg);
        setTimeout(() => setNotice(null), 3500);
      },
    });
  };

  const sizeClasses = {
    sm: 'p-1.5 text-xs rounded-lg',
    md: 'px-3 py-2 text-sm rounded-xl',
    lg: 'px-4 py-2.5 text-base rounded-xl',
  }[size];

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handlePlay}
        title={
          voiceStatus.hasGermanVoice
            ? `Nghe phát âm tiếng Đức (${voiceStatus.voiceLang})`
            : 'Nghe phát âm (Lưu ý: Thiết bị chưa có gói giọng de-DE riêng)'
        }
        className={`inline-flex items-center gap-1.5 font-medium transition-all ${sizeClasses} ${
          playing
            ? 'bg-navy-700 text-white shadow-sm ring-2 ring-sky-300'
            : 'bg-sky-50 text-navy-700 hover:bg-sky-100 border border-sky-200/80'
        } ${className}`}
      >
        {voiceStatus.supported ? (
          <Volume2 className={`w-4 h-4 ${playing ? 'animate-pulse' : ''}`} />
        ) : (
          <VolumeX className="w-4 h-4 text-rose-500" />
        )}
        {label && <span>{label}</span>}
      </button>
      {notice && (
        <div className="absolute bottom-full left-0 mb-2 z-30 w-64 p-2.5 text-xs font-medium bg-slate-900 text-white rounded-xl shadow-lg pointer-events-none">
          {notice}
        </div>
      )}
    </div>
  );
};
