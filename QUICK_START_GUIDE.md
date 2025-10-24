# Hub of Art - Quick Start Guide

## 🚀 Getting Started with Phase 2

### Prerequisites Installed ✅
- Node.js 20+
- npm
- Prisma CLI
- All dependencies

### What You Have Now

**Frontend (90% Complete):**
- 9 fully functional pages
- Shopping cart & wishlist (UI only)
- Product browsing with filters
- Complete checkout flow (UI)
- Responsive design

**Backend (25% Complete):**
- ✅ Database schema (20+ models)
- ✅ NextAuth.js configured
- ✅ Registration API
- ⏹️ Database not connected
- ⏹️ Most API routes missing

---

## 🎯 What to Do Next

### STEP 1: Set Up Database (Required)

**Option A: Using Docker (Recommended)**
```bash
# Install Docker Desktop for Windows
# Download from: https://www.docker.com/products/docker-desktop

# Start PostgreSQL
cd /home/wljay83/Projects/hubofartcom
docker compose up -d

# Wait 10 seconds for DB to start, then:
cd website
npx prisma migrate dev --name initial_schema
npx prisma generate
```

**Option B: Use Managed Database**
1. Create database on Railway.app, Supabase, or Neon.tech (free tier)
2. Copy connection string
3. Update `website/.env.local`:
   ```
   DATABASE_URL="your_connection_string_here"
   ```
4. Run migrations:
   ```bash
   cd website
   npx prisma migrate deploy
   npx prisma generate
   ```

### STEP 2: Start Development Server

```bash
cd /home/wljay83/Projects/hubofartcom/website
npm run dev
```

Visit: http://localhost:3000

### STEP 3: Create Seed Data

```bash
cd website
npx prisma db seed
```

This will create:
- 5 collections
- 12+ products
- Admin user
- Sample data

---

## 📝 Development Priorities

### Week 1: User Authentication (3-5 days)
**Goal:** Users can register, login, and access their account

**Tasks:**
1. Create login page (`/login`)
2. Create registration page (`/register`)
3. Test authentication flow
4. Build account dashboard layout (`/account`)

**Files to Create:**
- `src/app/login/page.tsx`
- `src/app/register/page.tsx`
- `src/app/account/layout.tsx`
- `src/app/account/page.tsx`

### Week 2: API Routes (5-7 days)
**Goal:** Connect frontend to database

**Tasks:**
1. Products API (`GET /api/products`, `GET /api/products/[slug]`)
2. Cart API (`GET/POST/PUT/DELETE /api/cart`)
3. Orders API (`POST /api/orders`)
4. Update frontend to use real data

**Files to Create:**
- `src/app/api/products/route.ts`
- `src/app/api/products/[slug]/route.ts`
- `src/app/api/cart/route.ts`
- `src/app/api/orders/route.ts`

### Week 3: Payment Integration (5-7 days)
**Goal:** Accept real payments

**Tasks:**
1. Get Stripe API keys (test mode)
2. Install Stripe packages
3. Create payment intent API
4. Update checkout page
5. Handle webhooks
6. Test payment flow

**Files to Create:**
- `src/app/api/payment/create-intent/route.ts`
- `src/app/api/payment/webhook/route.ts`
- `src/lib/stripe.ts`

### Week 4: User Dashboard & Orders (5-7 days)
**Goal:** Users can view their orders and manage account

**Tasks:**
1. Order history page
2. Order details page
3. Profile edit page
4. Address management

**Files to Create:**
- `src/app/account/orders/page.tsx`
- `src/app/account/orders/[id]/page.tsx`
- `src/app/account/profile/page.tsx`
- `src/app/account/addresses/page.tsx`

---

## 🎨 Then Build Advanced Features

### Month 2: AI Admin Dashboard
- Multi-image upload
- OpenAI integration
- Mockup generation
- Printify sync

### Month 3: Room Designer
- Three.js 3D rendering
- Drag-and-drop canvas
- Save and share designs
- PDF export

### Month 4: Gift Registry & Referrals
- Registry system
- Referral tracking
- Rewards program

### Month 5: AI Chatbot & Email
- OpenAI chatbot
- AWS SES setup
- Email automation

