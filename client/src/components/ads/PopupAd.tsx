/**
 * Pop-up Ad Component
 * Displays modal pop-up ads with frequency capping and user controls
 */

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface PopupAdProps {
  adId: string;
  title?: string;
  content?: React.ReactNode;
  imageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  delay?: number; // Delay before showing (ms)
  cooldown?: number; // Cooldown between shows (ms)
  maxShowsPerDay?: number;
  onClose?: () => void;
  onCTA?: () => void;
}

export default function PopupAd({
  adId,
  title = 'Special Offer',
  content = 'Check out our latest deals!',
  imageUrl,
  ctaText = 'Learn More',
  ctaUrl,
  delay = 3000,
  cooldown = 3600000, // 1 hour default
  maxShowsPerDay = 3,
  onClose,
  onCTA,
}: PopupAdProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showCount, setShowCount] = useState(0);

  useEffect(() => {
    // Check if ad should be shown based on frequency cap
    const storageKey = `ad_${adId}_shows`;
    const lastShowKey = `ad_${adId}_lastShow`;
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

    // Check frequency cap and cooldown
    const canShow =
      currentCount < maxShowsPerDay &&
      now - lastShowTime > cooldown;

    if (canShow) {
      // Schedule the ad to show after delay
      const timer = setTimeout(() => {
        setIsOpen(true);
        setShowCount(currentCount + 1);

        // Update localStorage
        localStorage.setItem(storageKey, JSON.stringify({
          date: today,
          count: currentCount + 1,
        }));
        localStorage.setItem(lastShowKey, now.toString());
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [adId, delay, cooldown, maxShowsPerDay]);

  const handleClose = () => {
    setIsOpen(false);
    onClose?.();
  };

  const handleCTA = () => {
    if (ctaUrl) {
      window.open(ctaUrl, '_blank');
    }
    onCTA?.();
    handleClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-4"
              onClick={handleClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogClose>
        </DialogHeader>

        <div className="space-y-4">
          {imageUrl && (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-48 object-cover rounded-lg"
            />
          )}

          <div className="text-sm text-gray-600">
            {content}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleClose}
              className="flex-1"
            >
              Close
            </Button>
            <Button
              onClick={handleCTA}
              className="flex-1"
            >
              {ctaText}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
