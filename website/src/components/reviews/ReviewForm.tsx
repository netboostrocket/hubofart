'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface ReviewFormProps {
  productId: string;
  productTitle: string;
  onSuccess?: () => void;
}

export default function ReviewForm({
  productId,
  productTitle,
  onSuccess,
}: ReviewFormProps) {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session) {
      router.push(`/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    if (reviewText.trim().length < 20) {
      setError('Review must be at least 20 characters');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId,
          rating,
          title: title.trim() || null,
          reviewText: reviewText.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      setSuccess(true);
      setRating(0);
      setTitle('');
      setReviewText('');

      // Call success callback
      onSuccess?.();

      // Reset success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      setError(err.message || 'Failed to submit review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="animate-pulse">
          <div className="h-4 bg-charcoal/10 rounded w-1/3 mx-auto mb-4"></div>
          <div className="h-4 bg-charcoal/10 rounded w-2/3 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="bg-warm-gray rounded-lg p-6 text-center">
        <p className="text-charcoal/70 mb-4">
          You must be logged in to write a review.
        </p>
        <button
          onClick={() => router.push(`/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`)}
          className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
        >
          Log In to Review
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="font-secondary text-2xl font-bold text-charcoal mb-6">
        Write a Review
      </h3>

      {success && (
        <div className="mb-6 p-4 bg-green-50 border-2 border-green-200 rounded-lg">
          <p className="text-green-800 font-semibold">
            Thank you for your review! It will appear after moderation.
          </p>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Product Name */}
        <div className="mb-6">
          <p className="text-sm text-charcoal/70 mb-1">Reviewing:</p>
          <p className="font-semibold text-charcoal">{productTitle}</p>
        </div>

        {/* Star Rating */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-charcoal mb-2">
            Overall Rating *
          </label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="text-4xl transition-colors focus:outline-none"
              >
                {star <= (hoverRating || rating) ? (
                  <span className="text-vibrant-orange">★</span>
                ) : (
                  <span className="text-charcoal/20">★</span>
                )}
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-sm text-charcoal/60 mt-2">
              {rating === 1 && 'Poor'}
              {rating === 2 && 'Fair'}
              {rating === 3 && 'Good'}
              {rating === 4 && 'Very Good'}
              {rating === 5 && 'Excellent'}
            </p>
          )}
        </div>

        {/* Review Title */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-charcoal mb-2">
            Review Title (Optional)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            placeholder="Summarize your experience"
            className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
          />
        </div>

        {/* Review Text */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-charcoal mb-2">
            Your Review * (minimum 20 characters)
          </label>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            required
            minLength={20}
            maxLength={2000}
            rows={6}
            placeholder="Share your thoughts about this artwork..."
            className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors resize-none"
          />
          <p className="text-sm text-charcoal/60 mt-2">
            {reviewText.length} / 2000 characters
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || rating === 0 || reviewText.trim().length < 20}
          className={`w-full px-6 py-4 rounded-lg font-bold text-lg transition-all ${
            isSubmitting || rating === 0 || reviewText.trim().length < 20
              ? 'bg-charcoal/20 text-charcoal/50 cursor-not-allowed'
              : 'bg-vibrant-orange text-white hover:bg-deep-orange'
          }`}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
}
