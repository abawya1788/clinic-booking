import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  value: number;
  max?: number;
  interactive?: boolean;
  size?: number;
  onChange?: (rating: number) => void;
  showValue?: boolean;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  value,
  max = 5,
  interactive = false,
  size = 20,
  onChange,
  showValue = false,
}) => {
  const [hovered, setHovered] = useState(0);

  const displayValue = interactive ? (hovered || value) : value;

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onChange?.(star)}
          onMouseEnter={() => interactive && setHovered(star)}
          onMouseLeave={() => interactive && setHovered(0)}
          className={interactive ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'}
        >
          <Star
            size={size}
            className={`transition-colors ${
              star <= displayValue
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-white/20'
            }`}
          />
        </button>
      ))}
      {showValue && (
        <span className="text-white/70 text-sm mr-1">{value.toFixed(1)}</span>
      )}
    </div>
  );
};

interface RatingModalProps {
  doctorName: string;
  onSubmit: (rating: number, comment: string) => Promise<void>;
  onClose: () => void;
}

export const RatingModal: React.FC<RatingModalProps> = ({ doctorName, onSubmit, onClose }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const labels: Record<number, string> = {
    1: 'سيء', 2: 'مقبول', 3: 'جيد', 4: 'جيد جداً', 5: 'ممتاز',
  };

  const handleSubmit = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    await onSubmit(rating, comment);
    setSubmitting(false);
    setDone(true);
    setTimeout(onClose, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="card max-w-md w-full p-6 text-center">
        {done ? (
          <div className="py-6">
            <div className="text-5xl mb-4">⭐</div>
            <p className="text-xl font-bold text-white">شكراً لتقييمك!</p>
            <p className="text-white/60 mt-2">رأيك يساعدنا على تحسين الخدمة</p>
          </div>
        ) : (
          <>
            <h3 className="text-xl font-bold text-white mb-2">قيّم تجربتك مع</h3>
            <p className="text-[#00d2ff] font-bold text-lg mb-6">د. {doctorName}</p>

            <div className="flex justify-center mb-3">
              <RatingStars value={rating} interactive onChange={setRating} size={36} />
            </div>

            {rating > 0 && (
              <p className="text-yellow-400 font-medium mb-4 animate-fadeIn">{labels[rating]}</p>
            )}

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="أخبرنا عن تجربتك (اختياري)..."
              rows={3}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-[#00d2ff] resize-none text-sm mb-4"
            />

            <div className="flex gap-3">
              <button onClick={onClose} className="btn-secondary flex-1">لاحقاً</button>
              <button
                onClick={handleSubmit}
                disabled={rating === 0 || submitting}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : 'إرسال التقييم'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
