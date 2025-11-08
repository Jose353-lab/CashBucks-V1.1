/**
 * Full-screen Interstitial Ad Component
 * Displays full-screen ads that appear between page transitions
 */

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface FullscreenAdProps {
  adId: string;
  imageUrl?: string;
  title?: string;
  description?: string;
  ctaText?: string;
  ctaUrl?: string;
  showAfterSeconds?: number;
  maxShowsPerDay?: number;
  onClose?: () => void;
  onCTA?: () => void;
}

export default function FullscreenAd({
  adId,
  imageUrl,
  title = 'Special Offer',
  description = 'Don\'t miss out on this amazing opportunity!',
  ctaText = 'Claim Now',
  ctaUrl,
  showAfterSeconds = 5,
  maxShowsPerDay = 2,
  onClose,
  onCTA,
}: FullscreenAdProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [showCount, setShowCount] = useState(0);

  useEffect(() => {
    // Check if ad should be shown
    const storageKey = `fullscreen_ad_${adId}_shows`;
    const lastShowKey = `fullscreen_ad_${adId}_lastShow`;
    const today = new Date().toDateString();

    const storedData = localStorage.getItem(storageKey);
    const lastShow = localStorage.getItem(lastShowKey);
    const lastShowTime = lastShow ? parseInt(lastShow) : 0;
    const now = Date.now();

    // Reset count if it's a new day
    let currentCount = 0;
    if (storedData) {
      const { date, count } = JSON.parse(storedData);
      if (date === today) {
        currentCount = count;
      }
    }

    // Check if we can show the ad
    const canShow = currentCount < maxShowsPerDay && now - lastShowTime > 86400000; // 24 hours

    if (canShow) {
      const timer = setTimeout(() => {
        setIsVisible(true);
        setShowCount(currentCount + 1);

        // Update localStorage
        localStorage.setItem(storageKey, JSON.stringify({
          date: today,
          count: currentCount + 1,
        }));
        localStorage.setItem(lastShowKey, now.toString());
      }, showAfterSeconds * 1000);

      return () => clearTimeout(timer);
    }
  }, [adId, showAfterSeconds, maxShowsPerDay]);

  const handleClose = () => {
    setIsVisible(false);
    onClose?.();
  };

  const handleCTA = () => {
    if (ctaUrl) {
      window.open(ctaUrl, '_blank');
    }
    onCTA?.();
    handleClose();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full mx-4 overflow-hidden">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="h-6 w-6 text-gray-600" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Image Section */}
          {imageUrl && (
            <div className="h-64 md:h-auto">
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Content Section */}
          <div className="p-8 flex flex-col justify-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {title}
            </h2>

            <p className="text-gray-600 text-lg mb-6">
              {description}
            </p>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleClose}
                className="flex-1"
              >
                Skip
              </Button>
              <Button
                onClick={handleCTA}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              >
                {ctaText}
              </Button>
            </div>

            <p className="text-xs text-gray-400 mt-4 text-center">
              Ad • {showCount}/{maxShowsPerDay} today
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
