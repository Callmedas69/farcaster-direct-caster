# 📨 Farcaster Direct Cast System

Production-ready Direct Cast scheduler for Farcaster with intelligent pacing, error handling, state persistence, and real-time monitoring dashboard.

---

## ✨ Features

- **🎯 50 DC/day limit** - Hard cap with safe, human-like pacing
- **🔄 Retry logic** - 3 attempts with exponential backoff
- **💾 State persistence** - Survives server restarts via Supabase
- **🎲 Fisher-Yates shuffle** - Proper uniform random FID selection
- **❄️ FID cooldown** - 30-day window prevents re-messaging
- **🔒 Distributed lock** - Prevents duplicate schedulers
- **📊 Dashboard UI** - Real-time monitoring and control
- **🛡️ Error handling** - Comprehensive logging and recovery
- **⏰ Smart timing** - 20-40 minute random delays
- **🔍 Full audit trail** - Complete send history in database

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

Your `.env.local` is already configured! Verify these are set:
- ✅ `WARPCAST_API_KEY`
- ✅ `NEXT_PUBLIC_SUPABASE_URL`
- ✅ `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- ✅ `SUPABASE_SERVICE_ROLE_KEY`

### 3. Setup Database

Go to [Supabase SQL Editor](https://supabase.com/dashboard/project/lmdemoqkkvvjzinunauv/sql) and run:
```sql
-- Copy and paste contents of: supabase/migrations/001_create_dc_tables.sql
```

### 4. Development Server is Running

Already running at: **http://localhost:3000**

### 5. Open Dashboard

Click here: **[http://localhost:3000/dashboard](http://localhost:3000/dashboard)**

---

## 📖 Documentation

- **[DC Implementation Guide](.docs/dc_implementation.md)** - Full architecture details
- **[Setup Guide](.docs/setup_guide.md)** - Step-by-step setup instructions
- **[Dashboard Guide](.docs/dashboard_guide.md)** - How to use the UI

---

## 📁 Project Structure

```
fc-bulk-dc/
├── app/
│   ├── lib/dc/              # Core DC system
│   │   ├── config.ts        # Configuration
│   │   ├── types.ts         # TypeScript types
│   │   ├── picker.ts        # FID selection logic
│   │   ├── state.ts         # State management
│   │   ├── sender.ts        # DC sending with retries
│   │   └── scheduler.ts     # Main scheduler engine
│   ├── components/dc/       # Dashboard components
│   │   ├── StatusCard.tsx   # Status display
│   │   ├── ControlPanel.tsx # Start/stop controls
│   │   ├── RecentSends.tsx  # Send history table
│   │   └── ErrorLog.tsx     # Error display
│   ├── api/dc/              # API routes
│   │   ├── start/          # Start scheduler
│   │   ├── stop/           # Stop scheduler
│   │   ├── status/         # Get status
│   │   └── health/         # Health check
│   ├── dashboard/          # Dashboard page
│   └── page.tsx            # Home page
├── supabase/
│   └── migrations/         # Database schemas
├── .docs/                  # Documentation
└── .env.local              # Environment variables
```

---

## 🎯 Usage

### Via Dashboard (Recommended)

1. Open **http://localhost:3000/dashboard**
2. Enter target FIDs (one per line or comma-separated)
3. Customize message template
4. Click "Start Scheduler"
5. Monitor progress in real-time

### Via API

**Start Scheduler:**
```bash
curl -X POST http://localhost:3000/api/dc/start \
  -H "Content-Type: application/json" \
  -d '{
    "fids": [12345, 67890, 11111],
    "template": "Hey FID {fid}! Check us out..."
  }'
```

**Check Status:**
```bash
curl http://localhost:3000/api/dc/status
```

**Stop Scheduler:**
```bash
curl -X POST http://localhost:3000/api/dc/stop
```

**Health Check:**
```bash
curl http://localhost:3000/api/dc/health
```

---

## ⚙️ Configuration

Edit `app/lib/dc/config.ts`:

```ts
export const DC_CONFIG = {
  DAILY_LIMIT: 50,              // Max DCs per day
  MIN_DELAY_MINUTES: 20,        // Min delay between sends
  MAX_DELAY_MINUTES: 40,        // Max delay between sends
  MAX_RETRIES: 3,               // Retry attempts
  FID_COOLDOWN_DAYS: 30,        // Days before re-messaging
};
```

---

## 📊 Database Schema

### `dc_sends`
Tracks every DC sent with full audit trail

### `dc_state`
Maintains scheduler state (singleton pattern)

### `dc_config`
Configuration storage for runtime settings

---

## 🔍 Monitoring

### Dashboard Metrics
- Real-time scheduler status (10s refresh)
- Sends today (X/50)
- Success rate (%)
- Cycle time remaining
- Recent sends table (last 20)
- Error log (last 10)

---

## 🚀 Production Deployment

### Recommended Platforms
- **Railway** - Easy deployment, stays running
- **Render** - Good for long-running processes
- **Fly.io** - Global edge deployment

### ⚠️ Don't Use Serverless
- ❌ Vercel (can't run continuous scheduler)
- ❌ Netlify (same limitation)

---

## 🛡️ Security

- ✅ API keys in environment variables
- ✅ Service role key server-side only
- ✅ Idempotency keys prevent duplicates
- ⚠️ **Add authentication before public deployment**

---

## 📈 Next Steps

1. Run Supabase migration
2. Test with 2-3 FIDs first
3. Monitor for 24 hours
4. Scale to full list
5. Add authentication (optional)
6. Set up monitoring alerts (optional)

---

**Built with Next.js 16, TypeScript, Tailwind CSS, and Supabase** 🎉
