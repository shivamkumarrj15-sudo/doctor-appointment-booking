import type { ClientReview, CrmTelemetry } from '../types/platform';

export interface ReviewAnalytics {
  totalReviews: number;
  averageRating: string;
  numericAverage: number;
  recommendPercentage: number;
  feedbackToVisitorRate: string;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export function computeReviewAnalytics(
  reviews: ClientReview[],
  telemetry: CrmTelemetry
): ReviewAnalytics {
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  if (reviews.length === 0) {
    return {
      totalReviews: 0,
      averageRating: '5.0',
      numericAverage: 5,
      recommendPercentage: 100,
      feedbackToVisitorRate: '0.0',
      distribution,
    };
  }

  let total = 0;
  let recommendCount = 0;

  for (const rev of reviews) {
    const star = Math.min(5, Math.max(1, Math.round(rev.rating))) as 1 | 2 | 3 | 4 | 5;
    total += star;
    distribution[star] += 1;
    if (rev.recommend) recommendCount += 1;
  }

  const numericAverage = total / reviews.length;
  const visitors = Math.max(1, telemetry.totalVisitors);
  const ratio = Math.min(100, (telemetry.totalFeedbacks / visitors) * 100);

  return {
    totalReviews: reviews.length,
    averageRating: numericAverage.toFixed(1),
    numericAverage,
    recommendPercentage: Math.round((recommendCount / reviews.length) * 100),
    feedbackToVisitorRate: ratio.toFixed(1),
    distribution,
  };
}
