/**
 * Ad Service - Manages ad configurations, tracking, and analytics
 * Supports Google AdSense, inline ads, pop-ups, and full-screen ads
 */

import { getDb } from '../db';
import { adConfigs, adImpressions, adClicks } from '../../drizzle/schema';
import { eq, and } from 'drizzle-orm';

export interface AdConfig {
  id: number;
  type: 'inline' | 'popup' | 'fullscreen' | 'banner';
  placement: string;
  enabled: boolean;
  adSenseSlotId?: string | null;
  frequency?: number | null; // Max impressions per user per day
  delay?: number | null; // Delay before showing (ms)
  cooldown?: number | null; // Cooldown between shows (ms)
  targetPages?: string | null; // JSON string of pages where ad should show
  excludePages?: string | null; // JSON string of pages to exclude
  createdAt: Date;
  updatedAt: Date;
}

export interface AdImpression {
  id: number;
  configId: number;
  userId?: number;
  sessionId: string;
  pageUrl: string;
  userAgent: string;
  ipAddress?: string;
  timestamp: Date;
}

export interface AdClick {
  id: number;
  impressionId: number;
  configId: number;
  userId?: number;
  sessionId: string;
  timestamp: Date;
}

/**
 * Get all enabled ad configurations
 */
export async function getEnabledAdConfigs(): Promise<AdConfig[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    const configs = await db
      .select()
      .from(adConfigs)
      .where(eq(adConfigs.enabled, true));

    return configs as AdConfig[];
  } catch (error) {
    console.error('[AdService] Failed to get ad configs:', error);
    return [];
  }
}

/**
 * Get ad config by ID
 */
export async function getAdConfig(id: number): Promise<AdConfig | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(adConfigs)
      .where(eq(adConfigs.id, id))
      .limit(1);

    return result.length > 0 ? (result[0] as AdConfig) : null;
  } catch (error) {
    console.error('[AdService] Failed to get ad config:', error);
    return null;
  }
}

/**
 * Get ad configs by type
 */
export async function getAdConfigsByType(type: 'inline' | 'popup' | 'fullscreen' | 'banner'): Promise<AdConfig[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    const configs = await db
      .select()
      .from(adConfigs)
      .where(and(eq(adConfigs.type, type), eq(adConfigs.enabled, true)));

    return configs as AdConfig[];
  } catch (error) {
    console.error('[AdService] Failed to get ad configs by type:', error);
    return [];
  }
}

/**
 * Create ad impression record
 */
export async function recordAdImpression(
  configId: number,
  sessionId: string,
  pageUrl: string,
  userAgent: string,
  userId?: number,
  ipAddress?: string
): Promise<AdImpression | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db.insert(adImpressions).values({
      configId,
      userId,
      sessionId,
      pageUrl,
      userAgent,
      ipAddress,
      timestamp: new Date(),
    });

    return {
      id: 0,
      configId,
      userId: userId,
      sessionId,
      pageUrl,
      userAgent: userAgent || '',
      ipAddress: ipAddress,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error('[AdService] Failed to record ad impression:', error);
    return null;
  }
}

/**
 * Record ad click
 */
export async function recordAdClick(
  impressionId: number,
  configId: number,
  sessionId: string,
  userId?: number
): Promise<AdClick | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db.insert(adClicks).values({
      impressionId,
      configId,
      userId,
      sessionId,
      timestamp: new Date(),
    });

    return {
      id: 0,
      impressionId,
      configId,
      userId: userId,
      sessionId,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error('[AdService] Failed to record ad click:', error);
    return null;
  }
}

/**
 * Check if user has reached frequency cap for ad
 */
export async function checkFrequencyCap(
  configId: number,
  sessionId: string,
  maxImpressions: number = 5
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const impressions = await db
      .select()
      .from(adImpressions)
      .where(
        and(
          eq(adImpressions.configId, configId),
          eq(adImpressions.sessionId, sessionId)
        )
      );

    // Count impressions from today
    const todayImpressions = impressions.filter((imp) => {
      const impDate = new Date(imp.timestamp);
      impDate.setHours(0, 0, 0, 0);
      return impDate.getTime() === today.getTime();
    });

    return todayImpressions.length < maxImpressions;
  } catch (error) {
    console.error('[AdService] Failed to check frequency cap:', error);
    return true; // Allow ad if check fails
  }
}

