import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import {
  getAllUsers,
  updateUserPaidStatus,
  getProductPricing,
  updateProductPricing,
  getPlatformSetting,
  updatePlatformSetting,
  createAuditLog,
  getAuditLogs,
  searchUsersByEmail,
  getUserById,
  getAllPayments,
} from "./db";

// Helper to check if user is admin
function ensureAdmin(userRole?: string) {
  if (userRole !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Admin access required",
    });
  }
}

export const adminRouter = router({
  // User Management
  users: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      ensureAdmin(ctx.user?.role);
      return await getAllUsers();
    }),

    search: protectedProcedure
      .input(z.object({ email: z.string().email() }))
      .query(async ({ ctx, input }) => {
        ensureAdmin(ctx.user?.role);
        return await searchUsersByEmail(input.email);
      }),

    getById: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ ctx, input }) => {
        ensureAdmin(ctx.user?.role);
        return await getUserById(input.userId);
      }),

    togglePaid: protectedProcedure
      .input(z.object({ userId: z.number(), paid: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        ensureAdmin(ctx.user?.role);

        await updateUserPaidStatus(input.userId, input.paid);

        // Log audit
        await createAuditLog({
          adminId: ctx.user!.id,
          action: "TOGGLE_USER_PAID",
          entityType: "user",
          entityId: input.userId.toString(),
          changes: JSON.stringify({ paid: input.paid }),
          ipAddress: ctx.req.ip,
          userAgent: ctx.req.headers["user-agent"],
        });

        return { success: true };
      }),
  }),

  // Pricing Management
  pricing: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      ensureAdmin(ctx.user?.role);
      return await getProductPricing();
    }),

    update: protectedProcedure
      .input(
        z.object({
          price: z.string().regex(/^\d+(\.\d{2})?$/),
          checkoutUrl: z.string().url(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        ensureAdmin(ctx.user?.role);

        await updateProductPricing(input.price, input.checkoutUrl, ctx.user!.id);

        // Log audit
        await createAuditLog({
          adminId: ctx.user!.id,
          action: "UPDATE_PRICING",
          entityType: "pricing",
          changes: JSON.stringify({ price: input.price, checkoutUrl: input.checkoutUrl }),
          ipAddress: ctx.req.ip,
          userAgent: ctx.req.headers["user-agent"],
        });

        return { success: true };
      }),
  }),

  // Platform Settings
  settings: router({
    get: protectedProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ ctx, input }) => {
        ensureAdmin(ctx.user?.role);
        return await getPlatformSetting(input.key);
      }),

    update: protectedProcedure
      .input(z.object({ key: z.string(), value: z.string() }))
      .mutation(async ({ ctx, input }) => {
        ensureAdmin(ctx.user?.role);

        await updatePlatformSetting(input.key, input.value, ctx.user!.id);

        // Log audit
        await createAuditLog({
          adminId: ctx.user!.id,
          action: "UPDATE_SETTING",
          entityType: "setting",
          entityId: input.key,
          changes: JSON.stringify({ value: input.value }),
          ipAddress: ctx.req.ip,
          userAgent: ctx.req.headers["user-agent"],
        });

        return { success: true };
      }),
  }),

  // Audit Logs
  logs: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().min(1).max(500).default(100) }))
      .query(async ({ ctx, input }) => {
        ensureAdmin(ctx.user?.role);
        return await getAuditLogs(input.limit);
      }),
  }),

  // Payments
  payments: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      ensureAdmin(ctx.user?.role);
      return await getAllPayments();
    }),
  }),
});
