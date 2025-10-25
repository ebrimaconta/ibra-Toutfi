import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, Edit2, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Review {
  id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  profiles: {
    full_name: string | null;
  } | null;
}

interface ProductReviewsProps {
  productId: string;
}

export const ProductReviews = ({ productId }: ProductReviewsProps) => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editingReview, setEditingReview] = useState<string | null>(null);

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['reviews', productId],
    queryFn: async () => {
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;

      // Fetch profiles for all reviews
      const userIds = reviewsData.map((r) => r.user_id);
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);

      if (profilesError) throw profilesError;

      // Map profiles to reviews
      const reviewsWithProfiles = reviewsData.map((review) => ({
        ...review,
        profiles: profilesData.find((p) => p.user_id === review.user_id) || null,
      }));

      return reviewsWithProfiles as Review[];
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: async ({ rating, comment }: { rating: number; comment: string }) => {
      if (!user) throw new Error('Must be logged in');

      const { error } = await supabase
        .from('reviews')
        .insert({
          product_id: productId,
          user_id: user.id,
          rating,
          comment: comment.trim() || null,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      setRating(5);
      setComment('');
      toast({ title: 'Review submitted successfully!' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error submitting review',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateReviewMutation = useMutation({
    mutationFn: async ({ reviewId, rating, comment }: { reviewId: string; rating: number; comment: string }) => {
      const { error } = await supabase
        .from('reviews')
        .update({ rating, comment: comment.trim() || null })
        .eq('id', reviewId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      setEditingReview(null);
      setRating(5);
      setComment('');
      toast({ title: 'Review updated successfully!' });
    },
  });

  const deleteReviewMutation = useMutation({
    mutationFn: async (reviewId: string) => {
      const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      toast({ title: 'Review deleted successfully!' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReview) {
      updateReviewMutation.mutate({ reviewId: editingReview, rating, comment });
    } else {
      createReviewMutation.mutate({ rating, comment });
    }
  };

  const handleEdit = (review: Review) => {
    setEditingReview(review.id);
    setRating(review.rating);
    setComment(review.comment || '');
  };

  const handleCancelEdit = () => {
    setEditingReview(null);
    setRating(5);
    setComment('');
  };

  const userReview = reviews?.find((r) => r.user_id === user?.id);
  const averageRating = reviews?.length
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const StarRating = ({ value, onChange }: { value: number; onChange?: (val: number) => void }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-5 w-5 ${
            star <= value ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'
          } ${onChange ? 'cursor-pointer' : ''}`}
          onClick={() => onChange?.(star)}
        />
      ))}
    </div>
  );

  if (isLoading) return <div>Loading reviews...</div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Reviews ({reviews?.length || 0})</span>
            {averageRating && (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{averageRating}</span>
                <StarRating value={parseFloat(averageRating)} />
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {user && !userReview && (
            <form onSubmit={handleSubmit} className="space-y-4 mb-6 p-4 border rounded-lg">
              <div>
                <label className="block text-sm font-medium mb-2">Your Rating</label>
                <StarRating value={rating} onChange={setRating} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Your Review (optional)</label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  rows={4}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={createReviewMutation.isPending}>
                  Submit Review
                </Button>
                {editingReview && (
                  <Button type="button" variant="outline" onClick={handleCancelEdit}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          )}

          <div className="space-y-4">
            {reviews?.map((review) => (
              <Card key={review.id}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{review.profiles?.full_name || 'Anonymous'}</p>
                      <StarRating value={review.rating} />
                    </div>
                    {user?.id === review.user_id && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(review)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteReviewMutation.mutate(review.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  {review.comment && <p className="text-muted-foreground mt-2">{review.comment}</p>}
                  <p className="text-sm text-muted-foreground mt-2">
                    {new Date(review.created_at).toLocaleDateString()}
                  </p>
                  {editingReview === review.id && (
                    <form onSubmit={handleSubmit} className="mt-4 space-y-4 p-4 border rounded-lg bg-muted/50">
                      <div>
                        <label className="block text-sm font-medium mb-2">Rating</label>
                        <StarRating value={rating} onChange={setRating} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Review</label>
                        <Textarea
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          rows={4}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit" size="sm" disabled={updateReviewMutation.isPending}>
                          Update
                        </Button>
                        <Button type="button" size="sm" variant="outline" onClick={handleCancelEdit}>
                          Cancel
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
