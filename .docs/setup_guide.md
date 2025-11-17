# 🚀 **DC System Setup Guide**

Quick setup guide for the production-ready Direct Cast system.

---

## **Prerequisites**

- Node.js 18+ installed
- Supabase account (free tier works)
- Warpcast API key
- Target FIDs list

---

## **Step 1: Environment Setup**

1. Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

2. Fill in your credentials:
```env
WARPCAST_API_KEY=your_actual_key
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### **Getting Warpcast API Key:**
1. Go to Warpcast settings
2. Navigate to Developer section
3. Create new API key with DC permissions

### **Getting Supabase Credentials:**
1. Create project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API
3. Copy `URL` and `service_role` key (keep secret!)

---

## **Step 2: Database Setup**

### **Option A: Using Supabase Dashboard**

1. Go to your Supabase project
2. Navigate to **SQL Editor**
3. Copy contents of `supabase/migrations/001_create_dc_tables.sql`
4. Paste and run the SQL

### **Option B: Using Supabase CLI**

```bash
# Install Supabase CLI
npm install -D supabase

# Login
npx supabase login

# Link project
npx supabase link --project-ref your-project-ref

# Run migration
npx supabase db push
```

---

## **Step 3: Install Dependencies**

Dependencies are already installed! If you need to reinstall:

```bash
npm install
```

---

## **Step 4: Test Health Check**

Start the dev server:
```bash
npm run dev
```

Test the health endpoint:
```bash
curl http://localhost:3000/api/dc/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "warpcast_api_key": "present",
  "timestamp": "2025-11-17T..."
}
```

---

## **Step 5: Start the Scheduler**

### **Prepare Your FIDs**

Create a list of target FIDs (example):
```json
[12345, 67890, 11111, 22222, ...]
```

### **Start Sending**

```bash
curl -X POST http://localhost:3000/api/dc/start \
  -H "Content-Type: application/json" \
  -d '{
    "fids": [12345, 67890, 11111],
    "template": "Hey! Check out our project at xyz.com - FID: {fid}"
  }'
```

Response:
```json
{"success": true}
```

---

## **Step 6: Monitor Status**

Check scheduler status:
```bash
curl http://localhost:3000/api/dc/status
```

Response:
```json
{
  "scheduler": { "running": true },
  "state": {
    "is_running": true,
    "current_cycle_start": "2025-11-17T10:00:00Z",
    "sends_today": 15,
    "last_send_at": "2025-11-17T12:30:00Z",
    "last_error": null
  }
}
```

---

## **Step 7: Stop When Needed**

Graceful shutdown:
```bash
curl -X POST http://localhost:3000/api/dc/stop
```

---

## **Configuration Options**

Edit `app/lib/dc/config.ts` to customize:

```ts
export const DC_CONFIG = {
  DAILY_LIMIT: 50,              // Max DCs per day
  MIN_DELAY_MINUTES: 20,        // Min delay between sends
  MAX_DELAY_MINUTES: 40,        // Max delay between sends
  MAX_RETRIES: 3,               // Retry attempts per DC
  INITIAL_RETRY_DELAY_MS: 1000, // Initial retry delay
  FID_COOLDOWN_DAYS: 30,        // Days before re-messaging same FID
  API_ENDPOINT: "...",          // Warpcast API endpoint
};
```

---

## **Monitoring Queries**

Run these in Supabase SQL Editor:

### **Today's Send Count**
```sql
SELECT COUNT(*) as sends_today
FROM dc_sends
WHERE sent_at >= NOW() - INTERVAL '24 hours'
  AND success = true;
```

### **Success Rate (Last 7 Days)**
```sql
SELECT
  DATE(sent_at) as date,
  COUNT(*) as total,
  SUM(CASE WHEN success THEN 1 ELSE 0 END) as successful,
  ROUND(AVG(CASE WHEN success THEN 1.0 ELSE 0.0 END) * 100, 2) as success_rate
FROM dc_sends
WHERE sent_at >= NOW() - INTERVAL '7 days'
GROUP BY DATE(sent_at)
ORDER BY date DESC;
```

### **Recent Errors**
```sql
SELECT fid, error_message, retry_count, sent_at
FROM dc_sends
WHERE success = false
  AND sent_at >= NOW() - INTERVAL '24 hours'
ORDER BY sent_at DESC
LIMIT 10;
```

---

## **Production Deployment**

### **Vercel (Recommended)**

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

**Important:** The scheduler runs in serverless functions, so consider:
- Using a dedicated server (Railway, Render, DigitalOcean)
- Or implementing as a cron job that runs continuously

### **Railway/Render**

1. Create new project
2. Add environment variables
3. Deploy from GitHub
4. Scheduler will auto-start on server boot

---

## **Troubleshooting**

### **Health check fails**
- Verify Supabase credentials in `.env.local`
- Check if tables are created in Supabase dashboard
- Ensure service role key (not anon key) is used

### **Scheduler won't start**
- Check logs: `npm run dev` in console
- Verify WARPCAST_API_KEY is present
- Check `dc_state.is_running` in database (set to false manually if stuck)

### **DCs not sending**
- Check Warpcast API key permissions
- Verify FIDs are valid
- Check `dc_sends` table for error messages
- Review rate limits (should be fine at 50/day)

---

## **Next Steps**

1. ✅ Test with 2-3 FIDs first
2. ✅ Monitor for 24 hours
3. ✅ Check success rate in database
4. ✅ Scale to full FID list
5. ✅ Set up monitoring alerts (optional)
6. ✅ Create dashboard UI (optional)

---

**System is ready! 🎉**

For detailed architecture info, see `dc_implementation.md`
