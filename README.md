# Hub of Art E-commerce Platform

## Project Overview

Hub of Art is a sophisticated e-commerce platform for curated art prints from a talented collective of artists. The platform features modern UX/UI design with a black, white, and vibrant orange color scheme.

### Brand Identity
- **Name**: Hub of Art
- **Tagline**: "Discover, Download, and Decorate"
- **Domain**: hubofart.com
- **Colors**:
  - Primary Black (#000000)
  - Vibrant Orange (#FF5722)
  - Pure White (#FFFFFF)
  - Warm Gray (#F5F5F5)
  - Additional accent colors defined in design system

### Current Project Status

✅ **Completed Features:**
1. Next.js 15.5 project initialized with TypeScript and Tailwind CSS v4
2. Folder structure organized (website, backend, admin, assets, config)
3. Brand colors and typography configured in Tailwind
4. Responsive Header with navigation and mobile menu
5. Professional Footer with newsletter signup
6. Stunning Homepage with:
   - Automated banner carousel using your provided images
   - Featured collections section
   - About the collective section
   - Room Designer CTA
   - Customer testimonials
   - Email signup section
7. Modern layout with proper SEO metadata

🚧 **In Progress:**
- Production build configuration
- Additional pages (products, collections, etc.)

📋 **Planned Features** (as per specification):
- AI-powered admin dashboard for multi-image upload
- Collection Creator / Room Designer tool
- Gift Registry system
- Affiliate / Referral program
- AI chatbot
- Email automation via AWS SES
- Payment integration (Stripe, PayPal)
- Product listing and detail pages
- Shopping cart
- User authentication
- And many more...

## Folder Structure

```
hubofartcom/
├── website/          # Next.js frontend application
│   ├── src/
│   │   ├── app/           # Next.js App Router pages
│   │   └── components/     # React components
│   │       ├── layout/     # Header, Footer
│   │       ├── ui/         # Reusable UI components
│   │       └── features/   # Feature-specific components
│   ├── public/
│   │   └── images/         # Logo and banner images
│   └── package.json
├── backend/          # API and server code (planned)
├── admin/            # Admin dashboard (planned)
├── assets/           # Original design files
└── config/           # Configuration files

```

## Technology Stack

### Frontend
- **Framework**: Next.js 15.5+ with React 19
- **Styling**: Tailwind CSS v4 (CSS-based configuration)
- **TypeScript**: Full TypeScript support
- **Fonts**: Inter (primary), Playfair Display (secondary)
- **Build Tool**: Turbopack (Next.js native)

### Planned Integrations
- PostgreSQL database
- Prisma ORM
- Stripe & PayPal payments
- AWS S3 for file storage
- AWS SES for emails
- OpenAI API for AI features
- Printify API for print-on-demand

## Getting Started

### Prerequisites
- Node.js 20+ installed
- npm or yarn package manager

### Installation

1. Navigate to the website directory:
```bash
cd /home/wljay83/Projects/hubofartcom/website
```

2. Install dependencies (already done):
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The site will be available at **http://localhost:3000**

### Development Commands

```bash
# Start development server with Turbopack
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Design System

### Colors
All brand colors are configured in `src/app/globals.css`:

- `vibrant-orange`: #FF5722 (Primary CTA buttons, accents)
- `primary-black`: #000000 (Text, header/footer backgrounds)
- `pure-white`: #FFFFFF (Backgrounds)
- `charcoal`: #2C2C2C (Secondary text)
- `warm-gray`: #F5F5F5 (Light backgrounds)
- `soft-orange`: #FF8A65 (Hover states)
- `deep-orange`: #E64A19 (Button hover states)
- `gold-accent`: #C9A961 (Rating stars, accents)
- `muted-teal`: #4A9B9B (Optional accents)
- `soft-beige`: #F8F6F3 (Section backgrounds)

### Typography
- **Primary Font**: Inter (400, 500, 600, 700)
- **Secondary Font**: Playfair Display (400, 600, 700) - used for headings
- Use `font-primary` and `font-secondary` utility classes

### Using Colors in Components
```tsx
// Example usage in Tailwind classes
className="bg-vibrant-orange text-white hover:bg-deep-orange"
className="text-charcoal"
className="bg-warm-gray"
```

## Components

### Layout Components

**Header** (`src/components/layout/Header.tsx`)
- Sticky navigation with logo
- Desktop and mobile navigation
- Shopping cart, wishlist, search, account icons
- Mobile hamburger menu

**Footer** (`src/components/layout/Footer.tsx`)
- Four-column layout with links
- Social media icons
- Newsletter signup form
- Copyright and legal links

### Homepage Sections

1. **Hero Banner** - Automated carousel with your banner images
2. **Featured Collections** - Grid of collection cards
3. **About Section** - Information about the collective
4. **Room Designer CTA** - Call-to-action for the designer tool
5. **Testimonials** - Customer reviews with star ratings
6. **Email Signup** - Newsletter subscription form

## Assets

### Images
Located in `website/public/images/`:
- `logo.jpg` - Hub of Art logo
- `banner-1.jpg` - Main hero banner
- `banner-2.jpg` - Secondary hero banner

### Original Design Files
Located in `/home/wljay83/Projects/hubofartcom/assets/`:
- Various logo variations
- Banner designs
- Additional design elements

## Next Steps

### Immediate Priorities (In Order):
1. ✅ Complete basic homepage
2. Create product listing page
3. Create product detail page with customization
4. Build shopping cart functionality
5. Implement user authentication
6. Set up database schema
7. Build AI admin dashboard
8. Create Room Designer tool
9. Implement gift registry
10. Add referral program

### Database Setup (Planned)
- PostgreSQL database
- Prisma ORM
- Full schema defined in project specification
- Tables for: users, products, orders, reviews, wishlists, registries, etc.

### API Endpoints (Planned)
- Public endpoints for products, collections, cart
- Authenticated endpoints for user profile, orders
- Admin endpoints for product management
- AI endpoints for image generation and analysis

## Development Guidelines

### Code Style
- Use TypeScript for all new files
- Follow React best practices
- Use server components where possible
- Client components only when needed ('use client')
- Prefer Tailwind utility classes over custom CSS

### Component Structure
```tsx
// Example component structure
'use client'; // Only if needed

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function ComponentName() {
  // Component logic
  return (
    // JSX with Tailwind classes
  );
}
```

### Accessibility
- All images have alt text
- Proper semantic HTML
- ARIA labels for icon buttons
- Keyboard navigation support
- Focus indicators
- Screen reader friendly

### Performance
- Next.js Image component for all images
- Lazy loading below the fold
- Code splitting by route
- Optimized fonts with next/font
- Minimal client-side JavaScript

## Deployment

### Development Environment
- Currently running locally
- Access via http://localhost:3000
- Hot reload enabled with Turbopack

### Production Deployment (Planned)
- AWS EC2 hosting
- Cloudflare CDN
- AWS RDS for PostgreSQL
- AWS S3 for images
- SSL certificate via Let's Encrypt

## Support & Documentation

### Project Specification
Full detailed specification available in the project requirements JSON.

### Key Features Documentation
- Collection Creator: Interactive room designer
- Gift Registry: Event-based wishlist system
- AI Admin: Automated product creation from images
- Referral Program: Customer acquisition system

## License

Proprietary - Hub of Art Collective

## Contact

For questions or support regarding this project, contact the development team.

---

**Last Updated**: October 2025
**Version**: 0.1.0 (Initial Development)
**Next.js Version**: 15.5.5
**React Version**: 19.1.0
