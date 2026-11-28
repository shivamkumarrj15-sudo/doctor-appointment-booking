import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { Star, CheckCircle, X, ShieldCheck } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { AGENCY_SERVICES } from '../../../config/agencyData';

interface SubmitReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubmitReviewModal: FC<SubmitReviewModalProps> = ({ isOpen, onClose }) => {
  const { submitPublicReview } = useAgencyData();
  const [name, setName] = useState('');
  const [service, setService] = useState(AGENCY_SERVICES[0].name);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [isPublicConsent, setIsPublicConsent] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    submitPublicReview({
      name: name.trim() || 'Anonymous Client',
      service,
      rating,
      comment: comment.trim(),
      isPublicConsent,
    });

    setIsSubmitted(true);
  };

  const handleResetAndClose = () => {
    setIsSubmitted(false);
    setName('');
    setComment('');
    setRating(5);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Write a Client Review</h3>
            <p className="text-xs text-amber-100">Feedback Moderation Queue Enabled</p>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {isSubmitted ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-slate-800">Thank You for Your Feedback!</h4>
              <p className="text-sm text-slate-600">
                Your review has been securely submitted to our Admin moderation desk. Once reviewed, it will be published on our verified wall of love.
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-medium text-sm transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Star Rating */}
              <div className="text-center py-2">
                <div className="text-xs font-semibold text-slate-600 mb-2">Overall Experience Rating</div>
                <div className="flex items-center justify-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 focus:outline-none transition-transform hover:scale-125"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          (hoverRating || rating) >= star
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-300'
                        } transition-colors`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-xs text-amber-600 font-bold mt-1 block">
                  {rating === 5 && 'Outstanding Results (5/5)'}
                  {rating === 4 && 'Very Good Service (4/5)'}
                  {rating === 3 && 'Average Experience (3/5)'}
                  {rating === 2 && 'Needs Improvement (2/5)'}
                  {rating === 1 && 'Unsatisfactory (1/5)'}
                </span>
              </div>

              {/* Name (Optional) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Name or Business Name (Optional)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Verma Clinic (or leave blank for Anonymous)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Service */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Service Delivered</label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {AGENCY_SERVICES.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Review Text */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Honest Review / Results Achieved <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell others how our digital marketing campaigns, Google Ads, or website development impacted your business inquiries..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Public Consent Checkbox */}
              <label className="flex items-start space-x-2.5 text-xs text-slate-600 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isPublicConsent}
                  onChange={(e) => setIsPublicConsent(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                />
                <span>
                  I give consent to feature this review on the agency portfolio and public testimonial wall.
                </span>
              </label>

              <div className="bg-amber-50 rounded-xl p-2.5 flex items-center space-x-2 text-[11px] text-amber-900 border border-amber-200">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Reviews are verified by our Quality Assurance desk before publication.</span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold text-sm shadow-md transition-all"
              >
                Submit Review for Moderation
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
