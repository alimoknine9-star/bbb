# Restaurant Management System

## Overview

A full-stack restaurant management system with QR code-based customer ordering and real-time updates across multiple staff interfaces. The application supports distinct workflows for customers (mobile QR menu), waiters (table/order management), kitchen staff (order preparation tracking), cashiers (payment processing), and administrators (menu/table/user management).

Built with React + TypeScript frontend, Express backend, PostgreSQL database via Neon, and WebSocket for real-time synchronization across all interfaces.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- React 18 with TypeScript for type safety
- Vite as build tool and dev server
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management and caching
- Tailwind CSS + shadcn/ui component library (New York style variant)

**Design System Strategy**
- **Hybrid approach**: Utility-first for staff interfaces, experience-focused for customers
- **Staff interfaces** follow Material Design principles for data density and operational efficiency
- **Customer interface** inspired by food delivery apps (UberEats/DoorDash) with image-rich, appetite-driven design
- Typography: Inter font for staff, Poppins for customer menu
- Theme system with light/dark mode support via CSS variables

**State Management Pattern**
- Server state managed by TanStack Query with intelligent caching
- Real-time updates via WebSocket invalidate specific query keys
- Local UI state managed with React hooks (useState, useContext)
- No global state management library needed due to query-based architecture

**Routing & Role-Based Views**
- `/` - Login/role selection page
- `/menu?table={id}` - Customer QR menu interface
- `/waiter` - Waiter dashboard (table management, order confirmation)
- `/kitchen` - Kitchen screen (order queue, preparation tracking)
- `/cashier` - Cashier interface (payment processing)
- `/admin` - Admin panel (menu/table/user CRUD operations)

**Real-Time Communication**
- WebSocket connection at `/ws` path (separate from Vite HMR)
- Broadcast-based updates trigger query invalidations
- Message types: `order_created`, `order_confirmed`, `order_item_status_updated`, `table_updated`, `payment_processed`, etc.
- Automatic reconnection logic with exponential backoff

### Backend Architecture

**Framework & Server**
- Express.js for HTTP API and static file serving
- Node.js HTTP server upgraded with WebSocket server
- Development mode: Vite middleware for HMR
- Production mode: Pre-built static files served from `dist/public`

**API Design Pattern**
- RESTful endpoints under `/api/*` namespace
- Storage abstraction layer (`server/storage.ts`) provides interface for all database operations
- Mutations broadcast WebSocket messages to all connected clients
- Request validation using Zod schemas derived from Drizzle schema

**WebSocket Architecture**
- Single WebSocket server on `/ws` path
- Client set tracking for broadcast capability
- Server-to-client push only (no client commands)
- Graceful connection/disconnection handling

**Database Layer**
- Drizzle ORM with PostgreSQL dialect
- Neon serverless PostgreSQL with WebSocket support
- Schema-first approach with `shared/schema.ts` defining all tables
- Drizzle-Zod integration for automatic validation schemas
- Migrations stored in `/migrations` directory

### Data Storage Solutions

**Database Schema**
- **tables**: Restaurant table entities with QR codes, capacity, status (free/occupied/reserved)
- **menuItems**: Menu catalog with categories (appetizers/mains/drinks/desserts/specials), pricing, images
- **orders**: Order headers with table reference and status (pending/confirmed/completed/cancelled)
- **orderItems**: Individual items within orders with granular status tracking (queued/preparing/almost_ready/ready/delivered/cancelled)
- **users**: Staff accounts with role-based access (admin/waiter/kitchen/cashier)
- **payments**: Payment records with method (cash/card) and table/order references
- **waiterCalls**: Customer service requests from QR menu interface

**Relational Design**
- One-to-many: Table → Orders
- One-to-many: Order → OrderItems
- Many-to-one: OrderItem → MenuItem
- Drizzle relations defined for convenient joins and nested queries

**Key Architectural Decisions**
- Order status vs OrderItem status separation enables kitchen workflow (individual items progress independently)
- QR codes stored as unique strings, generated during table creation
- Decimal type for monetary values to avoid floating-point precision issues
- Timestamps with `defaultNow()` for automatic audit trail

### Authentication and Authorization

**Current Implementation**
- Role selection at login (no password authentication implemented)
- Client-side role-based routing and UI rendering
- No session management or JWT tokens
- Staff roles defined in database enum: admin, waiter, kitchen, cashier

**Design Rationale**
- Simplified for internal restaurant use case
- Trust-based system assumes controlled environment
- Future enhancement path: Add proper session management with connect-pg-simple (already in dependencies)

### External Dependencies

**Database & Hosting**
- **Neon Database** (`@neondatabase/serverless`): Serverless PostgreSQL with WebSocket support for connection pooling
- Database URL configured via `DATABASE_URL` environment variable
- Connection pooling via `pg` Pool instance

**UI Component Library**
- **shadcn/ui**: Radix UI primitives with Tailwind styling
- Components: Dialog, Sheet, Dropdown, Table, Form, Toast, Sidebar, etc.
- Configured with New York style variant and neutral base color

**Third-Party Services**
- **QR Code Generation** (`qrcode` library): Server-side generation for table QR codes
- **Date Formatting** (`date-fns`): Relative time display (e.g., "5 minutes ago")

**Development Tools**
- **Replit-specific plugins**: Error overlay, cartographer, dev banner (development mode only)
- **Drizzle Kit**: Schema migrations and database push operations
- **TypeScript**: Strict mode enabled with path aliases (@/, @shared/, @assets/)

**Deployment Strategy**
- Development: `tsx` runs TypeScript directly with Vite middleware
- Production: Vite builds client, esbuild bundles server into single ESM file
- Build output: `dist/public` (client), `dist/index.js` (server)
- Start command runs pre-built Node.js server serving static files
- Deployment configured for autoscale (stateless, on-demand scaling)

## Recent Changes

### November 23, 2025 - Replit Environment Setup
- Fixed `reservationStatusEnum` - moved from inline definition to top-level enum (line 17 in schema.ts)
- Applied database schema using `npm run db:push`
- Seeded database with initial data (admin user, 6 tables, 10 menu items)
- Configured workflow to run on port 5000 with host 0.0.0.0
- Vite already configured with `allowedHosts: true` for Replit proxy support
- Set up autoscale deployment with build and start commands
- Fixed TypeScript errors in `server/routes.ts` for payment endpoint (added non-null assertions)

## Setup Instructions

### First-Time Setup
1. Database is already provisioned and seeded
2. Run `npm install` to install dependencies
3. Run `npm run db:push` to apply schema (if needed)
4. Run `tsx server/seed.ts` to seed data (if database is empty)
5. Run `npm run dev` to start development server

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (already configured)
- `PORT`: Server port (defaults to 5000)

### Development
- Dev server runs on port 5000 with Vite HMR
- WebSocket server runs on `/ws` path for real-time updates
- Frontend configured to work with Replit's proxy setup

### Deployment
- Build: `npm run build`
- Start: `npm start`
- Deployment configured for autoscale (production)