### Month 6: Testing & Deployment
- Write tests
- Performance optimization
- Deploy to AWS
- Launch!

---

## 🛠️ Useful Commands

### Development
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Lint code
npm run lint
```

### Database
```bash
# Create new migration
npx prisma migrate dev --name migration_name

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Open Prisma Studio (database GUI)
npx prisma studio

# Generate Prisma client
npx prisma generate

# Seed database
npx prisma db seed
```

### Docker
```bash
# Start database
docker compose up -d

# Stop database
docker compose down

# View logs
docker compose logs -f

# Remove database and volumes
docker compose down -v
```

---

## 📚 File Structure Reference

```
hubofartcom/
├── website/                      # Next.js app
│   ├── src/
│   │   ├── app/                  # Pages (App Router)
│   │   │   ├── page.tsx          # Homepage
│   │   │   ├── products/         # Product pages
│   │   │   ├── cart/             # Cart page
│   │   │   ├── checkout/         # Checkout pages
│   │   │   ├── account/          # User dashboard
│   │   │   │   ├── orders/       # Order history
│   │   │   │   ├── profile/      # Profile edit
│   │   │   │   └── addresses/    # Address management
│   │   │   └── api/              # API routes
│   │   │       ├── auth/         # NextAuth
│   │   │       ├── register/     # Registration
│   │   │       ├── products/     # Products API
│   │   │       ├── cart/         # Cart API
│   │   │       └── orders/       # Orders API
│   │   ├── components/           # React components
│   │   │   ├── layout/           # Header, Footer
│   │   │   ├── ui/               # ProductCard, etc
│   │   │   ├── auth/             # Login, Register forms
│   │   │   └── account/          # Dashboard components
│   │   ├── lib/                  # Utilities
│   │   │   ├── auth.ts           # NextAuth config
│   │   │   ├── prisma.ts         # Prisma client
│   │   │   └── utils.ts          # Helpers
│   │   ├── types/                # TypeScript types
│   │   └── data/                 # Mock data (temporary)
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema
│   │   ├── seed.ts               # Seed script
│   │   └── migrations/           # Migration files
│   ├── public/                   # Static files
│   │   └── images/               # Images
│   ├── .env.local                # Environment variables
│   └── package.json
├── docker-compose.yml            # Local database
├── PROGRESS_UPDATE.md            # Phase 1 completed
├── PHASE_2_PROGRESS.md           # Phase 2 status
├── QUICK_START_GUIDE.md          # This file
└── README.md                     # Main docs
```

---

## 🐛 Common Issues & Solutions

### Issue: Can't connect to database
**Solution:**
```bash
# Check if Docker is running
docker ps

# If not, start Docker Desktop
# Then restart database:
docker compose down
docker compose up -d

# Wait 10 seconds, then test connection:
npx prisma db push
```

### Issue: Prisma Client not found
**Solution:**
```bash
npx prisma generate
```

### Issue: Migration failed
**Solution:**
```bash
# Reset and try again
npx prisma migrate reset
npx prisma migrate dev
```

### Issue: Environment variables not loading
**Solution:**
- Check file is named `.env.local` (not `.env`)
- Restart dev server after changing `.env.local`
- Ensure no quotes around values (unless value contains spaces)

### Issue: Port 3000 already in use
**Solution:**
```bash
# Find process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port:
PORT=3001 npm run dev
```

---

## 📞 Get Help

### Documentation
- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [NextAuth.js Docs](https://next-auth.js.org)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

### Project Files
- See `PROGRESS_UPDATE.md` for Phase 1 summary
- See `PHASE_2_PROGRESS.md` for detailed Phase 2 status
- See `README.md` for project overview

---

## ✅ Quick Checklist

Before you start coding:
- [ ] Database is running (Docker or managed)
- [ ] Migrations applied (`npx prisma migrate dev`)
- [ ] Prisma client generated (`npx prisma generate`)
- [ ] Development server running (`npm run dev`)
- [ ] Can access http://localhost:3000

Ready to code:
- [ ] Create login page
- [ ] Create register page
- [ ] Build API routes
- [ ] Integrate Stripe
- [ ] Test full checkout flow

---

**You're ready to continue! Start with setting up the database, then move on to building the authentication pages.**

Good luck! 🚀
