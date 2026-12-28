import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { requireAuth } from "./middlewares/requireAuth";
import { generateCounselorReport, generateAnnualCounselorReport } from "./ai-service";
import { getClaudeUserProfileId } from "./claude-user-profile";
import { insertJournalEntrySchema, updateJournalEntrySchema } from "@shared/schema";
import { z } from "zod";
import { rateLimit } from "express-rate-limit";
import { handleMcpRequest } from "./mcp";
import { createOAuthRouter, resolveLegacyOwnerId } from "./oauth";
import { googleEnabled } from "./auth";
import { getAccessTokenOwner } from "./mcp-tokens";
import { buildFeedbackEmail, feedbackRecipient, feedbackSchema } from "./feedback";
import { sendEmail } from "./email";

export async function registerRoutes(app: Express): Promise<Server> {

  // OAuth 2.0 endpoints (for Claude MCP connector)
  app.use(createOAuthRouter());

  // Tells the sign-in page which providers are configured on this server.
  app.get("/api/auth-options", (_req, res) => {
    res.json({ google: googleEnabled });
  });

  app.get("/api/user", requireAuth, async (req: any, res) => {
    res.json({ id: req.dbUser.id, email: req.dbUser.email });
  });

  app.get("/api/journal/entries", requireAuth, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const entries = await storage.getUserJournalEntries(userId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch journal entries" });
    }
  });

  app.get("/api/journal/entries/:date", requireAuth, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const { date } = req.params;
      
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) {
        return res.status(400).json({ message: "Please select a valid date" });
      }
      
      const entry = await storage.getJournalEntry(userId, date);
      
      if (!entry) {
        return res.status(404).json({ message: "No journal entry found for this date" });
      }
      
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "We couldn't load your journal entry. Please try again" });
    }
  });

  app.post("/api/journal/entries", requireAuth, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const validatedData = insertJournalEntrySchema.parse(req.body);
      
      const existingEntry = await storage.getJournalEntry(userId, validatedData.date);
      if (existingEntry) {
        return res.status(400).json({ message: "You already have a journal entry for this date" });
      }
      
      const entry = await storage.createJournalEntry(userId, validatedData);
      res.json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Please check your journal entry and try again", errors: error.issues });
      }
      res.status(500).json({ message: "We couldn't save your journal entry. Please try again" });
    }
  });

  app.put("/api/journal/entries/:date", requireAuth, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const { date } = req.params;
      
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) {
        return res.status(400).json({ message: "Please select a valid date" });
      }
      
      const validatedData = updateJournalEntrySchema.parse(req.body);
      
      const entry = await storage.updateJournalEntry(userId, date, validatedData);
      res.json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Please check your journal entry and try again", errors: error.issues });
      }
      res.status(500).json({ message: "We couldn't update your journal entry. Please try again" });
    }
  });

  app.delete("/api/journal/entries/:date", requireAuth, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const { date } = req.params;
      
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) {
        return res.status(400).json({ message: "Please select a valid date" });
      }
      
      await storage.deleteJournalEntry(userId, date);
      res.json({ message: "Your journal entry has been deleted" });
    } catch (error) {
      res.status(500).json({ message: "We couldn't delete your journal entry. Please try again" });
    }
  });

  app.get("/api/journal/entries/month/:year/:month", requireAuth, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const { year, month } = req.params;
      
      const yearNum = parseInt(year);
      const monthNum = parseInt(month);
      
      if (isNaN(yearNum) || isNaN(monthNum) || monthNum < 1 || monthNum > 12 || yearNum < 1900 || yearNum > 2100) {
        return res.status(400).json({ message: "Please select a valid month and year" });
      }
      
      const entries = await storage.getUserJournalEntriesByMonth(userId, yearNum, monthNum);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "We couldn't load your journal entries. Please try again" });
    }
  });

  // AI reports are limited per signed-in user (these run after requireAuth),
  // so a shared IP doesn't block several people and one person can't get
  // around the limit by changing networks.
  const aiReportLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    keyGenerator: (req: any) => `user:${req.dbUser.id}`,
    message: { message: "You've generated too many reports recently. Please try again in an hour" },
    standardHeaders: true,
    legacyHeaders: false,
  });
  const aiReportDailyLimiter = rateLimit({
    windowMs: 24 * 60 * 60 * 1000,
    max: 20,
    keyGenerator: (req: any) => `user:${req.dbUser.id}`,
    message: { message: "You've reached today's report limit. Please try again tomorrow" },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Feedback is emailed to the owner. Limited per user so the form can't be
  // used to flood the inbox.
  const feedbackLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    keyGenerator: (req: any) => `user:${req.dbUser.id}`,
    message: { message: "You've sent a lot of feedback recently. Please try again in an hour" },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.post("/api/feedback", requireAuth, feedbackLimiter, async (req: any, res) => {
    const parsed = feedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Please pick a rating from 1 to 10 and keep comments under 1000 characters" });
    }
    try {
      const { subject, text } = buildFeedbackEmail(parsed.data, req.dbUser.email);
      await sendEmail({ to: feedbackRecipient(), subject, text, replyTo: req.dbUser.email });
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ message: "We couldn't send your feedback right now. Please try again" });
    }
  });

  app.get("/api/counselor/reports/monthly", requireAuth, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const reports = await storage.getSavedReports(userId, 'monthly');
      res.json(reports);
    } catch (error) {
      res.status(500).json({ message: "We couldn't load your saved reports. Please try again" });
    }
  });

  app.get("/api/counselor/reports/annual", requireAuth, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const reports = await storage.getSavedReports(userId, 'annual');
      res.json(reports);
    } catch (error) {
      res.status(500).json({ message: "We couldn't load your saved reports. Please try again" });
    }
  });

  app.post("/api/counselor/report", requireAuth, aiReportLimiter, aiReportDailyLimiter, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const { month, year } = req.body;
      
      if (!month || !year || month < 1 || month > 12 || year < 1900 || year > 2100) {
        return res.status(400).json({ message: "Please select a valid month and year" });
      }
      
      const entries = await storage.getUserJournalEntriesByMonth(userId, year, month);
      const userProfileId = await getClaudeUserProfileId(req.dbUser);
      const report = await generateCounselorReport(entries, month, year, userProfileId);

      await storage.saveReport(userId, 'monthly', month, year, report.recommendations, report.monthlyScore, report.detailedAnalysis);

      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "We couldn't generate your report right now. Please try again" });
    }
  });

  app.post("/api/counselor/annual-report", requireAuth, aiReportLimiter, aiReportDailyLimiter, async (req: any, res) => {
    try {
      const userId = req.dbUser.id.toString();
      const { year } = req.body;

      if (!year || year < 1900 || year > 2100) {
        return res.status(400).json({ message: "Please select a valid year" });
      }

      const entries = await storage.getUserJournalEntriesByYear(userId, year);
      const userProfileId = await getClaudeUserProfileId(req.dbUser);
      const report = await generateAnnualCounselorReport(entries, year, userProfileId);

      await storage.saveReport(userId, 'annual', null, year, report.recommendations, report.annualScore, report.detailedAnalysis);

      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "We couldn't generate your annual report right now. Please try again" });
    }
  });

  // ── MCP endpoint (/mcp) ────────────────────────────────────────────────────
  // Auth: Bearer access token issued by /oauth/token (random, expires hourly)
  // User identity: the user the token was issued to (pre-multi-user tokens
  // belong to the original owner, MCP_USER_EMAIL)
  const mcpAuthMiddleware = async (req: any, res: any, next: any) => {
    try {
      const header = req.headers["authorization"];
      const token = typeof header === "string" && header.startsWith("Bearer ")
        ? header.slice("Bearer ".length).trim()
        : "";
      const owner = token ? await getAccessTokenOwner(token) : undefined;
      if (!owner) {
        const base = `${req.protocol}://${req.headers.host}`;
        res.setHeader(
          "WWW-Authenticate",
          `Bearer realm="ReflectAI Journal", error="invalid_token", resource_metadata="${base}/.well-known/oauth-authorization-server"`
        );
        return res.status(401).json({ error: "Unauthorized" });
      }
      const userId = owner.userId ?? (await resolveLegacyOwnerId());
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      req.mcpUserId = userId;
      next();
    } catch (err) {
      console.error("[mcp] auth error", err);
      res.status(500).json({ error: "Internal error" });
    }
  };

  // Per-user limits on the connector (runs after mcpAuthMiddleware, so the key
  // is the token's user): one person can't slow the app for everyone else.
  const mcpLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    keyGenerator: (req: any) => `mcp:${req.mcpUserId}`,
    message: { error: "rate_limited", error_description: "Too many requests. Try again in a minute." },
    standardHeaders: true,
    legacyHeaders: false,
  });
  const mcpDailyLimiter = rateLimit({
    windowMs: 24 * 60 * 60 * 1000,
    max: 2000,
    keyGenerator: (req: any) => `mcp-day:${req.mcpUserId}`,
    message: { error: "rate_limited", error_description: "Daily limit reached. Try again tomorrow." },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.post("/mcp", mcpAuthMiddleware, mcpLimiter, mcpDailyLimiter, async (req, res) => {
    try {
      await handleMcpRequest(req, res);
    } catch (err) {
      console.error("[mcp] unhandled error", err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Internal MCP error" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
