# CashBucks Ad Monetization Guide

## Overview

CashBucks now includes comprehensive ad monetization features to boost platform revenue. The system supports:

- **Inline Ads**: Display ads within page content (responsive)
- **Pop-up Ads**: Modal pop-ups with frequency capping
- **Full-screen Ads**: Interstitial ads between page transitions
- **Google AdSense Integration**: Direct integration with Google's ad network
- **Ad Analytics**: Track impressions, clicks, and revenue

## Setup Instructions

### 1. Google AdSense Setup

#### Get Your AdSense Account

1. Go to [Google AdSense](https://www.google.com/adsense/)
2. Sign in with your Google account
3. Complete the application process
4. Once approved, get your **Publisher ID** (ca-pub-xxxxxxxxxxxxxxxx)

#### Configure Environment Variables

Add these to your `.env` file or Management UI Settings → Secrets:

```
VITE_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx
ADSENSE_PUBLISHER_ID=ca-pub-xxxxxxxxxxxxxxxx
```

### 2. Create Ad Configurations

Use the admin panel to create ad configurations:

#### Example: Inline Ad on Dashboard

```
Type: inline
Placement: dashboard-top
Enabled: true
AdSense Slot ID: 1234567890
Frequency: 5 (max impressions per user per day)
Target Pages: ["/dashboard", "/tasks"]
```

#### Example: Pop-up Ad

```
Type: popup
Placement: homepage-popup
Enabled: true
AdSense Slot ID: 0987654321
Frequency: 3
Delay: 5000 (5 seconds)
Cooldown: 3600000 (1 hour)
```

#### Example: Full-screen Ad

```
Type: fullscreen
Placement: task-completion
Enabled: true
AdSense Slot ID: 5555555555
Frequency: 2
Delay: 2000 (2 seconds)
```

### 3. Integrate Ads into Pages

#### Using Inline Ads

```tsx
import InlineAd from '@/components/ads/InlineAd';

export default function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      
      {/* Ad placement */}
      <InlineAd 
        slotId="1234567890" 
        placement="dashboard-top"
        className="my-4"
      />
      
      {/* Your content */}
      <div>Dashboard content...</div>
    </div>
  );
}
```

#### Using Pop-up Ads

```tsx
import PopupAd from '@/components/ads/PopupAd';

export default function Home() {
  return (
    <div>
      <PopupAd
        adId="popup-1"
        title="Earn Extra Points!"
        content="Refer a friend and get 50 bonus CB Points"
        imageUrl="/ads/referral-banner.jpg"
        ctaText="Refer Now"
        ctaUrl="/referrals"
        delay={3000}
        maxShowsPerDay={3}
      />
      
      {/* Your content */}
    </div>
  );
}
```

#### Using Full-screen Ads

```tsx
import FullscreenAd from '@/components/ads/FullscreenAd';

export default function Tasks() {
  return (
    <div>
      <FullscreenAd
        adId="fullscreen-1"
        title="Complete More Tasks!"
        description="Unlock premium tasks and earn 2x rewards"
        imageUrl="/ads/premium-banner.jpg"
        ctaText="Upgrade Now"
        ctaUrl="/vip"
        showAfterSeconds={5}
        maxShowsPerDay={2}
      />
      
      {/* Your content */}
    </div>
  );
}
```

### 4. Ad Analytics

#### View Ad Performance

Access the admin panel to view:

- **Impressions**: Number of times ad was displayed
- **Clicks**: Number of clicks on the ad
- **CTR (Click-Through Rate)**: Percentage of clicks vs impressions
- **Unique Sessions**: Number of unique users who saw the ad
- **Estimated Revenue**: Revenue based on CPM rate

#### API Endpoints

```typescript
// Get ad analytics
const analytics = await trpc.ads.getAdAnalytics.query({
  adId: 1,
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-01-31'),
});

// Estimate revenue
const revenue = await trpc.ads.estimateRevenue.query({
  adId: 1,
  cpmRate: 2.5, // $2.50 per 1000 impressions
});

// Get total platform revenue
const totalRevenue = await trpc.ads.getTotalRevenue.query({
  cpmRate: 2.5,
});
```

## Ad Placement Strategy

### Recommended Placements

| Page | Type | Placement | Frequency |
|------|------|-----------|-----------|
| Home | Inline | hero-bottom | 2 |
| Home | Popup | homepage-popup | 1 |
| Dashboard | Inline | dashboard-top | 3 |
| Dashboard | Inline | dashboard-sidebar | 2 |
| Tasks | Inline | tasks-list | 3 |
| Tasks | Fullscreen | task-completion | 1 |
| Wallet | Inline | wallet-top | 2 |
| VIP | Inline | vip-upgrade | 2 |

### Best Practices

1. **Frequency Capping**: Limit ads to 2-5 per user per day to avoid ad fatigue
2. **Placement**: Place ads where they're visible but don't obstruct content
3. **Timing**: Use delays for pop-ups to let users engage with content first
4. **Cooldown**: Set 1-4 hour cooldowns between pop-ups
5. **Relevance**: Show ads relevant to the page content
6. **Mobile**: Ensure ads are responsive on mobile devices

## Revenue Optimization

### CPM Rates

Typical CPM (Cost Per Mille) rates:

- **Low**: $0.25 - $1.00 (general content)
- **Medium**: $1.00 - $2.50 (finance/business)
- **High**: $2.50 - $5.00+ (premium/targeted)

### Revenue Calculation

```
Revenue = (Impressions / 1000) × CPM Rate

Example:
10,000 impressions × $2.50 CPM = $25.00
```

### Optimization Tips

1. **Increase Quality Traffic**: More engaged users = higher CTR = better revenue
2. **Optimize Ad Placement**: Test different placements to find highest CTR
3. **Target High-Value Niches**: Finance, business, tech content typically pays more
4. **A/B Testing**: Test different ad types and placements
5. **Monitor Performance**: Track analytics and adjust strategy

## Compliance & Best Practices

### Google AdSense Policies

Ensure compliance with Google AdSense policies:

- ✅ Disclose ads clearly
- ✅ Don't click your own ads
- ✅ Don't encourage users to click ads
- ✅ Maintain quality content
- ✅ Don't place ads on prohibited content
- ❌ No adult content
- ❌ No violence or hate speech
- ❌ No misleading claims

### User Experience

1. **Transparency**: Clearly label ads
2. **Non-intrusive**: Don't block content with ads
3. **Frequency**: Don't overwhelm users with too many ads
4. **Relevance**: Show relevant ads to users
5. **Performance**: Ensure ads don't slow down the site

## Troubleshooting

### Ads Not Showing

1. Check if ads are enabled in admin panel
2. Verify AdSense account is approved
3. Check browser console for errors
4. Verify slot IDs are correct
5. Check frequency cap hasn't been reached

### Low CTR

1. Test different placements
2. Improve ad relevance
3. Optimize ad timing
4. Check ad quality
5. Analyze user behavior

### Revenue Not Matching Impressions

1. Verify impression tracking is working
2. Check for ad blockers
3. Confirm CPM rate is correct
4. Check for invalid traffic filters
5. Review AdSense reports

## Advanced Configuration

### Custom Ad Manager

Create custom ad configurations for specific user segments:

```typescript
import * as adService from '@/server/services/adService';

// Create ad for premium users only
await adService.createAdConfig({
  type: 'inline',
  placement: 'premium-dashboard',
  enabled: true,
  adSenseSlotId: '1234567890',
  frequency: 10, // More ads for premium users
  targetPages: ['/dashboard'],
});
```

### Ad Performance Tracking

Track ad performance over time:

```typescript
// Get daily revenue
const startDate = new Date('2024-01-01');
const endDate = new Date('2024-01-31');

const analytics = await trpc.ads.getAdAnalytics.query({
  adId: 1,
  startDate,
  endDate,
});

console.log(`
  Impressions: ${analytics.impressions}
  Clicks: ${analytics.clicks}
  CTR: ${analytics.ctr}%
  Revenue: $${(analytics.impressions / 1000) * 2.5}
`);
```

## Support & Resources

- [Google AdSense Help](https://support.google.com/adsense/)
- [AdSense Policies](https://support.google.com/adsense/answer/48182)
- [AdSense Best Practices](https://support.google.com/adsense/answer/10173)
- [AdSense Revenue Calculator](https://www.google.com/adsense/new/home)

## Next Steps

1. ✅ Set up Google AdSense account
2. ✅ Configure environment variables
3. ✅ Create ad configurations in admin panel
4. ✅ Integrate ad components into pages
5. ✅ Monitor analytics and optimize
6. ✅ Scale successful placements

---

**Version**: 1.0.0  
**Last Updated**: 2024  
**Status**: Production Ready
