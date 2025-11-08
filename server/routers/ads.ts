/**
 * Ad Routers - tRPC endpoints for ad management and analytics
 */

import { router, publicProcedure, protectedProcedure, adminProcedure } from '../_core/trpc';
import { z } from 'zod';
import * as adService from '../services/adService';

export const adsRouter = router({
  // Public endpoints
  getEnabledAds: publicProcedure.query(async () => {
    return await adService.getEnabledAdConfigs();
  }),

  getAdsByType: publicProcedure
    .input(z.enum(['inline', 'popup', 'fullscreen', 'banner']))
    .query(async ({ input }) => {
      return await adService.getAdConfigsByType(input);
    }),

  recordImpression: publicProcedure
    .input(
      z.object({
        adId: z.string(),
        placement: z.string(),
        sessionId: z.string(),
        pageUrl: z.string(),
        userAgent: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const configId = parseInt(input.adId);
      if (isNaN(configId)) return { success: false };

      const result = await adService.recordAdImpression(
        configId,
        input.sessionId,
        input.pageUrl,
        input.userAgent,
        ctx.user?.id,
        ctx.req.ip
      );

      return { success: !!result };
    }),

  recordClick: publicProcedure
    .input(
      z.object({
        adId: z.string(),
        sessionId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const configId = parseInt(input.adId);
      if (isNaN(configId)) return { success: false };

      // Get the latest impression for this session and config
      const result = await adService.recordAdClick(
        0, // impressionId - would need to be tracked separately
        configId,
        input.sessionId,
        ctx.user?.id
      );

      return { success: !!result };
    }),

  // Admin endpoints
  getAllAds: adminProcedure.query(async () => {
    return await adService.getEnabledAdConfigs();
  }),

  getAdById: adminProcedure
    .input(z.number())
    .query(async ({ input }) => {
      return await adService.getAdConfig(input);
    }),

  createAd: adminProcedure
    .input(
      z.object({
        type: z.enum(['inline', 'popup', 'fullscreen', 'banner']),
        placement: z.string(),
        enabled: z.boolean().default(true),
        adSenseSlotId: z.string().optional(),
        frequency: z.number().optional(),
        delay: z.number().optional(),
        cooldown: z.number().optional(),
        targetPages: z.array(z.string()).optional(),
        excludePages: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      return await adService.createAdConfig({
        type: input.type,
        placement: input.placement,
        enabled: input.enabled,
        adSenseSlotId: input.adSenseSlotId,
        frequency: input.frequency,
        delay: input.delay,
        cooldown: input.cooldown,
        targetPages: input.targetPages ? JSON.stringify(input.targetPages) : undefined,
        excludePages: input.excludePages ? JSON.stringify(input.excludePages) : undefined,
      });
    }),

  updateAd: adminProcedure
    .input(
      z.object({
        id: z.number(),
        updates: z.object({
          type: z.enum(['inline', 'popup', 'fullscreen', 'banner']).optional(),
          placement: z.string().optional(),
          enabled: z.boolean().optional(),
          adSenseSlotId: z.string().optional(),
          frequency: z.number().optional(),
          delay: z.number().optional(),
          cooldown: z.number().optional(),
          targetPages: z.array(z.string()).optional(),
          excludePages: z.array(z.string()).optional(),
        }),
      })
    )
    .mutation(async ({ input }) => {
      return await adService.updateAdConfig(input.id, input.updates as any);
    }),

  deleteAd: adminProcedure
    .input(z.number())
    .mutation(async ({ input }) => {
      return await adService.deleteAdConfig(input);
    }),

  getAdAnalytics: adminProcedure
    .input(
      z.object({
        adId: z.number(),
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ input }) => {
      return await adService.getAdAnalytics(input.adId, input.startDate, input.endDate);
    }),

  estimateRevenue: adminProcedure
    .input(
      z.object({
        adId: z.number(),
        cpmRate: z.number().default(2.5),
      })
    )
    .query(async ({ input }) => {
      return await adService.estimateRevenue(input.adId, input.cpmRate);
    }),

  // Get platform-wide ad revenue
  getTotalRevenue: adminProcedure
    .input(
      z.object({
        cpmRate: z.number().default(2.5),
      })
    )
    .query(async ({ input }) => {
      const ads = await adService.getEnabledAdConfigs();
      let totalRevenue = 0;

      for (const ad of ads) {
        const revenue = await adService.estimateRevenue(ad.id, input.cpmRate);
        totalRevenue += revenue;
      }

      return { totalRevenue: parseFloat(totalRevenue.toFixed(2)) };
    }),
});
