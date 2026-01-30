import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { landingContent } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

export const contentRouter = router({
  // Obter conteúdo por chave
  get: protectedProcedure
    .input(z.object({
      key: z.string()
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) {
        return null;
      }

      const result = await db.select()
        .from(landingContent)
        .where(eq(landingContent.key, input.key))
        .limit(1);

      return result.length > 0 ? result[0] : null;
    }),

  // Listar todo o conteúdo
  list: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Acesso negado"
      });
    }

    const db = await getDb();
    if (!db) {
      return [];
    }

    return await db.select().from(landingContent);
  }),

  // Atualizar ou criar conteúdo de texto
  upsertText: protectedProcedure
    .input(z.object({
      key: z.string(),
      value: z.string()
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado"
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available"
        });
      }

      // Verificar se já existe
      const existing = await db.select()
        .from(landingContent)
        .where(eq(landingContent.key, input.key))
        .limit(1);

      if (existing.length > 0) {
        // Atualizar
        await db.update(landingContent)
          .set({
            value: input.value,
            updatedBy: ctx.user.id
          })
          .where(eq(landingContent.key, input.key));
      } else {
        // Criar
        await db.insert(landingContent).values({
          key: input.key,
          type: "text",
          value: input.value,
          updatedBy: ctx.user.id
        });
      }

      return { success: true };
    }),

  // Upload de imagem
  uploadImage: protectedProcedure
    .input(z.object({
      key: z.string(),
      imageData: z.string(), // Base64
      mimeType: z.string()
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado"
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available"
        });
      }

      try {
        // Converter base64 para buffer
        const base64Data = input.imageData.split(',')[1] || input.imageData;
        const buffer = Buffer.from(base64Data, 'base64');

        // Gerar chave única para o arquivo
        const fileKey = `landing/${input.key}-${nanoid()}.${input.mimeType.split('/')[1]}`;
        
        // Upload para S3
        const { url } = await storagePut(fileKey, buffer, input.mimeType);

        // Verificar se já existe
        const existing = await db.select()
          .from(landingContent)
          .where(eq(landingContent.key, input.key))
          .limit(1);

        if (existing.length > 0) {
          // Atualizar
          await db.update(landingContent)
            .set({
              value: url,
              updatedBy: ctx.user.id
            })
            .where(eq(landingContent.key, input.key));
        } else {
          // Criar
          await db.insert(landingContent).values({
            key: input.key,
            type: "image",
            value: url,
            updatedBy: ctx.user.id
          });
        }

        return { success: true, url };
      } catch (error) {
        console.error("[Content Upload] Error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao fazer upload da imagem"
        });
      }
    }),

  // Deletar conteúdo
  delete: protectedProcedure
    .input(z.object({
      key: z.string()
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Acesso negado"
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available"
        });
      }

      await db.delete(landingContent).where(eq(landingContent.key, input.key));

      return { success: true };
    })
});
