import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { submitGameResult, getLeaderboard, getPlayerGameHistory, getPlayerScore, getOrCreateScore } from "./db";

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

  game: router({
    /**
     * Oyun sonucunu kaydet ve skorları güncelle
     */
    submitResult: protectedProcedure
      .input(
        z.object({
          username: z.string().min(1).max(50),
          club: z.string(),
          guesses: z.number().min(1).max(6),
          won: z.boolean(),
          timeTaken: z.number().min(0),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error("Not authenticated");
        
        const result = await submitGameResult(
          ctx.user.id,
          input.username,
          input.club,
          input.guesses,
          input.won,
          input.timeTaken
        );

        return result;
      }),

    /**
     * Global liderlik tablosunu al
     */
    getLeaderboard: publicProcedure
      .input(z.object({ limit: z.number().min(1).max(100).default(100) }).optional())
      .query(async ({ input }) => {
        const limit = input?.limit || 100;
        return await getLeaderboard(limit);
      }),

    /**
     * Oyuncunun oyun geçmişini al
     */
    getPlayerHistory: protectedProcedure
      .input(z.object({ limit: z.number().min(1).max(50).default(10) }).optional())
      .query(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error("Not authenticated");
        const limit = input?.limit || 10;
        return await getPlayerGameHistory(ctx.user.id, limit);
      }),

    /**
     * Oyuncunun skorlarını al
     */
    getPlayerScore: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new Error("Not authenticated");
      return await getPlayerScore(ctx.user.id);
    }),

    /**
     * Oyuncunun skorlarını oluştur/al
     */
    getOrCreateScore: protectedProcedure
      .input(z.object({ username: z.string().min(1).max(50) }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error("Not authenticated");
        return await getOrCreateScore(ctx.user.id, input.username);
      }),
  }),
});

export type AppRouter = typeof appRouter;
