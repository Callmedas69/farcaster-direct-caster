# 📊 **Dashboard Guide**

Complete guide for using the DC System Dashboard.

---

## **Access the Dashboard**

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Open in browser:**
   ```
   http://localhost:3000
   ```

3. **Navigate to Dashboard:**
   - Click "Open Dashboard" button
   - Or go directly to: `http://localhost:3000/dashboard`

---

## **Dashboard Features**

### **1. Status Cards (Top Row)**

#### **Scheduler Status**
- 🟢 **Green/Running**: Scheduler is actively sending DCs
- ⚪ **Gray/Stopped**: Scheduler is inactive
- Auto-updates every 10 seconds

#### **Sent Today**
- Shows `X/50` where X is DCs sent in current 24h cycle
- Displays remaining count
- Status changes color as you approach limit

#### **Success Rate**
- Percentage of successful sends (last 24 hours)
- 🟢 Green: ≥95% success
- 🟡 Yellow: 80-95% success
- 🔴 Red: <80% success

#### **Cycle Time**
- Hours remaining until daily reset
- Resets to 24h after each cycle completes

---

### **2. Scheduler Control Panel**

#### **Starting the Scheduler**

1. **Enter Target FIDs:**
   - One FID per line, or comma-separated
   - Example:
     ```
     12345
     67890
     11111
     ```
   - Or: `12345, 67890, 11111`

2. **Customize Message Template:**
   - Default: `"Hey! Check out our project - FID: {fid}"`
   - **Available variables:**
     - `{fid}` - Recipient's FID
     - `{date}` - Current date (localized)
     - `{timestamp}` - ISO timestamp

3. **Click "Start Scheduler"**
   - Button disabled if fields empty
   - Validates FIDs automatically
   - Shows success/error message

#### **Stopping the Scheduler**

- Click "Stop Scheduler" button (red)
- Graceful shutdown (waits for current DC to complete)
- Takes up to 30 seconds max

---

### **3. Error Alerts**

- Red banner appears if last operation had an error
- Shows error message with timestamp
- Helps diagnose issues quickly

---

### **4. Recent Sends Table**

**Columns:**
- **FID**: Target user's Farcaster ID
- **Message**: Truncated message preview
- **Time**: When DC was sent (local time)
- **Status**:
  - 🟢 Success (green badge)
  - 🔴 Failed (red badge with error on hover)
- **Retries**: Number of retry attempts used

**Features:**
- Shows last 20 sends (24h window)
- Auto-refreshes every 10 seconds
- Hover over "Failed" to see error message

---

### **5. Error Log**

**Shows:**
- Last 10 failed sends (24h window)
- Error details in monospace font
- Retry count per failure
- Timestamp of each error

**No Errors State:**
- Green success message: "No errors - All systems operational!"

---

### **6. System Info Footer**

Displays configuration:
- **Daily Limit**: 50 DCs
- **Delay Range**: 20-40 minutes
- **FID Cooldown**: 30 days
- **Max Retries**: 3 attempts

---

## **Real-Time Updates**

The dashboard automatically refreshes data every **10 seconds**:
- Scheduler status
- Send counts
- Success rates
- Recent activity
- Error logs

**Manual Refresh:**
- Reload the page (F5)
- Or wait for next auto-update

---

## **Monitoring Workflow**

### **Daily Monitoring:**

1. **Check Status Cards**
   - Verify scheduler is running
   - Check sends progress (X/50)
   - Monitor success rate

2. **Review Recent Sends**
   - Ensure DCs are going out
   - Check for failures
   - Verify timing is correct

3. **Check Error Log**
   - Look for patterns in failures
   - Note any recurring FID errors
   - Investigate API issues

### **Weekly Review:**

Run these SQL queries in Supabase:

```sql
-- Success rate by day
SELECT
  DATE(sent_at) as date,
  COUNT(*) as total,
  SUM(CASE WHEN success THEN 1 ELSE 0 END) as successful,
  ROUND(AVG(CASE WHEN success THEN 1.0 ELSE 0.0 END) * 100, 2) as success_rate
FROM dc_sends
WHERE sent_at >= NOW() - INTERVAL '7 days'
GROUP BY DATE(sent_at)
ORDER BY date DESC;

-- Unique FIDs reached
SELECT COUNT(DISTINCT fid) as unique_fids
FROM dc_sends
WHERE success = true
  AND sent_at >= NOW() - INTERVAL '7 days';

-- Top errors
SELECT error_message, COUNT(*) as count
FROM dc_sends
WHERE success = false
  AND sent_at >= NOW() - INTERVAL '7 days'
GROUP BY error_message
ORDER BY count DESC
LIMIT 5;
```

---

## **Common Tasks**

### **Change Daily Limit**

Edit `app/lib/dc/config.ts`:
```ts
export const DC_CONFIG = {
  DAILY_LIMIT: 100, // Change from 50 to 100
  // ... rest of config
};
```

### **Adjust Delay Range**

```ts
export const DC_CONFIG = {
  MIN_DELAY_MINUTES: 30, // Was 20
  MAX_DELAY_MINUTES: 60, // Was 40
  // ... rest of config
};
```

### **Change FID Cooldown**

```ts
export const DC_CONFIG = {
  FID_COOLDOWN_DAYS: 60, // Was 30
  // ... rest of config
};
```

**Note:** Restart scheduler after config changes.

---

## **Troubleshooting**

### **Dashboard Not Loading**

1. Check dev server is running: `npm run dev`
2. Verify Supabase credentials in `.env.local`
3. Check browser console for errors (F12)
4. Try clearing browser cache

### **Data Not Updating**

1. Check network tab (F12) for failed API calls
2. Verify API routes are accessible:
   - `http://localhost:3000/api/dc/status`
   - `http://localhost:3000/api/dc/health`
3. Check Supabase connection in health endpoint

### **Can't Start Scheduler**

1. Verify all environment variables are set
2. Check Supabase migration was run
3. Look for errors in server console
4. Try health check: `http://localhost:3000/api/dc/health`

### **Scheduler Won't Stop**

1. Wait full 30 seconds for graceful shutdown
2. Check server logs for errors
3. Manually set `is_running = false` in `dc_state` table
4. Restart dev server

---

## **Production Deployment**

When deploying to production:

1. **Environment Variables:**
   - Add all env vars to hosting platform
   - Use production Supabase credentials

2. **Database:**
   - Run migrations on production Supabase
   - Verify tables are created

3. **Continuous Running:**
   - Dashboard requires server to stay running
   - Use platforms like Railway, Render, or Fly.io
   - Don't use serverless (Vercel) for scheduler

4. **Monitoring:**
   - Set up uptime monitoring (UptimeRobot, etc.)
   - Configure Supabase alerts
   - Monitor error rates

---

## **Security Notes**

1. **Never commit `.env.local`** to git
2. Use **service role key** only in server-side code
3. **Anon key** is safe for client-side (dashboard)
4. Add authentication before deploying publicly
5. Consider rate limiting on API routes

---

## **Next Steps**

### **Optional Enhancements:**

1. **Authentication:**
   - Add login with NextAuth.js
   - Protect dashboard route

2. **Advanced Analytics:**
   - Charts with Chart.js or Recharts
   - Engagement tracking
   - Response rate monitoring

3. **Notifications:**
   - Email alerts on errors
   - Slack/Discord webhooks
   - Daily summary reports

4. **Campaign Management:**
   - Multiple message templates
   - A/B testing
   - Scheduled campaigns

---

**Dashboard is ready! Open http://localhost:3000 to get started.** 🎉
