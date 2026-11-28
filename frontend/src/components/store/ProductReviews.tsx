'use client';

// Customer reviews for a product page: stats, filters, voting, reporting and the
// write/edit form. Moved out of the old product page unchanged in behaviour.
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api, trackUserActivity } from '@/lib/api';
import { uploadImageToCloudinary } from '@/lib/upload';
import { useAuth } from '@/context/AuthContext';
import { CheckCircle2, AlertCircle, Loader2, Star, Flag, Trash2, Edit, MessageSquare, Award, Upload, Heart } from 'lucide-react';

export function ProductReviews({ productId }: { productId: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const product = { id: productId };
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Reviews & Ratings state
  const [reviews, setReviews] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ average: 0, totalReviews: 0, breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } });
  const [reviewsLoading, setReviewsLoading] = useState<boolean>(true);
  const [reviewsPage, setReviewsPage] = useState<number>(1);
  const [reviewsTotalPages, setReviewsTotalPages] = useState<number>(1);
  const [reviewsSort, setReviewsSort] = useState<string>('recent');
  const [reviewsRatingFilter, setReviewsRatingFilter] = useState<number | null>(null);
  const [reviewsVerifiedFilter, setReviewsVerifiedFilter] = useState<boolean>(false);

  // Write/Edit Review Form state
  const [eligibleToReview, setEligibleToReview] = useState<boolean>(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState<boolean>(false);
  const [eligibilityReason, setEligibilityReason] = useState<string>('');
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewContent, setReviewContent] = useState<string>('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [uploadingReviewImage, setUploadingReviewImage] = useState<boolean>(false);

  const handleReviewImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingReviewImage(true);
    setErrorMessage(null);
    try {
      const urls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const url = await uploadImageToCloudinary(files[i], 'nexaris/reviews');
        urls.push(url);
      }
      setReviewImages((prev) => [...prev, ...urls]);
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Failed to upload one or more review images.');
    } finally {
      setUploadingReviewImage(false);
    }
  };

  const handleRemoveReviewImage = (index: number) => {
    setReviewImages((prev) => prev.filter((_, i) => i !== index));
  };
  
  // Voting & Reporting state
  const [votingId, setVotingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<string>('');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [submittingReport, setSubmittingReport] = useState<boolean>(false);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);

  const fetchReviews = async (prodId: string) => {
    try {
      setReviewsLoading(true);
      let url = `/reviews/products/${prodId}?page=${reviewsPage}&limit=5&sortBy=${reviewsSort}`;
      if (reviewsRatingFilter) {
        url += `&rating=${reviewsRatingFilter}`;
      }
      if (reviewsVerifiedFilter) {
        url += `&verifiedOnly=true`;
      }
      const res = await api.get(url);
      setReviews(res.data.reviews);
      setStats(res.data.stats);
      setReviewsTotalPages(res.data.pagination.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setReviewsLoading(false);
    }
  };

  const fetchEligibility = async (prodId: string) => {
    if (!user || user.role !== 'CUSTOMER') return;
    try {
      const res = await api.get(`/reviews/eligibility/${prodId}`);
      setEligibleToReview(res.data.eligible);
      setAlreadyReviewed(res.data.alreadyReviewed);
      setEligibilityReason(res.data.reason || '');
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (product?.id) {
      fetchReviews(product.id);
    }
  }, [product?.id, reviewsPage, reviewsSort, reviewsRatingFilter, reviewsVerifiedFilter]);

  useEffect(() => {
    if (product?.id && user) {
      fetchEligibility(product.id);
    }
  }, [product?.id, user]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      if (editingReviewId) {
        await api.put(`/reviews/${editingReviewId}`, {
          rating: reviewRating,
          title: reviewTitle,
          content: reviewContent,
          images: reviewImages,
        });
        setSuccessMessage('Review updated successfully!');
      } else {
        await api.post('/reviews', {
          productId: product.id,
          rating: reviewRating,
          title: reviewTitle,
          content: reviewContent,
          images: reviewImages,
        });
        setSuccessMessage('Review posted successfully!');
        trackUserActivity('REVIEW', product.id, { rating: reviewRating });
      }
      
      // Reset form
      setReviewTitle('');
      setReviewContent('');
      setReviewRating(5);
      setReviewImages([]);
      setEditingReviewId(null);

      // Refresh data
      await fetchReviews(product.id);
      await fetchEligibility(product.id);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleEditReviewClick = (review: any) => {
    setEditingReviewId(review.id);
    setReviewRating(review.rating);
    setReviewTitle(review.title);
    setReviewContent(review.content);
    setReviewImages(review.images || []);
    
    // Scroll to the review form
    const formElement = document.getElementById('review-form-anchor');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!product || !confirm('Are you sure you want to delete your review?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      setSuccessMessage('Review deleted successfully!');
      await fetchReviews(product.id);
      await fetchEligibility(product.id);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.response?.data?.message || 'Failed to delete review.');
    }
  };

  const handleToggleVote = async (reviewId: string) => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role !== 'CUSTOMER') {
      alert('Only customers can upvote reviews.');
      return;
    }
    setVotingId(reviewId);
    try {
      await api.post(`/reviews/${reviewId}/vote`);
      if (product) {
        await fetchReviews(product.id);
      }
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to upvote.');
    } finally {
      setVotingId(null);
    }
  };

  const handleOpenReport = (reviewId: string) => {
    if (!user) {
      router.push('/login');
      return;
    }
    setSelectedReportId(reviewId);
    setReportReason('');
    setShowReportModal(true);
  };

  const handleSubmitReport = async () => {
    if (!selectedReportId || !reportReason) return;
    setSubmittingReport(true);
    try {
      await api.post(`/reviews/${selectedReportId}/report`, {
        reason: reportReason,
      });
      alert('Review reported. Thank you for keeping Nexaris safe.');
      setShowReportModal(false);
      if (product) {
        await fetchReviews(product.id);
      }
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to submit report.');
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <div id="reviews" className="scroll-mt-28 space-y-4">
      {successMessage && (
        <div aria-live="polite" className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm text-ok flex items-start space-x-2">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-ok" />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div aria-live="polite" className="rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-deal flex items-start space-x-2">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
          <div className="rounded-2xl border border-slate-900 bg-slate-950 p-6 pt-5 space-y-8">
            <h3 className="text-lg font-bold text-slate-200 border-b border-slate-900 pb-3 flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-indigo-400" />
              <span>Customer Reviews & Ratings</span>
            </h3>

            {/* Stats Summary & Rating Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center bg-slate-900/20 border border-slate-900 p-6 rounded-2xl">
              {/* Average Score */}
              <div className="text-center md:border-r md:border-slate-900 py-2">
                <span className="text-6xl font-extrabold text-indigo-400 font-mono">{stats.average || '0.0'}</span>
                <div className="flex items-center justify-center space-x-1 mt-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-5 w-5 ${
                        s <= Math.round(stats.average || 0)
                          ? 'text-star fill-star'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-slate-500 block mt-2 font-mono">Based on {stats.totalReviews || 0} reviews</span>
              </div>

              {/* Progress Bars */}
              <div className="col-span-2 space-y-2">
                {[5, 4, 3, 2, 1].map((ratingVal) => {
                  const count = stats.breakdown?.[ratingVal] || 0;
                  const total = stats.totalReviews || 1;
                  const percent = Math.round((count / total) * 100);

                  return (
                    <div key={ratingVal} className="flex items-center space-x-3 text-sm">
                      <button
                        onClick={() => setReviewsRatingFilter(reviewsRatingFilter === ratingVal ? null : ratingVal)}
                        className={`w-12 text-left hover:text-indigo-400 font-semibold flex items-center space-x-1 ${
                          reviewsRatingFilter === ratingVal ? 'text-indigo-400' : 'text-slate-400'
                        }`}
                      >
                        <span className="font-mono">{ratingVal}</span>
                        <Star className="h-3 w-3 fill-current" />
                      </button>
                      <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-12 text-right text-xs text-slate-500 font-mono">{percent}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Filter & Sort Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950 border border-slate-900 p-4 rounded-xl text-sm">
              <div className="flex flex-wrap items-center gap-4">
                {/* Rating Filter clear */}
                {reviewsRatingFilter && (
                  <button
                    onClick={() => setReviewsRatingFilter(null)}
                    className="rounded-full bg-indigo-500/10 border border-indigo-550 px-3 py-1 text-xs text-indigo-400 font-semibold"
                  >
                    Rating: {reviewsRatingFilter}★ (Clear)
                  </button>
                )}

                {/* Verified Purchase Checkbox */}
                <label className="flex items-center space-x-2 text-slate-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={reviewsVerifiedFilter}
                    onChange={(e) => setReviewsVerifiedFilter(e.target.checked)}
                    className="rounded border-slate-800 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
                  />
                  <span>Verified Purchase Only</span>
                </label>
              </div>

              {/* Sort By selector */}
              <div className="flex items-center space-x-2 text-slate-400 ml-auto">
                <span>Sort:</span>
                <select
                  value={reviewsSort}
                  onChange={(e) => setReviewsSort(e.target.value)}
                  className="rounded-xl border border-slate-800 bg-slate-900 text-xs px-3 py-1.5 text-slate-205 focus:outline-none focus:border-indigo-500"
                >
                  <option value="recent">Most Recent</option>
                  <option value="helpful">Most Helpful</option>
                  <option value="rating">Highest Rating</option>
                </select>
              </div>
            </div>

            {/* Reviews Feed */}
            {reviewsLoading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="animate-spin h-8 w-8 text-indigo-500" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-12 border border-dashed border-slate-900 text-center rounded-2xl">
                <MessageSquare className="h-10 w-10 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No reviews found matching filters.</p>
              </div>
            ) : (
              <div className="space-y-6 divide-y divide-slate-900">
                {reviews.map((r, index) => {
                  const date = new Date(r.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  });

                  const authorName = r.customer?.profile
                    ? `${r.customer.profile.firstName} ${r.customer.profile.lastName?.substring(0, 1) || ''}.`
                    : 'Anonymous User';

                  const isOwnReview = user?.id === r.customerId;

                  return (
                    <div key={r.id} className={`pt-6 first:pt-0 space-y-3`}>
                      {/* Review Header */}
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`h-3.5 w-3.5 ${
                                  s <= r.rating ? 'text-star fill-star' : 'text-slate-800'
                                }`}
                              />
                            ))}
                            {r.verified && (
                              <span className="inline-flex items-center space-x-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 text-[10px] text-emerald-450 font-bold uppercase ml-3">
                                <Award className="h-3 w-3" />
                                <span>Verified Purchase</span>
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-bold text-slate-100">{r.title}</h4>
                        </div>
                        <span className="text-xs text-slate-500 font-mono shrink-0">{date}</span>
                      </div>

                      {/* Content */}
                      <p className="text-sm text-slate-400 leading-relaxed">{r.content}</p>

                      {/* Display Photos if any */}
                      {r.images && r.images.length > 0 && (
                        <div className="flex gap-2 flex-wrap pt-1">
                          {r.images.map((img: string, idx: number) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={idx}
                              src={img}
                              alt="Review attachments"
                              className="w-16 h-16 object-cover rounded-lg border border-slate-900 hover:scale-105 transition-all"
                            />
                          ))}
                        </div>
                      )}

                      {/* Actions Footer */}
                      <div className="flex justify-between items-center text-xs pt-1">
                        <div className="flex items-center space-x-4">
                          <span className="text-slate-500 font-semibold">By: {authorName}</span>
                          {!isOwnReview && (
                            <button
                              onClick={() => handleToggleVote(r.id)}
                              disabled={votingId === r.id}
                              className="inline-flex items-center space-x-1.5 text-slate-400 hover:text-indigo-400 transition-colors"
                            >
                              <Heart className="h-3.5 w-3.5 text-slate-500 hover:text-indigo-500" />
                              <span>Helpful ({r.helpfulCount || 0})</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center space-x-3">
                          {isOwnReview ? (
                            <>
                              <button
                                onClick={() => handleEditReviewClick(r)}
                                className="inline-flex items-center space-x-1 text-indigo-400 hover:text-indigo-350 transition-colors"
                              >
                                <Edit className="h-3 w-3" />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={() => handleDeleteReview(r.id)}
                                className="inline-flex items-center space-x-1 text-deal hover:text-red-350 transition-colors"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Delete</span>
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleOpenReport(r.id)}
                              className="inline-flex items-center space-x-1 text-slate-500 hover:text-star transition-colors"
                            >
                              <Flag className="h-3 w-3" />
                              <span>Report</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Reviews Pagination Controls */}
                {reviewsTotalPages > 1 && (
                  <div className="flex items-center justify-center space-x-4 pt-6 border-t border-slate-900">
                    <button
                      onClick={() => setReviewsPage(Math.max(1, reviewsPage - 1))}
                      disabled={reviewsPage === 1}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-slate-500 font-mono">
                      Page {reviewsPage} of {reviewsTotalPages}
                    </span>
                    <button
                      onClick={() => setReviewsPage(Math.min(reviewsTotalPages, reviewsPage + 1))}
                      disabled={reviewsPage === reviewsTotalPages}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Write/Edit Review Form Block */}
            <div id="review-form-anchor" className="border-t border-slate-900 pt-6">
              {editingReviewId ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-md font-bold text-indigo-400">Edit Your Review</h4>
                    <button
                      onClick={() => {
                        setEditingReviewId(null);
                        setReviewTitle('');
                        setReviewContent('');
                        setReviewRating(5);
                      }}
                      className="text-xs text-slate-500 hover:text-ink"
                    >
                      Cancel Edit
                    </button>
                  </div>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    {/* Star selection */}
                    <div className="space-y-1">
                      <span className="text-xs text-slate-500 block font-mono uppercase">Rating</span>
                      <div className="flex items-center space-x-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setReviewRating(s)}
                            className="text-slate-705 hover:scale-110 transition-transform focus:outline-none"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                s <= reviewRating ? 'text-star fill-star' : 'text-slate-850'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <label className="text-xs text-slate-500 block font-mono uppercase">Review Headline</label>
                      <input
                        type="text"
                        required
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        placeholder="e.g. Excellent build quality, highly recommend"
                        className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    {/* Comment */}
                    <div className="space-y-1">
                      <label className="text-xs text-slate-500 block font-mono uppercase">Review Comments</label>
                      <textarea
                        required
                        rows={4}
                        value={reviewContent}
                        onChange={(e) => setReviewContent(e.target.value)}
                        placeholder="Describe your experience with this item..."
                        className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-y"
                      />
                    </div>

                    {/* Photos */}
                    <div className="space-y-2">
                      <label className="text-xs text-slate-500 block font-mono uppercase">Add Photos</label>
                      <div className="flex flex-wrap gap-2">
                        {reviewImages.map((img, idx) => (
                          <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-800 bg-slate-900 group">
                            <img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => handleRemoveReviewImage(idx)}
                              className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-slate-400 hover:text-ink transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        
                        <label className="flex flex-col items-center justify-center w-20 h-20 rounded-lg border border-dashed border-slate-800 bg-slate-900 hover:bg-slate-850 hover:border-slate-700 cursor-pointer transition-colors">
                          {uploadingReviewImage ? (
                            <Loader2 className="animate-spin h-5 w-5 text-indigo-400" />
                          ) : (
                            <>
                              <Upload className="h-5 w-5 text-slate-500" />
                              <span className="text-[10px] text-slate-500 mt-1 font-mono uppercase">Upload</span>
                            </>
                          )}
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleReviewImageUpload}
                            className="hidden"
                            disabled={uploadingReviewImage}
                          />
                        </label>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-500 px-6 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors disabled:opacity-50"
                    >
                      {submittingReview ? (
                        <Loader2 className="animate-spin h-4 w-4 mr-2" />
                      ) : null}
                      Save Changes
                    </button>
                  </form>
                </div>
              ) : eligibleToReview ? (
                <div className="space-y-4">
                  <h4 className="text-md font-bold text-slate-200 flex items-center space-x-1.5">
                    <span>Write a Customer Review</span>
                  </h4>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    {/* Star selection */}
                    <div className="space-y-1">
                      <span className="text-xs text-slate-500 block font-mono uppercase">Rating</span>
                      <div className="flex items-center space-x-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setReviewRating(s)}
                            className="text-slate-705 hover:scale-110 transition-transform focus:outline-none"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                s <= reviewRating ? 'text-star fill-star' : 'text-slate-850'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <label className="text-xs text-slate-500 block font-mono uppercase">Review Headline</label>
                      <input
                        type="text"
                        required
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        placeholder="e.g. Excellent build quality, highly recommend"
                        className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    {/* Comment */}
                    <div className="space-y-1">
                      <label className="text-xs text-slate-500 block font-mono uppercase">Review Comments</label>
                      <textarea
                        required
                        rows={4}
                        value={reviewContent}
                        onChange={(e) => setReviewContent(e.target.value)}
                        placeholder="Describe your experience with this item..."
                        className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-y"
                      />
                    </div>

                    {/* Photos */}
                    <div className="space-y-2">
                      <label className="text-xs text-slate-500 block font-mono uppercase">Add Photos</label>
                      <div className="flex flex-wrap gap-2">
                        {reviewImages.map((img, idx) => (
                          <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-800 bg-slate-900 group">
                            <img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => handleRemoveReviewImage(idx)}
                              className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-slate-400 hover:text-ink transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        
                        <label className="flex flex-col items-center justify-center w-20 h-20 rounded-lg border border-dashed border-slate-800 bg-slate-900 hover:bg-slate-850 hover:border-slate-700 cursor-pointer transition-colors">
                          {uploadingReviewImage ? (
                            <Loader2 className="animate-spin h-5 w-5 text-indigo-400" />
                          ) : (
                            <>
                              <Upload className="h-5 w-5 text-slate-500" />
                              <span className="text-[10px] text-slate-500 mt-1 font-mono uppercase">Upload</span>
                            </>
                          )}
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleReviewImageUpload}
                            className="hidden"
                            disabled={uploadingReviewImage}
                          />
                        </label>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-500 px-6 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors disabled:opacity-50"
                    >
                      {submittingReview ? (
                        <Loader2 className="animate-spin h-4 w-4 mr-2" />
                      ) : null}
                      Post Review
                    </button>
                  </form>
                </div>
              ) : alreadyReviewed ? (
                <div className="rounded-xl border border-slate-900 bg-slate-900/10 p-4 text-center">
                  <span className="text-xs text-slate-500 block">You have already reviewed this product. Need to adjust your feedback?</span>
                  {reviews.find((r) => r.customerId === user?.id) && (
                    <button
                      onClick={() => handleEditReviewClick(reviews.find((r) => r.customerId === user?.id))}
                      className="mt-2 text-xs font-semibold text-indigo-400 hover:text-indigo-350"
                    >
                      Edit Your Existing Review
                    </button>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-900 bg-slate-900/10 p-4 text-slate-500 text-xs text-center">
                  {eligibilityReason || 'Log in as a customer and purchase this item to share your review.'}
                </div>
              )}
            </div>
          </div>

          {/* ─── Review Report Modal ─── */}
          {showReportModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-4">
              <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 space-y-4">
                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-slate-200">Report Inappropriate Content</h4>
                  <p className="text-xs text-slate-500">Provide details on why this review violates platform rules.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-slate-500 block font-mono uppercase">Reporting Reason</label>
                  <textarea
                    required
                    rows={3}
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="e.g. Spam, fake reviews, harassment, offensive language..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-slate-205 placeholder-slate-650 focus:outline-none focus:border-indigo-500 resize-y"
                  />
                </div>

                <div className="flex justify-end gap-3 text-sm">
                  <button
                    onClick={() => setShowReportModal(false)}
                    className="h-10 rounded-xl bg-slate-900 border border-slate-800 px-4 text-slate-400 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitReport}
                    disabled={submittingReport || !reportReason.trim()}
                    className="h-10 rounded-xl bg-indigo-500 px-4 font-semibold text-white hover:bg-indigo-600 disabled:opacity-50"
                  >
                    {submittingReport ? 'Submitting...' : 'Submit Report'}
                  </button>
                </div>
              </div>
            </div>
          )}
    </div>
  );
}
