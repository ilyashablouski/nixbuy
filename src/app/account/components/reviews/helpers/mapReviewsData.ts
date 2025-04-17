export const mapReviewsData = (reviewsData: any) => {
  return {
    ...reviewsData,
    createdAt: new Date(reviewsData.createdAt),
  };
};
