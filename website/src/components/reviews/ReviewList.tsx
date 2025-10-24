'use client';

import { useState, useEffect } from 'react';

interface Review {
  id: string;
  rating: number;
  title: string | null;
  reviewText: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
  user: {
    name: string;
  };
}

interface ReviewStats {
  averageRating: string;
  totalReviews: number;
  distribution: Array<{
    stars: number;
    count: number;
    percentage: number;
  }>;
}

interface ReviewListProps {
  productId: string;
}

export default function ReviewList({ productId }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('recent');
  const [filterRating, setFilterRating] = useState<string | null>(null);

  useEffect(() => {
    fetchReviews();
  }, [productId, page, sortBy, filterRating]);

  const fetchReviews = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        sortBy,
      });

      if (filterRating) {
        params.append('rating', filterRating);
      }

      const response = await fetch(`/api/reviews/${productId}?${params}`);

      if (!response.ok) {
        throw new Error('Failed to load reviews');
      }

      const data = await response.json();

      setReviews(data.reviews);
      setStats(data.stats);
      setTotalPages(data.pagination.totalPages);
    } catch (err: any) {
      setError(err.message || 'Failed to load reviews');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading && reviews.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-charcoal/10 rounded w-1/3"></div>
          <div className="h-4 bg-charcoal/10 rounded w-2/3"></div>
          <div className="h-4 bg-charcoal/10 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-800">{error}</p>
        <button
          onClick={fetchReviews}
          className="mt-4 px-6 py-2 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      {stats && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Average Rating */}
            <div className="text-center md:text-left">
              <div className="flex items-baseline gap-2 justify-center md:justify-start mb-2">
                <span className="text-5xl font-bold text-charcoal">
                  {stats.averageRating}
                </span>
                <span className="text-2xl text-charcoal/60">/ 5</span>
              </div>
              <div className="flex items-center gap-1 justify-center md:justify-start mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`text-2xl ${
                      star <= parseFloat(stats.averageRating)
                        ? 'text-vibrant-orange'
                        : 'text-charcoal/20'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <p className="text-charcoal/70">
                Based on {stats.totalReviews} {stats.totalReviews === 1 ? 'review' : 'reviews'}
              </p>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-2">
              {stats.distribution.map((dist) => (
                <div key={dist.stars} className="flex items-center gap-3">
                  <button
                    onClick={() => setFilterRating(filterRating === dist.stars.toString() ? null : dist.stars.toString())}
                    className={`flex items-center gap-1 text-sm hover:text-vibrant-orange transition-colors ${
                      filterRating === dist.stars.toString() ? 'text-vibrant-orange font-semibold' : 'text-charcoal/70'
                    }`}
                  >
                    <span>{dist.stars}</span>
                    <span className="text-vibrant-orange">★</span>
                  </button>
                  <div className="flex-1 h-3 bg-charcoal/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-vibrant-orange transition-all"
                      style={{ width: `${dist.percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-charcoal/70 w-12 text-right">
                    {dist.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 pt-6 border-t border-charcoal/10">
            <div className="flex flex-wrap items-center gap-4">
              <label className="text-sm font-semibold text-charcoal">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange text-sm"
              >
                <option value="recent">Most Recent</option>
                <option value="helpful">Most Helpful</option>
                <option value="rating">Highest Rating</option>
              </select>

              {filterRating && (
                <button
                  onClick={() => {
                    setFilterRating(null);
                    setPage(1);
                  }}
                  className="px-4 py-2 bg-vibrant-orange/10 text-vibrant-orange rounded-lg text-sm font-semibold hover:bg-vibrant-orange/20 transition-all"
                >
                  Clear Filter: {filterRating} ★
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="bg-warm-gray rounded-lg p-8 text-center">
          <p className="text-charcoal/70">
            {filterRating
              ? `No ${filterRating}-star reviews yet.`
              : 'No reviews yet. Be the first to review this product!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              {/* Review Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={`text-lg ${
                            star <= review.rating
                              ? 'text-vibrant-orange'
                              : 'text-charcoal/20'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    {review.verifiedPurchase && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-semibold rounded">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-charcoal/70">
                    {review.user.name} • {formatDate(review.createdAt)}
                  </p>
                </div>
              </div>

              {/* Review Title */}
              {review.title && (
                <h4 className="font-bold text-lg text-charcoal mb-2">
                  {review.title}
                </h4>
              )}

              {/* Review Text */}
              <p className="text-charcoal/80 leading-relaxed mb-4">
                {review.reviewText}
              </p>

              {/* Review Actions */}
              <div className="flex items-center gap-4 text-sm">
                <button className="flex items-center gap-1 text-charcoal/60 hover:text-vibrant-orange transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                  </svg>
                  <span>Helpful ({review.helpfulCount})</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              page === 1
                ? 'bg-charcoal/10 text-charcoal/40 cursor-not-allowed'
                : 'bg-white text-charcoal hover:bg-vibrant-orange hover:text-white border-2 border-charcoal/20'
            }`}
          >
            Previous
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
              // Show first, last, current, and adjacent pages
              if (
                pageNum === 1 ||
                pageNum === totalPages ||
                Math.abs(pageNum - page) <= 1
              ) {
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                      pageNum === page
                        ? 'bg-vibrant-orange text-white'
                        : 'bg-white text-charcoal hover:bg-charcoal/10 border-2 border-charcoal/20'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              } else if (pageNum === page - 2 || pageNum === page + 2) {
                return <span key={pageNum} className="text-charcoal/40">...</span>;
              }
              return null;
            })}
          </div>

          <button
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              page === totalPages
                ? 'bg-charcoal/10 text-charcoal/40 cursor-not-allowed'
                : 'bg-white text-charcoal hover:bg-vibrant-orange hover:text-white border-2 border-charcoal/20'
            }`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
