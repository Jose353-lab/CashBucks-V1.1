/**
 * Inline Ad Component
 * Displays Google AdSense ads inline with page content
 */

import { useEffect, useRef } from 'react';

interface InlineAdProps {
  slotId: string;
  placement: string;
  className?: string;
  style?: React.CSSProperties;
}

export default function InlineAd({ slotId, placement, className = '', style }: InlineAdProps) {
  const adRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize Google AdSense
    if (window.adsbygoogle && adRef.current) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (error) {
        console.error('[InlineAd] Failed to load ad:', error);
      }
    }
  }, []);

  return (
    <div
      ref={adRef}
      className={`inline-ad ${className}`}
      data-ad-client={process.env.VITE_ADSENSE_CLIENT_ID}
      data-ad-slot={slotId}
      data-ad-format="auto"
      data-full-width-responsive="true"
      style={{
        minHeight: '250px',
        ...style,
      }}
    />
  );
}

// Declare global for AdSense
declare global {
  interface Window {
    adsbygoogle: any[];
  }
}
