# Design Guidelines: Multi-Restaurant QR Menu & Ordering SaaS Platform

## Design Approach

**Hybrid Approach with Interface-Specific Strategies:**
- **Customer Menu Interface**: Reference-based design inspired by Instagram (visual content focus), Uber Eats, and DoorDash for food ordering patterns
- **Restaurant Dashboard**: Design system approach using Linear's productivity-focused aesthetics with Stripe's enterprise clarity
- **Super Admin Panel**: Material Design system for data-heavy, enterprise administration

**Key Design Principles:**
1. Visual hierarchy that prioritizes food imagery and order status
2. Mobile-first customer experience with seamless desktop scaling
3. Real-time feedback with minimal, purposeful animations
4. Clear role-based interface differentiation
5. Trust-building through professional, clean aesthetics

## Typography System

**Font Families:**
- Primary: Inter (interface text, body copy, data tables)
- Display: Poppins (headings, restaurant names, hero text)

**Type Scale:**
- Hero/Display: text-5xl to text-6xl (Poppins, font-semibold)
- Page Titles: text-3xl to text-4xl (Poppins, font-semibold)
- Section Headings: text-2xl (Poppins, font-medium)
- Card Titles/Menu Items: text-lg to text-xl (Poppins, font-medium)
- Body Text: text-base (Inter, font-normal)
- Captions/Labels: text-sm (Inter, font-medium)
- Metadata/Timestamps: text-xs (Inter, font-normal)

## Layout System

**Spacing Units (Tailwind):**
Primary spacing set: 2, 4, 6, 8, 12, 16, 20, 24
- Micro spacing (gaps, padding): 2, 4
- Component spacing: 6, 8
- Section spacing: 12, 16, 20
- Major sections: 24

**Container Strategy:**
- Customer menu: max-w-2xl (optimal mobile reading)
- Restaurant dashboard: max-w-7xl (data-rich views)
- Admin panel: max-w-screen-2xl (wide layouts for tables)

**Grid Patterns:**
- Menu items: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Order cards: grid-cols-1 lg:grid-cols-2 xl:grid-cols-3
- Dashboard stats: grid-cols-2 md:grid-cols-4
- Admin tables: Full-width responsive tables with horizontal scroll

## Component Library

### Customer Menu Interface (Mobile-First)

**Hero Section:**
- Restaurant cover image (16:9 ratio, full-width)
- Restaurant name and logo overlay with blur backdrop
- Essential info: cuisine type, rating, estimated prep time
- Scan confirmation badge: "Scanned from Table #[X]"

**Menu Categories:**
- Horizontal scrolling category pills (sticky on scroll)
- Active category indicator with bottom border
- Icon + label for each category

**Menu Item Cards:**
- Card layout: Image (4:3 ratio) + content below
- Item name (text-lg, font-medium)
- Description (text-sm, truncate to 2 lines)
- Price (text-xl, font-semibold, prominent)
- Add to cart button (absolute positioned bottom-right on image)
- Vegetarian/non-veg indicator badges

**Floating Cart Button:**
- Fixed bottom position with item count badge
- Shows total items and price
- Expands to mini cart preview on tap

**Cart & Checkout:**
- Full-screen overlay with smooth slide-up transition
- Itemized list with quantity adjusters (- / number / +)
- Subtotal, taxes, total breakdown
- Razorpay payment CTA (large, prominent)

### Restaurant Dashboard

**Navigation:**
- Left sidebar navigation (fixed, desktop)
- Collapsible hamburger menu (mobile)
- Sections: Orders, Menu, Tables, Analytics, Settings
- Active state with left border accent

**Order Management Dashboard:**
- Kanban-style columns: Pending | Preparing | Ready | Served
- Real-time badge pulses for new orders
- Order cards showing:
  - Table number (large, prominent)
  - Order ID and timestamp
  - Item list with quantities
  - Total amount
  - Status update buttons
- Drag-and-drop between status columns

**Menu Management:**
- Split view: Category tree (left 30%) + items grid (right 70%)
- Add category/item floating action buttons
- Item cards with image thumbnail, edit/delete actions
- Inline editing for quick price updates

**Table Management:**
- Grid of table cards showing:
  - Table number (large)
  - QR code preview
  - Status: Active/Inactive
  - Download QR button
  - Current order indicator

**Analytics Page:**
- Top metrics cards (4-column grid): Today's Sales, Total Orders, Avg Order Value, Popular Items
- Line chart for sales trends (7-day view)
- Top selling items list with mini bar charts
- Order status distribution pie chart

### Super Admin Panel

**Restaurant Listing:**
- Data table with sortable columns
- Columns: Restaurant Name, Owner, Plan, Status, Revenue, Actions
- Inline search and filters
- Pagination controls

**Dashboard Overview:**
- Platform-wide metrics: Total Restaurants, Active Subscriptions, Monthly Revenue, Total Orders
- Recent signups list
- Revenue chart by plan type
- Alert cards for pending approvals

## Real-Time Feedback

**Order Status Updates:**
- Subtle pulse animation on new order badge (single pulse, no repeat)
- Status change: Brief highlight fade on card
- Sound notification option toggle

**Payment Processing:**
- Loading spinner during Razorpay transaction
- Success: Green checkmark with brief scale animation
- Failure: Error message with retry option

## Responsive Behavior

**Breakpoints:**
- Mobile: < 768px (base)
- Tablet: 768px - 1024px (md)
- Desktop: > 1024px (lg)

**Customer Menu:**
- Mobile: Single column, full-width cards
- Tablet: 2-column grid
- Desktop: 3-column grid with sidebar categories

**Dashboards:**
- Mobile: Stacked cards, hamburger nav
- Desktop: Sidebar nav, multi-column layouts

## Images

**Customer Menu:**
- Hero: Restaurant interior/signature dish (high-quality, 1200x675px minimum)
- Menu items: Food photography (square format, 600x600px minimum)
- Fallback: Gradient placeholder with item name initial

**Restaurant Dashboard:**
- Empty states: Custom illustrations (orders inbox, menu setup, table config)
- No hero images needed

**Admin Panel:**
- Platform branding in header only
- Data visualization charts, no decorative imagery

## Accessibility & Forms

**Form Inputs (Consistent across all interfaces):**
- Height: h-12
- Padding: px-4
- Border: border with focus ring
- Labels: text-sm font-medium mb-2
- Error states: Red border + text-sm error message below

**Buttons:**
- Primary CTA: h-12, px-6, rounded-lg
- Secondary: h-10, px-4, rounded-md
- Icon buttons: w-10 h-10, rounded-full

**Interactive States:**
- Focus: Ring with offset
- Disabled: Reduced opacity (opacity-50), cursor-not-allowed
- Loading: Spinner + disabled state

This design creates a cohesive, professional SaaS platform with distinct experiences for customers (delightful food browsing), restaurant staff (efficient order management), and administrators (powerful oversight tools).