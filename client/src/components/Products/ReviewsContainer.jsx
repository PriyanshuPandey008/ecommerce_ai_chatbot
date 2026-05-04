import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Star } from "lucide-react";
import { postProductReview } from "../../store/slices/productSlice";
import { toast } from "react-toastify";

const ReviewsContainer = ({ product, productReviews }) => {
  const dispatch = useDispatch();
  const { authUser } = useSelector((state) => state.auth);
  
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!authUser) {
      toast.error("Please login to submit a review.");
      return;
    }
    dispatch(postProductReview({ productId: product._id, rating, comment }));
    setComment("");
    setRating(5);
  };

  return (
    <div className="mt-16 pt-16 border-t border-border">
      <h2 className="text-2xl font-bold mb-8">Customer Reviews</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Write a review */}
        <div>
          <h3 className="text-xl font-semibold mb-6">Write a Review</h3>
          {!authUser ? (
            <p className="text-muted-foreground p-4 bg-secondary/50 rounded-lg">
              You must be logged in to post a review.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 glass-card p-6 rounded-2xl">
              <div>
                <label className="block text-sm font-medium mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className={`p-1 ${star <= rating ? "text-yellow-400" : "text-gray-400"}`}
                    >
                      <Star className={`w-6 h-6 ${star <= rating ? "fill-current" : ""}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Comment</label>
                <textarea
                  required
                  rows="4"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-4 py-2 bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none text-foreground"
                  placeholder="Share your thoughts about this product..."
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-primary text-primary-foreground font-semibold rounded-lg hover:opacity-90 transition-opacity"
              >
                Submit Review
              </button>
            </form>
          )}
        </div>

        {/* Display Reviews */}
        <div>
          <h3 className="text-xl font-semibold mb-6">
            Reviews ({productReviews?.length || 0})
          </h3>
          {(!productReviews || productReviews.length === 0) ? (
            <p className="text-muted-foreground">No reviews yet. Be the first to review this product!</p>
          ) : (
            <div className="space-y-6">
              {productReviews.map((review) => (
                <div key={review._id} className="border-b border-border pb-6 last:border-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                        {review.name?.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-foreground">{review.name}</span>
                    </div>
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-current" : "text-gray-400"}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-muted-foreground mt-2">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewsContainer;
