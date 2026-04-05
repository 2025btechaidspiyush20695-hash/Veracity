import { useState, useEffect } from "react";
import { FiStar, FiThumbsUp, FiEdit2, FiTrash2, FiAlertCircle } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import api from "../../utils/api";
import { useShop } from "../../context/ShopContext";

export default function ReviewSection({ productId }) {
  const { user } = useShop();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [form, setForm] = useState({ rating: 0, comment: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const { data } = await api.get(`/reviews/${productId}`);
        setReviews(data);
      } catch (err) {
        console.error("Failed to fetch reviews", err);
      } finally {
        setLoading(false);
      }
    };
    if (productId) fetchReviews();
  }, [productId]);

  // Check if current user already reviewed
  const userReview = user ? reviews.find((r) => r.user?._id === user._id) : null;
  const hideForm = userReview && !isEditing;

  // ⭐ Average rating
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : 0;

  // 📊 Rating count
  const ratingCount = [5, 4, 3, 2, 1].map(
    (star) => reviews.filter((r) => r.rating === star).length
  );

  // 👀 Visible reviews (limit 3)
  const visibleReviews = showAll ? reviews : reviews.slice(0, 3);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.comment || form.rating === 0) {
      setError("Please provide a rating and a comment.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      if (isEditing && editId) {
        // Edit Review
        const { data } = await api.put(`/reviews/${editId}`, {
          rating: form.rating,
          comment: form.comment,
        });
        setReviews(reviews.map((r) => (r._id === editId ? data : r)));
        setIsEditing(false);
        setEditId(null);
      } else {
        // Add Review
        const { data } = await api.post(`/reviews`, {
          productId,
          rating: form.rating,
          comment: form.comment,
        });
        setReviews([data, ...reviews]);
      }
      setForm({ rating: 0, comment: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditInit = (review) => {
    setIsEditing(true);
    setEditId(review._id);
    setForm({ rating: review.rating, comment: review.comment });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setForm({ rating: 0, comment: "" });
    setError("");
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      setReviews(reviews.filter((r) => r._id !== reviewId));
      if (isEditing && editId === reviewId) handleCancelEdit();
    } catch (err) {
      alert("Failed to delete review.");
    }
  };

  return (
    <div className="mt-8 glass rounded-[2rem] p-8 lg:p-12 border border-white/5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-brand-orange)]/5 blur-[100px] rounded-full pointer-events-none" />

      <h2 className="text-3xl font-black mb-8 text-white tracking-tight">Customer Reviews</h2>

      {/* ⭐ SUMMARY */}
      <div className="grid md:grid-cols-2 gap-10 lg:gap-16 mb-12">
        {/* Average */}
        <div className="flex flex-col items-center justify-center md:border-r border-white/10 relative">
          <h3 className="text-6xl font-black bg-gradient-to-br from-white to-gray-400 bg-clip-text text-transparent drop-shadow-sm">
            {avgRating.toFixed(1)}
          </h3>

          <div className="flex gap-1 my-4">
            {[...Array(5)].map((_, i) => (
              <FiStar
                key={i}
                size={20}
                className={
                  i < Math.round(avgRating)
                    ? "text-[var(--color-brand-orange)] fill-[var(--color-brand-orange)] drop-shadow-[0_0_8px_rgba(255,107,53,0.5)]"
                    : "text-white/20"
                }
              />
            ))}
          </div>

          <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">
            Based on {reviews.length} review{reviews.length !== 1 && "s"}
          </p>
        </div>

        {/* Breakdown */}
        <div className="flex flex-col justify-center space-y-3">
          {[5, 4, 3, 2, 1].map((star, i) => {
            const count = ratingCount[i];
            const percent = reviews.length
              ? (count / reviews.length) * 100
              : 0;

            return (
              <div key={star} className="flex items-center gap-4">
                <span className="text-sm font-bold text-gray-300 w-8 flex items-center justify-end gap-1">
                  {star}<FiStar size={12} className="text-yellow-500 fill-yellow-500" />
                </span>

                <div className="flex-1 h-2.5 bg-black/40 rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ background: "linear-gradient(90deg, var(--color-brand-orange), var(--color-brand-red))" }}
                  />
                </div>

                <span className="text-xs font-bold text-gray-500 w-8">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-12">
        {/* ✍️ FORM */}
        <div className="lg:col-span-4">
          <div className="glass-dark border border-white/5 rounded-3xl p-6 sticky top-[100px]">
            {!user ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                  <FiAlertCircle size={24} className="text-[var(--color-brand-orange)]" />
                </div>
                <h3 className="text-lg font-black text-white mb-2">Login Required</h3>
                <p className="text-gray-400 text-sm mb-6">Please log in to share your thoughts on this product.</p>
                <Link to="/login" className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-colors w-full inline-block">
                  Login to Review
                </Link>
              </div>
            ) : hideForm ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/20">
                  <FiThumbsUp size={24} className="text-green-500" />
                </div>
                <h3 className="text-lg font-black text-white mb-2">Review Submitted</h3>
                <p className="text-gray-400 text-sm mb-6">Thank you for sharing your experience! You can edit or delete your review from the list.</p>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-black text-white mb-4">
                  {isEditing ? "Edit Your Review" : "Write a Review"}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs px-3 py-2 rounded-lg font-bold flex items-center gap-2">
                       <FiAlertCircle size={14} className="shrink-0" /> {error}
                    </div>
                  )}

                  <div className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 flex items-center justify-between">
                    <span className="text-sm text-gray-400 font-bold">Rating</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar
                          key={star}
                          size={20}
                          onClick={() => setForm({ ...form, rating: star })}
                          className={`cursor-pointer transition-colors ${
                            form.rating >= star
                              ? "text-[var(--color-brand-orange)] fill-[var(--color-brand-orange)]"
                              : "text-white/20 hover:text-white/40"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <textarea
                      placeholder="Share your experience..."
                      value={form.comment}
                      onChange={(e) => setForm({ ...form, comment: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm h-28 resize-none text-white placeholder-gray-500 focus:outline-none focus:border-[var(--color-brand-orange)] transition custom-scrollbar"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl text-white font-bold text-sm shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0"
                    style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}
                  >
                    {submitting ? "Submitting..." : isEditing ? "Update Review" : "Submit Review"}
                  </button>

                  {isEditing && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="w-full py-3 rounded-xl border border-white/10 text-gray-400 font-bold text-sm hover:text-white hover:bg-white/5 transition-colors mt-2"
                    >
                      Cancel Edit
                    </button>
                  )}
                </form>
              </>
            )}
          </div>
        </div>

        {/* 🧾 REVIEWS */}
        <div className="lg:col-span-8 space-y-6">
          {loading ? (
            <div className="text-center py-12 text-gray-500 font-bold">Loading reviews...</div>
          ) : reviews.length === 0 ? (
            <div className="glass-dark border border-white/5 rounded-3xl p-12 text-center">
              <h4 className="text-xl font-black text-white mb-2">No reviews yet</h4>
              <p className="text-gray-400 text-sm">Be the first to logically review this product!</p>
            </div>
          ) : (
            <>
              <AnimatePresence>
                {visibleReviews.map((r) => {
                  const isOwner = user && r.user?._id === user._id;
                  return (
                    <motion.div
                      key={r._id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-black/20 border border-white/5 rounded-3xl p-6 hover:bg-white/5 transition-colors group relative"
                    >
                      {/* Owner Ribbon */}
                      {isOwner && (
                        <div className="absolute top-0 right-6 bg-[var(--color-brand-orange)] text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-b-lg shadow-md">
                          Your Review
                        </div>
                      )}

                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-white font-bold border border-white/10">
                            {r.user?.name?.charAt(0) || "U"}
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm">{r.user?.name || "Verified User"}</h4>
                            <div className="flex gap-0.5 mt-1">
                              {[...Array(5)].map((_, idx) => (
                                <FiStar
                                  key={idx}
                                  size={12}
                                  className={
                                    idx < r.rating
                                      ? "text-[var(--color-brand-orange)] fill-[var(--color-brand-orange)]"
                                      : "text-white/20"
                                  }
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500 font-medium whitespace-nowrap pt-1">
                          {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                      </div>

                      <p className="text-gray-300 text-sm leading-relaxed mb-4 md:pl-[52px]">
                        {r.comment}
                      </p>

                      <div className="flex items-center justify-between md:pl-[52px]">
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-green-500 font-semibold flex items-center gap-1 bg-green-500/10 px-2 py-1 rounded-md">
                            ✓ Verified Purchase
                          </span>
                        </div>

                        {/* Actions for owner */}
                        {isOwner && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditInit(r)}
                              className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-colors"
                              title="Edit Review"
                            >
                              <FiEdit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(r._id)}
                              className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                              title="Delete Review"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* 👇 SEE MORE */}
              {reviews.length > 3 && (
                <div className="text-center pt-4">
                  <button
                    onClick={() => setShowAll(!showAll)}
                    className="px-6 py-3 border border-white/10 rounded-xl text-sm font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    {showAll ? "Show Less" : `See All ${reviews.length} Reviews`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}