/**
 * Get ad analytics for date range
 */
export async function getAdAnalytics(
  configId: number,
  startDate: Date,
  endDate: Date
): Promise<{
  impressions: number;
  clicks: number;
  ctr: number; // Click-through rate
  uniqueSessions: number;
}> {
  const db = await getDb();
  if (!db) {
    return { impressions: 0, clicks: 0, ctr: 0, uniqueSessions: 0 };
  }

  try {
    const impressions = await db
      .select()
      .from(adImpressions)
      .where(
        and(
          eq(adImpressions.configId, configId)
        )
      );

    const clicks = await db
      .select()
      .from(adClicks)
      .where(eq(adClicks.configId, configId));

    // Filter by date range
    const filteredImpressions = impressions.filter(
      (imp) => imp.timestamp >= startDate && imp.timestamp <= endDate
    );

    const filteredClicks = clicks.filter(
      (click) => click.timestamp >= startDate && click.timestamp <= endDate
    );

    // Get unique sessions
    const uniqueSessions = new Set(filteredImpressions.map((imp) => imp.sessionId)).size;

    const impressionCount = filteredImpressions.length;
    const clickCount = filteredClicks.length;
    const ctr = impressionCount > 0 ? (clickCount / impressionCount) * 100 : 0;

    return {
      impressions: impressionCount,
      clicks: clickCount,
      ctr: parseFloat(ctr.toFixed(2)),
      uniqueSessions,
    };
  } catch (error) {
    console.error('[AdService] Failed to get ad analytics:', error);
    return { impressions: 0, clicks: 0, ctr: 0, uniqueSessions: 0 };
  }
}

/**
 * Update ad config
 */
export async function updateAdConfig(
  id: number,
  updates: Partial<AdConfig>
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    const updateData: any = { updatedAt: new Date() };

    Object.entries(updates).forEach(([key, value]) => {
      if (key === 'targetPages' || key === 'excludePages') {
        updateData[key] = Array.isArray(value) ? JSON.stringify(value) : value;
      } else if (key !== 'id' && key !== 'createdAt') {
        updateData[key] = value;
      }
    });

    await db
      .update(adConfigs)
      .set(updateData)
      .where(eq(adConfigs.id, id));

    return true;
  } catch (error) {
    console.error('[AdService] Failed to update ad config:', error);
    return false;
  }
}

/**
 * Create new ad config
 */
export async function createAdConfig(config: Omit<AdConfig, 'id' | 'createdAt' | 'updatedAt'>): Promise<AdConfig | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const configData = {
      type: config.type,
      placement: config.placement,
      enabled: config.enabled,
      adSenseSlotId: config.adSenseSlotId,
      frequency: config.frequency,
      delay: config.delay,
      cooldown: config.cooldown,
      targetPages: config.targetPages ? JSON.stringify(config.targetPages) : null,
      excludePages: config.excludePages ? JSON.stringify(config.excludePages) : null,
    };

    await db.insert(adConfigs).values(configData);

    return {
      id: 0,
      ...config,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    console.error('[AdService] Failed to create ad config:', error);
    return null;
  }
}

/**
 * Delete ad config
 */
export async function deleteAdConfig(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(adConfigs).where(eq(adConfigs.id, id));
    return true;
  } catch (error) {
    console.error('[AdService] Failed to delete ad config:', error);
    return false;
  }
}

/**
 * Get revenue estimate based on analytics
 * Typical CPM (cost per thousand impressions) ranges from $0.25 to $5+
 */
export async function estimateRevenue(
  configId: number,
  cpmRate: number = 2.5 // Default $2.50 CPM
): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  try {
    const impressions = await db
      .select()
      .from(adImpressions)
      .where(eq(adImpressions.configId, configId));

    const revenue = (impressions.length / 1000) * cpmRate;
    return parseFloat(revenue.toFixed(2));
  } catch (error) {
    console.error('[AdService] Failed to estimate revenue:', error);
    return 0;
  }
}
