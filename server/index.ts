import cors from "cors";
import express from "express";
import { fileURLToPath } from "node:url";
import { loadEnvironment } from "../db/env";
import {
  createCommentSchema,
  createForkSystemSchema,
  loginSchema,
  registerSchema,
  createPostSchema,
  createNodeSchema,
  createPageSchema,
  createReportSchema,
  createSystemSchema,
  createLinkSchema,
  updateNodeSchema,
  updateLinkSchema,
  updatePageSchema,
  updatePrivacySchema,
  updateProfileSchema,
  updateReportStatusSchema,
  voteOnPostSchema,
} from "../src/lib/validation";
import { createAuthService } from "./auth-service";
import { createContentService, getContentServiceMode } from "./content-service";
import { createModerationService } from "./moderation-service";
import { createNotificationService } from "./notification-service";

export function createApp() {
  loadEnvironment();
  const app = express();
  const contentService = createContentService();
  const authService = createAuthService();
  const moderationService = createModerationService();
  const notificationService = createNotificationService();
  const contentMode = getContentServiceMode();

  app.use(cors());
  app.use(express.json());

  app.get("/api/v1/health", (_req, res) => {
    res.json({ data: { ok: true, service: "belief-atlas-api", contentMode } });
  });

  app.post("/api/v1/auth/register", async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid registration payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await authService.register(parsed.data);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to register.";
      return res.status(409).json({
        error: {
          code: "CONFLICT",
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/auth/login", async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid login payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await authService.login(parsed.data);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to log in.";
      return res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/auth/logout", async (req, res) => {
    const token = readSessionToken(req);
    const data = await authService.logout(token);
    return res.json({ data });
  });

  app.get("/api/v1/me", async (req, res) => {
    const token = readSessionToken(req);
    const data = await authService.getMe(token);

    if (!data) {
      return res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "You are not logged in.",
          details: {},
        },
      });
    }

    return res.json({ data });
  });

  app.patch("/api/v1/me/profile", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid profile payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const profile = await authService.updateProfile(me.user.id, parsed.data);
      return res.json({ data: { profile } });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update profile.";
      const status = message.includes("taken") ? 409 : message.includes("not found") ? 404 : 500;
      const code = status === 409 ? "CONFLICT" : status === 404 ? "NOT_FOUND" : "INTERNAL_ERROR";
      return res.status(status).json({ error: { code, message, details: {} } });
    }
  });

  app.patch("/api/v1/me/privacy", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = updatePrivacySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid privacy payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const profile = await authService.updatePrivacy(me.user.id, parsed.data);
      return res.json({ data: { profile } });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update privacy settings.";
      const status = message.includes("not found") ? 404 : 500;
      const code = status === 404 ? "NOT_FOUND" : "INTERNAL_ERROR";
      return res.status(status).json({ error: { code, message, details: {} } });
    }
  });

  app.get("/api/v1/profiles/:handle", async (req, res) => {
    const data = await authService.getProfileByHandle(req.params.handle);

    if (!data) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND",
          message: "Profile not found.",
          details: {},
        },
      });
    }

    return res.json({ data });
  });

  app.get("/api/v1/systems", (_req, res) => {
    contentService.listSystems().then((data) => {
      res.json({ data, meta: { total: data.length } });
    });
  });

  app.get("/api/v1/systems/featured", (_req, res) => {
    contentService.listFeaturedSystems().then((data) => {
      res.json({ data });
    });
  });

  app.post("/api/v1/systems", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = createSystemSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid system payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createSystem(parsed.data, me.user.id);
      await authService.addMembership(me.user.id, data.system.id, "steward");
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create system.";
      const code = message.includes("already exists") ? "CONFLICT" : "INTERNAL_ERROR";
      const status = code === "CONFLICT" ? 409 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/systems/:systemId/forks", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = createForkSystemSchema.safeParse({
      ...req.body,
      parentSystemId: req.params.systemId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid fork system payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createForkSystem(parsed.data, me.user.id);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create forked system.";
      const status =
        message.includes("already exists") ? 409 : message.includes("not found") ? 404 : 500;
      const code = status === 409 ? "CONFLICT" : status === 404 ? "NOT_FOUND" : "INTERNAL_ERROR";
      return res.status(status).json({ error: { code, message, details: {} } });
    }
  });

  app.post("/api/v1/systems/:systemId/pages", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = createPageSchema.safeParse({
      ...req.body,
      systemId: req.params.systemId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid page payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createPage(parsed.data, me.user.id);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create page.";
      const code =
        message.includes("already exists")
          ? "CONFLICT"
          : message.includes("not found")
            ? "NOT_FOUND"
            : "INTERNAL_ERROR";
      const status = code === "CONFLICT" ? 409 : code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/systems/:systemId/nodes", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = createNodeSchema.safeParse({
      ...req.body,
      systemId: req.params.systemId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid node payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createNode(parsed.data, me.user.id);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create node.";
      const code =
        message.includes("already exists")
          ? "CONFLICT"
          : message.includes("not found")
            ? "NOT_FOUND"
            : "INTERNAL_ERROR";
      const status = code === "CONFLICT" ? 409 : code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.get("/api/v1/systems/:slug", async (req, res) => {
    const me = await getOptionalAuthenticatedUser(req, authService);

    contentService.getSystemBySlug(req.params.slug, me?.user.id).then((system) => {
      if (!system) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "System not found." } });
      }

      return res.json({ data: system });
    });
  });

  app.post("/api/v1/systems/:systemId/follow", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    try {
      const data = await contentService.followSystem(req.params.systemId, me.user.id);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to follow system.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.delete("/api/v1/systems/:systemId/follow", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    try {
      const data = await contentService.unfollowSystem(req.params.systemId, me.user.id);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to unfollow system.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.get("/api/v1/pages/:slug", (req, res) => {
    contentService.getPageBySlug(req.params.slug).then((page) => {
      if (!page) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "Page not found." } });
      }

      return res.json({ data: page });
    });
  });

  app.patch("/api/v1/pages/:id", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = updatePageSchema.safeParse({
      ...req.body,
      id: req.params.id,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid page update payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.updatePage(parsed.data, me.user.id);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update page.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.get("/api/v1/nodes/:id", (req, res) => {
    contentService.getNodeById(req.params.id).then((node) => {
      if (!node) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "Node not found." } });
      }

      return res.json({ data: node });
    });
  });

  app.patch("/api/v1/nodes/:id", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = updateNodeSchema.safeParse({
      ...req.body,
      id: req.params.id,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid node update payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.updateNode(parsed.data, me.user.id);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update node.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/nodes/:id/links", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = createLinkSchema.safeParse({
      ...req.body,
      sourceNodeId: req.params.id,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid link payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createLink(parsed.data, me.user.id);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create link.";
      const normalized = message.toLowerCase();
      const code = normalized.includes("not found")
        ? "NOT_FOUND"
        : normalized.includes("cannot") || normalized.includes("already")
          ? "VALIDATION_ERROR"
          : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : code === "VALIDATION_ERROR" ? 400 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.delete("/api/v1/nodes/:id/links/:linkId", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    try {
      const data = await contentService.deleteLink(req.params.linkId, req.params.id, me.user.id);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete relationship.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.patch("/api/v1/nodes/:id/links/:linkId", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = updateLinkSchema.safeParse({
      ...req.body,
      sourceNodeId: req.params.id,
      linkId: req.params.linkId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid relationship update payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.updateLink(parsed.data, me.user.id);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update relationship.";
      const normalized = message.toLowerCase();
      const code = normalized.includes("not found")
        ? "NOT_FOUND"
        : normalized.includes("cannot") || normalized.includes("already")
          ? "VALIDATION_ERROR"
          : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : code === "VALIDATION_ERROR" ? 400 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.get("/api/v1/communities", (_req, res) => {
    contentService.listCommunities().then((data) => {
      res.json({
        data,
        meta: { total: data.length },
      });
    });
  });

  app.get("/api/v1/communities/:slug", async (req, res) => {
    const me = await getOptionalAuthenticatedUser(req, authService);

    contentService.getCommunityBySlug(req.params.slug, me?.user.id).then((community) => {
      if (!community) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "Community not found." } });
      }

      return res.json({ data: community });
    });
  });

  app.post("/api/v1/communities/:communityId/follow", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    try {
      const data = await contentService.followCommunity(req.params.communityId, me.user.id);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to follow community.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.delete("/api/v1/communities/:communityId/follow", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    try {
      const data = await contentService.unfollowCommunity(req.params.communityId, me.user.id);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to unfollow community.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/communities/:communityId/posts", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = createPostSchema.safeParse({
      ...req.body,
      communityId: req.params.communityId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid post payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createPost(parsed.data, me.user.id);
      return res.status(201).json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create post.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.get("/api/v1/posts/:id", async (req, res) => {
    const me = await getOptionalAuthenticatedUser(req, authService);

    contentService.getPostById(req.params.id, me?.user.id).then((post) => {
      if (!post) {
        return res
          .status(404)
          .json({ error: { code: "NOT_FOUND", message: "Post not found." } });
      }

      return res.json({ data: post });
    });
  });

  app.post("/api/v1/posts/:postId/comments", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = createCommentSchema.safeParse({
      ...req.body,
      postId: req.params.postId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid comment payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.createComment(parsed.data, me.user.id);
      if (data.notifyUserId) {
        await notificationService.createNotification({
          userId: data.notifyUserId,
          notificationType: "reply",
          entityType: "post",
          entityId: parsed.data.postId,
          message: `${me.profile.displayName} replied to your post.`,
          href: `/posts/${parsed.data.postId}`,
        });
      }
      return res.status(201).json({ data: { comment: data.comment } });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create comment.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/posts/:postId/votes", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = voteOnPostSchema.safeParse({
      ...req.body,
      postId: req.params.postId,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid vote payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await contentService.voteOnPost(parsed.data, me.user.id);
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to vote on post.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.post("/api/v1/reports", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const parsed = createReportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid report payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    const data = await moderationService.createReport({
      ...parsed.data,
      reporterId: me.user.id,
    });
    return res.status(201).json({ data });
  });

  app.get("/api/v1/reports", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    if (me.user.platformRole !== "admin") {
      return res.status(403).json({
        error: {
          code: "FORBIDDEN",
          message: "Admin access required.",
          details: {},
        },
      });
    }

    const data = await moderationService.listReports(String(req.query.status ?? "") || undefined);
    return res.json({ data, meta: { total: data.length } });
  });

  app.post("/api/v1/reports/:id/actions", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    if (me.user.platformRole !== "admin") {
      return res.status(403).json({
        error: {
          code: "FORBIDDEN",
          message: "Admin access required.",
          details: {},
        },
      });
    }

    const parsed = updateReportStatusSchema.safeParse({
      ...req.body,
      reportId: req.params.id,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid moderation action payload.",
          details: parsed.error.flatten(),
        },
      });
    }

    try {
      const data = await moderationService.updateReportStatus({
        ...parsed.data,
        performedBy: me.user.id,
      });
      if (data.notifyUserId) {
        await notificationService.createNotification({
          userId: data.notifyUserId,
          notificationType: "moderation_notice",
          entityType: data.report.targetType,
          entityId: data.report.targetId,
          message: `Your report on ${data.report.targetType} was marked ${data.report.status}.`,
          href:
            data.report.targetType === "post" ? `/posts/${data.report.targetId}` : undefined,
        });
      }
      return res.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update report.";
      const code = message.includes("not found") ? "NOT_FOUND" : "INTERNAL_ERROR";
      const status = code === "NOT_FOUND" ? 404 : 500;

      return res.status(status).json({
        error: {
          code,
          message,
          details: {},
        },
      });
    }
  });

  app.get("/api/v1/notifications", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const data = await notificationService.listNotifications(me.user.id);
    return res.json({ data, meta: { total: data.length } });
  });

  app.post("/api/v1/notifications/read-all", async (req, res) => {
    const me = await getAuthenticatedUser(req, res, authService);
    if (!me) {
      return;
    }

    const data = await notificationService.markAllRead(me.user.id);
    return res.json({ data });
  });

  app.get("/api/v1/search", (req, res) => {
    contentService.search(String(req.query.q ?? "")).then((data) => {
      res.json({
        data,
      });
    });
  });

  app.get("/api/v1/compare", (req, res) => {
    contentService
      .compare(String(req.query.left ?? ""), String(req.query.right ?? ""))
      .then((data) => {
        res.json({
          data,
        });
      });
  });

  app.get("/api/v1/atlas", (_req, res) => {
    contentService.getAtlasSummary().then((data) => {
      res.json({ data });
    });
  });

  return app;
}

const port = Number(process.env.PORT ?? 8787);
const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const app = createApp();
  app.listen(port, () => {
    console.log(`Belief Atlas API running on http://localhost:${port}`);
  });
}

function readSessionToken(req: express.Request) {
  const header = req.header("x-session-token");
  return header?.trim() ? header : null;
}

async function getAuthenticatedUser(
  req: express.Request,
  res: express.Response,
  authService: ReturnType<typeof createAuthService>,
) {
  try {
    return await authService.requireUser(readSessionToken(req));
  } catch {
    res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "You are not logged in.",
        details: {},
      },
    });
    return null;
  }
}

async function getOptionalAuthenticatedUser(
  req: express.Request,
  authService: ReturnType<typeof createAuthService>,
) {
  return authService.getMe(readSessionToken(req));
}
