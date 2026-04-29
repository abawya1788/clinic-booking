import React, { useState, useEffect, useRef } from 'react';
import {
  Video, VideoOff, Mic, MicOff, Phone, Monitor,
  MessageSquare, X, Wifi
} from 'lucide-react';

interface VideoCallProps {
  participantName: string;
  participantRole?: string;
  onClose: () => void;
}

export const VideoCall: React.FC<VideoCallProps> = ({ participantName, participantRole, onClose }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [duration, setDuration] = useState(0);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    const connectTimer = setTimeout(() => {
      setIsConnecting(false);
      setIsConnected(true);
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
      startLocalVideo();
    }, 2500);

    return () => {
      clearTimeout(connectTimer);
      if (timerRef.current) clearInterval(timerRef.current);
      stopLocalVideo();
    };
  }, []);

  const startLocalVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch {
    }
  };

  const stopLocalVideo = () => {
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
    }
  };

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleEnd = () => {
    stopLocalVideo();
    if (timerRef.current) clearInterval(timerRef.current);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="relative flex-1 bg-gradient-to-b from-gray-900 to-black overflow-hidden">
        {isConnecting ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center animate-pulse">
              <Video size={40} className="text-white" />
            </div>
            <p className="text-white text-xl font-bold">{participantName}</p>
            <p className="text-white/60">{participantRole || 'جاري الاتصال...'}</p>
            <div className="flex gap-1.5 mt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 bg-[#00d2ff] rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900 flex items-center justify-center">
              <div className="text-center">
                <div className="w-32 h-32 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl font-bold text-white">
                    {participantName.charAt(0)}
                  </span>
                </div>
                <p className="text-white text-2xl font-bold">{participantName}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-green-400 text-sm">{formatDuration(duration)}</span>
                </div>
              </div>
            </div>

            <div className="absolute bottom-4 left-4 w-36 h-48 bg-gray-800 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl">
              {isVideoOff ? (
                <div className="w-full h-full flex items-center justify-center bg-gray-900">
                  <VideoOff size={24} className="text-white/40" />
                </div>
              ) : (
                <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
              )}
              <div className="absolute bottom-2 left-2 text-xs text-white/70 bg-black/50 px-2 py-0.5 rounded-full">أنت</div>
            </div>

            <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/40 rounded-full px-3 py-1.5">
              <Wifi size={14} className="text-green-400" />
              <span className="text-xs text-white">متصل</span>
            </div>

            <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/40 rounded-full px-3 py-1.5">
              <span className="text-xs text-white">{formatDuration(duration)}</span>
            </div>
          </>
        )}
      </div>

      <div className="bg-gray-900 px-8 py-5 flex items-center justify-center gap-4">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
            isMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-white/10 hover:bg-white/20'
          }`}
          title={isMuted ? 'تشغيل الميكروفون' : 'كتم الميكروفون'}
        >
          {isMuted ? <MicOff size={22} className="text-white" /> : <Mic size={22} className="text-white" />}
        </button>

        <button
          onClick={() => setIsVideoOff(!isVideoOff)}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
            isVideoOff ? 'bg-red-500 hover:bg-red-600' : 'bg-white/10 hover:bg-white/20'
          }`}
          title={isVideoOff ? 'تشغيل الكاميرا' : 'إيقاف الكاميرا'}
        >
          {isVideoOff ? <VideoOff size={22} className="text-white" /> : <Video size={22} className="text-white" />}
        </button>

        <button
          onClick={handleEnd}
          className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition-all shadow-lg shadow-red-500/30"
          title="إنهاء المكالمة"
        >
          <Phone size={26} className="text-white rotate-[135deg]" />
        </button>

        <button
          className="w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
          title="مشاركة الشاشة"
        >
          <Monitor size={22} className="text-white" />
        </button>

        <button
          className="w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
          title="الدردشة"
        >
          <MessageSquare size={22} className="text-white" />
        </button>
      </div>
    </div>
  );
};
