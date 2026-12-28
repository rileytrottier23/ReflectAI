import { z } from "zod";

export const FEEDBACK_COMMENT_MAX = 1000;

export const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(10),
  comment: z.string().trim().max(FEEDBACK_COMMENT_MAX).optional().default(""),
});

export type Feedback = z.infer<typeof feedbackSchema>;

/**
 * Where feedback goes. Set FEEDBACK_EMAIL on Railway to change it; the
 * fallback is the support address already published on the Contact page.
 */
export function feedbackRecipient(): string {
  return process.env.FEEDBACK_EMAIL?.trim() || "riley.a.trottier@gmail.com";
}

export function buildFeedbackEmail(feedback: Feedback, fromEmail: string) {
  return {
    subject: `ReflectAI feedback: ${feedback.rating}/10`,
    text: [
      `Rating: ${feedback.rating}/10`,
      `From: ${fromEmail}`,
      "",
      "Comment:",
      feedback.comment || "(no comment)",
    ].join("\n"),
  };
}
