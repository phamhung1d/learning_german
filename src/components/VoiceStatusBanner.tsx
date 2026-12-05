import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { speechService, GermanVoiceStatus } from '../services/speechService';

export const VoiceStatusBanner: React.FC<{ showWhenReady?: boolean }> = ({
  showWhenReady = false,
}) => {
  const [status, setStatus] = useState<GermanVoiceStatus>(() =>
    speechService.getStatus()
  );

  useEffect(() => {
    return speechService.subscribe(setStatus);
  }, []);

  if (!status.supported) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3 text-sm text-rose-900">
        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Trình duyệt hiện tại không hỗ trợ Web Speech API</p>
          <p className="mt-1 text-rose-800">
            Vui lòng mở DeutschStart bằng Google Chrome, Microsoft Edge hoặc Safari mới nhất để nghe giọng đọc chuẩn tiếng Đức (de-DE). Bạn vẫn có thể sử dụng chế độ hiện phiên âm và phụ đề dự phòng bên dưới.
          </p>
        </div>
      </div>
    );
  }

  if (!status.hasGermanVoice) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-950">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">
            Chưa tìm thấy gói giọng tiếng Đức (de-DE) trên trình duyệt/hệ điều hành của bạn
          </p>
          <p className="mt-1 text-amber-900">
            Hệ thống sẽ tạm phát bằng giọng mặc định của trình duyệt và bật sẵn <strong>chế độ hỗ trợ phụ đề dự phòng</strong>. Để có giọng bản xứ chuẩn nhất, hãy mở bằng Chrome/Edge hoặc cài gói ngôn ngữ <em>German (Germany)</em> trong phần cài đặt hệ điều hành.
          </p>
        </div>
      </div>
    );
  }

  if (showWhenReady) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm text-emerald-900">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>
          Giọng đọc tiếng Đức chuẩn sẵn sàng: <strong>{status.voiceName}</strong> ({status.voiceLang})
        </span>
      </div>
    );
  }

  return null;
};
