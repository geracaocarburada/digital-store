import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { ebooks } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

export const ebookRouter = router({
  // Upload de novo ebook
  upload: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      htmlContent: z.string().min(1),
      version: z.string().min(1)
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem fazer upload de ebooks"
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
        // Gerar chave única para o arquivo
        const fileKey = `ebooks/${nanoid()}-${input.version}.html`;
        
        // Upload para S3
        const { url } = await storagePut(
          fileKey,
          Buffer.from(input.htmlContent, 'utf-8'),
          'text/html'
        );

        // Desativar todos os ebooks anteriores
        await db.update(ebooks)
          .set({ isActive: false })
          .where(eq(ebooks.isActive, true));

        // Inserir novo ebook
        const result = await db.insert(ebooks).values({
          title: input.title,
          description: input.description || null,
          fileKey: fileKey,
          fileUrl: url,
          version: input.version,
          isActive: true,
          uploadedBy: ctx.user.id
        });

        return {
          success: true,
          message: "Ebook enviado com sucesso",
          ebookId: result[0].insertId
        };
      } catch (error) {
        console.error("[Ebook Upload] Error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao fazer upload do ebook"
        });
      }
    }),

  // Listar todos os ebooks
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

    return await db.select().from(ebooks).orderBy(desc(ebooks.createdAt));
  }),

  // Ativar um ebook específico
  activate: protectedProcedure
    .input(z.object({
      ebookId: z.number()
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

      // Desativar todos os ebooks
      await db.update(ebooks)
        .set({ isActive: false })
        .where(eq(ebooks.isActive, true));

      // Ativar o ebook selecionado
      await db.update(ebooks)
        .set({ isActive: true })
        .where(eq(ebooks.id, input.ebookId));

      return { success: true };
    }),

  // Deletar um ebook
  delete: protectedProcedure
    .input(z.object({
      ebookId: z.number()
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

      // Verificar se o ebook está ativo
      const ebookToDelete = await db.select()
        .from(ebooks)
        .where(eq(ebooks.id, input.ebookId))
        .limit(1);

      if (ebookToDelete.length > 0 && ebookToDelete[0].isActive) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Não é possível deletar o ebook ativo. Ative outro ebook primeiro."
        });
      }

      await db.delete(ebooks).where(eq(ebooks.id, input.ebookId));

      return { success: true };
    })
});
