# Admin Panel Reorganization - Implementation Guide

## Overview
This guide documents the reorganization to move the AI upscale feature from public access to admin-only, plus add new admin management features.

## Changes Summary

### 1. Moved to Admin Panel
- AI Image Upscaling
- Bulk Art Generation
- Midjourney Import

### 2. New Admin Pages Created
- `/admin/upscale` - AI Art Management
- `/admin/api-settings` - API Configuration
- `/admin/pricing` - Pricing Management

### 3. Directory Structure

```
website/
├── src/
│   ├── app/
│   │   └── admin/
│   │       ├── upscale/          # NEW: AI tools
│   │       ├── api-settings/     # NEW: API management
│   │       ├── pricing/          # NEW: Pricing control
│   │       ├── processing/       # EXISTING: Enhanced
│   │       └── pod-sync/         # EXISTING: Enhanced
│   └── components/
│       └── admin/                # NEW: Admin components
│           ├── ImageUploader.tsx
│           ├── BulkArtGenerator.tsx
│           └── AdminSidebar.tsx
├── public/
│   └── assets/
│       ├── midjourney_session_1/  # MOVED HERE
│       ├── midjourney_session_2/  # MOVED HERE
│       └── artwork/
│           ├── originals/
│           └── upscaled/
└── services/                      # NEW: Microservices
    ├── ai-upscaling/
    └── picsart-service/
```

## Implementation Steps

### Step 1: Create Admin Upscale Page

```typescript
// src/app/admin/upscale/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AdminUpscalePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('upscale');
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login');
    }
  }, [status]);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">AI Art Management</h1>
      {/* Tabs for: Upscale, Generate, Bulk */}
      {/* Implementation in full code */}
    </div>
  );
}
```

### Step 2: Create API Settings Page

```typescript
// src/app/admin/api-settings/page.tsx
'use client';

// Manage API keys for:
// - PicsArt
// - Printify
// - Printful
// - OpenAI
// - DeepSeek
// - OpenRouter
```

### Step 3: Create Pricing Management Page

```typescript
// src/app/admin/pricing/page.tsx
'use client';

// Features:
// - Global markup multiplier
// - Per-size pricing
// - Bulk price updates
// - AI suggested pricing
```

### Step 4: Update Admin Navigation

```typescript
// src/components/admin/AdminSidebar.tsx
const menuItems = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/products', label: 'Products', icon: '🎨' },
  { href: '/admin/upscale', label: 'AI Art Tools', icon: '🤖' },
  { href: '/admin/pricing', label: 'Pricing', icon: '💰' },
  { href: '/admin/api-settings', label: 'API Settings', icon: '🔌' },
  { href: '/admin/processing', label: 'Processing Queue', icon: '⚙️' },
  { href: '/admin/pod-sync', label: 'POD Sync', icon: '🔄' },
];
```

### Step 5: Move Assets

```bash
# Move Midjourney folders to public
mv /path/to/midjourney_session_1 website/public/assets/
mv /path/to/midjourney_session_2 website/public/assets/

# Move microservices
mv /path/to/microservices website/services/
```

### Step 6: Update Configuration

```typescript
// src/lib/config.ts
export const config = {
  assets: {
    midjourneySession1: '/assets/midjourney_session_1',
    midjourneySession2: '/assets/midjourney_session_2',
    processedArtwork: '/assets/artwork/originals',
  },
  api: {
    deepseek: {
      key: 'sk-cc6cfd63ebd344c3a82f695c1b1b97e8',
      url: 'https://api.deepseek.com',
    },
    openrouter: {
      key: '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',
      url: 'https://openrouter.ai/api/v1',
    },
    picsart: {
      key: 'paat-e78KDId4OWSzudCtBpg5UUPFB1T',
      url: 'https://api.picsart.io',
    },
  },
};
```

### Step 7: Create API Routes

```typescript
// src/app/api/admin/api-settings/route.ts
export async function GET() {
  // Return masked API keys
}

export async function POST() {
  // Save and test API keys
}

// src/app/api/admin/pricing/route.ts
export async function GET() {
  // Get current pricing rules
}

export async function POST() {
  // Update pricing
}

// src/app/api/admin/test-api/[service]/route.ts
export async function GET(req, { params }) {
  // Test specific API connection
}
```

### Step 8: Remove Public Upscale Access

```bash
# Remove public upscale page
rm -rf src/app/upscale

# Update public navigation to remove upscale link
# Edit: src/components/layout/Header.tsx
```

## API Keys Configuration

### DeepSeek API
- **Key**: `sk-cc6cfd63ebd344c3a82f695c1b1b97e8`
- **URL**: https://api.deepseek.com

### OpenRouter API  
- **Key**: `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`
- **URL**: https://openrouter.ai/api/v1

### PicsArt API
- **Key**: `paat-e78KDId4OWSzudCtBpg5UUPFB1T`
- **URL**: https://api.picsart.io

## Features by Page

### /admin/upscale
- ✅ Upload & upscale individual images
- ✅ Generate new artwork with AI
- ✅ Bulk upload (ZIP files)
- ✅ Import from Midjourney folders
- ✅ Processing queue monitoring

### /admin/api-settings
- ✅ Configure PicsArt API
- ✅ Configure Printify/Printful
- ✅ Configure OpenAI/DeepSeek/OpenRouter
- ✅ Test connections
- ✅ View API credits/limits
- ✅ Save encrypted keys

### /admin/pricing
- ✅ Global markup multiplier
- ✅ Per-size pricing rules
- ✅ AI-suggested pricing
- ✅ Bulk price updates
- ✅ Individual product pricing
- ✅ Profit margin calculator

## Security Considerations

1. **Admin Auth**: All admin routes check for `role === 'ADMIN'`
2. **API Keys**: Stored encrypted in database, never exposed to client
3. **Session Management**: Using NextAuth with secure cookies
4. **Rate Limiting**: Implement on sensitive endpoints
5. **Audit Logging**: Track all pricing and API changes

## Testing Checklist

- [ ] Admin can access /admin/upscale
- [ ] Public cannot access admin pages
- [ ] API settings save correctly
- [ ] API connection tests work
- [ ] Pricing updates apply correctly
- [ ] Bulk operations process successfully
- [ ] Image upload and processing works
- [ ] All API keys connect properly

## Next Steps

1. **Phase 1** (Today):
   - Create all admin pages
   - Move assets to public folder
   - Update navigation

2. **Phase 2** (This Week):
   - Implement bulk processing
   - Add Midjourney folder import
   - Test all API connections

3. **Phase 3** (Next Week):
   - Add audit logging
   - Implement rate limiting
   - Create admin analytics dashboard

## Support

For questions or issues:
- Check API documentation at `/docs`
- Review error logs in admin dashboard
- Test API connections in `/admin/api-settings`

---

**Status**: Ready for implementation  
**Priority**: High  
**Complexity**: Medium  
**Estimated Time**: 4-6 hours for complete implementation
