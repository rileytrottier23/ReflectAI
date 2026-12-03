import { afterEach, describe, expect, it, vi } from "vitest";
import * as Sentry from "@sentry/node";
import type { ErrorEvent } from "@sentry/node";
import { initSentry, scrubEvent } from "./sentry";

vi.mock("@sentry/node", () => ({ init: vi.fn(), captureException: vi.fn() }));

const journalText = "Today I felt anxious about work";

function eventWithJournalText(): ErrorEvent {
  return {
    type: undefined,
    event_id: "abc",
    level: "error",
    environment: "production",
    message: journalText,
    logentry: { message: journalText },
    tags: { note: journalText },
    contexts: { app: { note: journalText } },
    server_name: "host-1",
    request: {
      method: "POST",
      url: "https://reflectai.example/api/entries?q=anxious",
      data: { content: journalText },
      cookies: { session: "secret" },
      headers: { authorization: "Bearer token" },
      query_string: "q=anxious",
    },
    user: { id: "user-1", email: "someone@example.com" },
    breadcrumbs: [{ message: journalText }],
    extra: { body: journalText },
    exception: {
      values: [{
        type: "DatabaseError",
        value: `Failing row contains (${journalText})`,
        stacktrace: {
          frames: [{
            function: "createEntry",
            filename: "server/storage.ts",
            lineno: 42,
            vars: { content: journalText },
          }],
        },
      }],
    },
  };
}

describe("scrubEvent", () => {
  it("removes journal text and user details from error reports", () => {
    const sent = JSON.stringify(scrubEvent(eventWithJournalText()));
    expect(sent).not.toContain(journalText);
    expect(sent).not.toContain("q=anxious");
    expect(sent).not.toContain("secret");
    expect(sent).not.toContain("Bearer");
    expect(sent).not.toContain("someone@example.com");
    expect(sent).not.toContain("host-1");
  });

  it("keeps the error type, code location and request path", () => {
    const scrubbed = scrubEvent(eventWithJournalText());
    expect(scrubbed.request).toEqual({
      method: "POST",
      url: "https://reflectai.example/api/entries",
    });
    const exception = scrubbed.exception?.values?.[0];
    expect(exception?.type).toBe("DatabaseError");
    expect(exception?.stacktrace?.frames?.[0]).toMatchObject({
      function: "createEntry",
      filename: "server/storage.ts",
      lineno: 42,
    });
    expect(scrubbed.environment).toBe("production");
  });
});

describe("initSentry", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.mocked(Sentry.init).mockClear();
  });

  it("does nothing without SENTRY_DSN", () => {
    vi.stubEnv("SENTRY_DSN", "");
    expect(initSentry()).toBe(false);
    expect(Sentry.init).not.toHaveBeenCalled();
  });

  it("turns off data collection and scrubs every event", () => {
    vi.stubEnv("SENTRY_DSN", "https://key@o0.ingest.sentry.io/0");
    expect(initSentry()).toBe(true);
    const options = vi.mocked(Sentry.init).mock.calls[0][0]!;
    expect(options.dataCollection).toMatchObject({
      userInfo: false,
      httpBodies: [],
      genAI: { inputs: false, outputs: false },
      stackFrameVariables: false,
    });
    expect(options.tracesSampleRate).toBe(0);
    const sent = options.beforeSend!(eventWithJournalText(), {});
    expect(JSON.stringify(sent)).not.toContain(journalText);
  });
});
