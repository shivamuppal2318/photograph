# Photo Selection Platform

A modern web application for photo selection, sharing, and management built with Next.js and Supabase.

## Features

- Photo management and organization
- Gallery sharing and collaboration
- User authentication and authorization
- Background removal capabilities
- PDF generation
- Payment integration via Razorpay
- SMS/WhatsApp notifications via Twilio

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS, Radix UI
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **State Management**: TanStack Query (React Query)
- **Form Handling**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS with class-variance-authority
- **Email**: Nodemailer
- **SMS/WhatsApp**: Twilio
- **Payments**: Razorpay

## Prerequisites

- Node.js (v18 or newer)
- pnpm package manager
- Docker (required for local Supabase)
- (Optional) Razorpay account for payments
- (Optional) Twilio account for SMS/WhatsApp

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/AP-Tech-Labs/OneClick
cd OneClick
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up Supabase locally (for development)

Start Supabase locally:

```bash
pnpm supabase start
```

Get your Supabase connection details:

```bash
pnpm supabase status
```

This will output the necessary variables you'll need for your environment setup, including:

- `API URL` (use for NEXT_PUBLIC_SUPABASE_URL)
- `anon key` (use for NEXT_PUBLIC_SUPABASE_ANON_KEY)
- `service_role key` (use for SUPABASE_SERVICE_ROLE_KEY)

### 4. Set up environment variables

Copy the example environment file and update it with your values from the previous step:

```bash
cp .env.example .env.local
```

Required variables to configure:

- **Supabase**: Add the values from `supabase status`:
  - `NEXT_PUBLIC_SUPABASE_URL` (API URL from status command)
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (anon key from status command)
  - `SUPABASE_SERVICE_ROLE_KEY` (service_role key from status command)
- **Domain**: `NEXT_PUBLIC_URL` (default: localhost:3000)
- **Razorpay** (optional): `NEXT_PUBLIC_RZP_KEY_ID`, `RZP_KEY_SECRET`, `RZP_WEBHOOK_SECRET`
- **SMTP** (optional): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`
- **Twilio** (optional): `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, etc.

### 5. Reset and seed the database

```bash
pnpm db-reset
```

### 6. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### 7. Build for production

```bash
pnpm build
```

### 8. Run in production mode

```bash
pnpm start
```

## Environment Setup

For a complete setup, you'll need accounts with:

1. **Supabase** - Database, authentication, and storage
2. **Razorpay** (optional) - Payment processing
3. **Twilio** (optional) - SMS and WhatsApp notifications

## Contributors

- [Arpit Gupta](https://github.com/arpitgupta1214)
