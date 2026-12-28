import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const COMMENT_MAX = 1000;

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function FeedbackDialog({ open, onOpenChange }: FeedbackDialogProps) {
  const { toast } = useToast();
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");

  const reset = () => {
    setRating(null);
    setComment("");
  };

  const sendFeedback = useMutation({
    mutationFn: async () => apiRequest("POST", "/api/feedback", { rating, comment }),
    onSuccess: () => {
      toast({ title: "Thanks for the feedback", description: "It's been sent to the ReflectAI team." });
      reset();
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({ title: "Feedback not sent", description: error.message, variant: "destructive" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Send feedback</DialogTitle>
          <DialogDescription>Tell us how ReflectAI is working for you.</DialogDescription>
        </DialogHeader>

        <form
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (rating !== null) sendFeedback.mutate();
          }}
        >
          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-medium mb-2">How much do you enjoy the app? (1 to 10)</legend>
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <label key={n} className="relative">
                  <input
                    type="radio"
                    name="feedback-rating"
                    value={n}
                    required
                    checked={rating === n}
                    onChange={() => setRating(n)}
                    className="peer sr-only"
                  />
                  <span className="flex h-10 cursor-pointer items-center justify-center rounded-md border border-gray-200 bg-white text-sm font-medium text-gray-900 transition-colors hover:bg-beige-50 peer-checked:border-sage-800 peer-checked:bg-sage-800 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                    {n}
                  </span>
                </label>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-600">
              <span>Not at all</span>
              <span>Love it</span>
            </div>
          </fieldset>

          <div className="flex flex-col gap-2">
            <Label htmlFor="feedback-comment">Comment (optional)</Label>
            <Textarea
              id="feedback-comment"
              value={comment}
              maxLength={COMMENT_MAX}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What's working, what isn't, what you'd like to see"
              rows={5}
            />
            <p className="text-xs text-gray-600 text-right">
              {comment.length}/{COMMENT_MAX}
            </p>
          </div>

          <DialogFooter className="items-center gap-2">
            {rating === null && <p className="text-xs text-gray-600">Pick a rating to send</p>}
            <Button
              type="submit"
              disabled={rating === null || sendFeedback.isPending}
              className="bg-sage-800 hover:bg-sage-900 text-white"
            >
              {sendFeedback.isPending ? "Sending..." : "Send feedback"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
