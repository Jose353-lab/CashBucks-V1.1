/**
 * Ad Manager Hook
 * Manages ad impressions, clicks, and analytics
 */

import { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';

interface AdEvent {
  adId: string;
  type: 'impression' | 'click';
  timestamp: number;
}

export function useAdManager() {
  const [sessionId] = useState(() => {
    // Generate or retrieve session ID
    let id = localStorage.getItem('session_id');
    if (!id) {
      id = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('session_id', id);
    }
    return id;
  });

  const [adEvents, setAdEvents] = useState<AdEvent[]>([]);
  // Note: These will be available once ads router is integrated
  // const recordImpressionMutation = trpc.ads.recordImpression.useMutation();
  // const recordClickMutation = trpc.ads.recordClick.useMutation();

  // Record ad impression
  const recordImpression = (adId: string, placement: string) => {
    const event: AdEvent = {
      adId,
      type: 'impression',
      timestamp: Date.now(),
    };

    setAdEvents((prev) => [...prev, event]);

    // Send to server (when ads router is available)
    // recordImpressionMutation.mutate({
    //   adId,
    //   placement,
    //   sessionId,
    //   pageUrl: window.location.href,
    //   userAgent: navigator.userAgent,
    // });
  };

  // Record ad click
  const recordClick = (adId: string) => {
    const event: AdEvent = {
      adId,
      type: 'click',
      timestamp: Date.now(),
    };

    setAdEvents((prev) => [...prev, event]);

    // Send to server (when ads router is available)
    // recordClickMutation.mutate({
    //   adId,
    //   sessionId,
    // });
  };

  // Get ad analytics
  const getAnalytics = () => {
    const impressions = adEvents.filter((e) => e.type === 'impression').length;
    const clicks = adEvents.filter((e) => e.type === 'click').length;
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;

    return {
      impressions,
      clicks,
      ctr: parseFloat(ctr.toFixed(2)),
    };
  };

  // Load Google AdSense script
  useEffect(() => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.VITE_ADSENSE_CLIENT_ID}`;
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  return {
    sessionId,
    recordImpression,
    recordClick,
    getAnalytics,
    adEvents,
  };
}
