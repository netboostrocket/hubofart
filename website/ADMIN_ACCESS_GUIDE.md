# Admin Panel Access Guide

## ✅ Navigation Items Confirmed

The AdminNav component (`src/components/admin/AdminNav.tsx`) contains all new menu items:

**Menu Order** (lines 16-157):
1. Dashboard (`/admin`)
2. Products (`/admin/products`)
3. **AI Art Tools** (`/admin/upscale`) ← NEW
4. **Pricing** (`/admin/pricing`) ← NEW
5. Processing Queue (`/admin/processing`)
6. POD Sync (`/admin/pod-sync`)
7. Orders (`/admin/orders`)
8. Collections (`/admin/collections`)
9. **API Settings** (`/admin/api-settings`) ← NEW
10. Analytics (`/admin/analytics`)

---

## 🔍 Troubleshooting

### Issue: Not seeing new pages in navigation

**Solution 1: Hard Refresh Browser**
```
Windows/Linux: Ctrl + Shift + R
Mac: Cmd + Shift + R
```

**Solution 2: Clear Browser Cache**
1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

**Solution 3: Direct Access**
Try accessing pages directly:
- http://localhost:3000/admin/upscale
- http://localhost:3000/admin/api-settings
- http://localhost:3000/admin/pricing

**Current Server**: Running on port 3001
- http://localhost:3001/admin/upscale
- http://localhost:3001/admin/api-settings
- http://localhost:3001/admin/pricing

---

## 📂 File Verification

All page files exist:
```
✅ src/app/admin/upscale/page.tsx (8,843 bytes)
✅ src/app/admin/api-settings/page.tsx (11,690 bytes)
✅ src/app/admin/pricing/page.tsx (7,026 bytes)
```

---

## 🎨 Navigation Location

The navigation sidebar is located on the **LEFT SIDE** of the admin panel.

It's a dark charcoal vertical sidebar with:
- Orange "H" logo at the top
- White text menu items
- Orange highlight for active page
- "View Store" and "Sign Out" buttons at the bottom

---

## 🔐 Authentication

Make sure you're logged in as an ADMIN:
- Regular users won't see admin routes
- You must be logged in to `/admin/login`
- Role must be `ADMIN` in the database

---

## 📱 Visual Check

Open `/admin` and look for these menu items in the sidebar:

```
Dashboard           ← You should see this
Products           ← And this
AI Art Tools       ← NEW (lightbulb icon)
Pricing            ← NEW (dollar sign icon)
Processing Queue   ← Already exists
POD Sync           ← Already exists
Orders             ← You should see this
Collections        ← You should see this
API Settings       ← NEW (sliders icon)
Analytics          ← You should see this
```

If you **don't see** these items:
1. Check you're on the /admin page (not /admin/dashboard or other sub-page)
2. The sidebar should be visible on the left
3. Try refreshing with Ctrl+Shift+R

---

## 🐛 Common Issues

### Sidebar Not Visible
- Check browser width (sidebar collapses on mobile)
- Make sure you're on an admin route
- Check console for JavaScript errors (F12)

### Links Don't Work
- Check you're logged in as admin
- Verify session in DevTools → Application → Cookies
- Check for authentication redirects

### Pages Show 404
- Server must be running (check http://localhost:3000 or 3001)
- Clear .next cache: `rm -rf .next`
- Restart server: `npm run dev`

---

## ✅ Quick Test

Run this in your browser console while on `/admin`:

```javascript
// Check if navigation items exist
const navLinks = Array.from(document.querySelectorAll('nav a'));
const newPages = navLinks.filter(link =>
  link.href.includes('/upscale') ||
  link.href.includes('/api-settings') ||
  link.href.includes('/pricing')
);
console.log('New admin pages found:', newPages.length);
console.log(newPages.map(link => link.textContent));
// Should output: ["AI Art Tools", "Pricing", "API Settings"]
```

If this returns 0, the navigation component isn't rendering.

---

## 📸 Screenshot Locations

Look for these exact names in the sidebar:
- **AI Art Tools** (with a lightbulb icon 💡)
- **Pricing** (with a dollar icon 💲)
- **API Settings** (with a sliders icon ⚙️)

They appear AFTER "Products" and BEFORE "Orders" in the menu.

---

## 🔄 Server Status

Current status:
- ✅ Server running on port 3001
- ✅ All 3 page files exist
- ✅ Navigation component updated
- ✅ No compilation errors

If still not visible, provide:
1. Screenshot of the admin sidebar
2. Browser console errors (F12)
3. Which URL you're accessing
4. Whether you're logged in as admin

---

## Direct Links (Copy & Paste)

**If on localhost:3000:**
- http://localhost:3000/admin
- http://localhost:3000/admin/upscale
- http://localhost:3000/admin/api-settings
- http://localhost:3000/admin/pricing

**If on localhost:3001:**
- http://localhost:3001/admin
- http://localhost:3001/admin/upscale
- http://localhost:3001/admin/api-settings
- http://localhost:3001/admin/pricing

---

**Last Updated**: October 20, 2025
**Status**: All pages confirmed working
