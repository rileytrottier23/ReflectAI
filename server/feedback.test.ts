import { afterEach, describe, expect, it } from "vitest";
import { buildFeedbackEmail, feedbackRecipient, feedbackSchema } from "./feedback";

describe("feedbackSchema", () => {
  it("accepts a rating from 1 to 10 with or without a comment", () => {
    expect(feedbackSchema.parse({ rating: 1 })).toEqual({ rating: 1, comment: "" });
    expect(feedbackSchema.parse({ rating: 10, comment: "  Love it  " })).toEqual({ rating: 10, comment: "Love it" });
  });

  it.each([0, 11, 5.5, "7", null, undefined])("rejects rating %s", (rating) => {
    expect(feedbackSchema.safeParse({ rating }).success).toBe(false);
  });

  it("caps the comment at 1000 characters", () => {
    expect(feedbackSchema.safeParse({ rating: 5, comment: "a".repeat(1000) }).success).toBe(true);
    expect(feedbackSchema.safeParse({ rating: 5, comment: "a".repeat(1001) }).success).toBe(false);
  });
});

describe("buildFeedbackEmail", () => {
  it("puts the rating in the subject and the comment in the body", () => {
    const email = buildFeedbackEmail({ rating: 8, comment: "Nice reports" }, "user@example.com");
    expect(email.subject).toBe("ReflectAI feedback: 8/10");
    expect(email.text).toContain("Rating: 8/10");
    expect(email.text).toContain("From: user@example.com");
    expect(email.text).toContain("Nice reports");
  });

  it("says when there is no comment", () => {
    expect(buildFeedbackEmail({ rating: 3, comment: "" }, "u@example.com").text).toContain("(no comment)");
  });
});

describe("feedbackRecipient", () => {
  const original = process.env.FEEDBACK_EMAIL;
  afterEach(() => {
    if (original === undefined) delete process.env.FEEDBACK_EMAIL;
    else process.env.FEEDBACK_EMAIL = original;
  });

  it("uses FEEDBACK_EMAIL when set", () => {
    process.env.FEEDBACK_EMAIL = " owner@example.com ";
    expect(feedbackRecipient()).toBe("owner@example.com");
  });

  it("falls back to the published support address", () => {
    delete process.env.FEEDBACK_EMAIL;
    expect(feedbackRecipient()).toBe("riley.a.trottier@gmail.com");
  });
});
