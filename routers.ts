import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";

// URL do checkout InfinitePay
const INFINITEPAY_CHECKOUT_URL = "https://checkout.infinitepay.io/geracao-carburada/MEnt885I1";
import { getActiveEbook, getAllPayments, getAllUsers, toggleUserAccess } from "./db";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { ebookRouter } from "./ebookRouter";
import { contentRouter } from "./contentRouter";
import { adminRouter } from "./adminRouter";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  checkout: router({
    getCheckoutUrl: protectedProcedure.query(() => {
      return { url: INFINITEPAY_CHECKOUT_URL };
    }),
  }),

  ebook: router({
    getActive: protectedProcedure.query(async ({ ctx }) => {
      // Verificar se o usuário tem acesso
      if (!ctx.user.paid || !ctx.user.accessEnabled) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Você precisa adquirir o ebook para ter acesso"
        });
      }

      const ebook = await getActiveEbook();
      if (!ebook) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Nenhum ebook ativo encontrado"
        });
      }

      return ebook;
    }),
  }),

  ebookManagement: ebookRouter,
  contentManagement: contentRouter,
  admin: adminRouter,

  // Legacy admin routes (kept for backward compatibility)
  legacyAdmin: router({
    checkAdmin: protectedProcedure.query(({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado. Apenas administradores podem acessar esta área."
        });
      }
      return { isAdmin: true };
    }),

    // Dashboard statistics
    getStats: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado"
        });
      }

      const users = await getAllUsers();
      const payments = await getAllPayments();

      const totalUsers = users.length;
      const totalBuyers = users.filter(u => u.paid).length;
      const totalRevenue = payments
        .filter(p => p.status === "paid" || p.status === "approved")
        .reduce((sum, p) => sum + parseFloat(p.amount), 0);

      return {
        totalUsers,
        totalBuyers,
        totalPayments: payments.length,
        totalRevenue: totalRevenue.toFixed(2)
      };
    }),

    // Listar todos os usuários
    listUsers: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado"
        });
      }

      return await getAllUsers();
    }),

    // Listar todos os pagamentos
    listPayments: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado"
        });
      }

      return await getAllPayments();
    }),

    // Alternar acesso do usuário
    toggleAccess: protectedProcedure
      .input(z.object({
        userId: z.number(),
        accessEnabled: z.boolean()
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Acesso negado"
          });
        }

        await toggleUserAccess(input.userId, input.accessEnabled);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
