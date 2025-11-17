"use client";

import { useEffect, useState } from "react";
import StatusCard from "@/app/components/dc/StatusCard";
import ControlPanel from "@/app/components/dc/ControlPanel";
import RecentSends from "@/app/components/dc/RecentSends";
import ErrorLog from "@/app/components/dc/ErrorLog";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface DashboardData {
  scheduler: {
    running: boolean;
  };
  state: {
    is_running: boolean;
    sends_today: number;
    last_send_at: string | null;
    current_cycle_start: string | null;
    last_error: string | null;
  };
  stats: {
    totalToday: number;
    successRate: number;
    remaining: number;
  };
  recentSends: any[];
  recentErrors: any[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Fetch dashboard data
  const fetchData = async () => {
    try {
      // Fetch scheduler status
      const statusRes = await fetch("/api/dc/status");
      const statusData = await statusRes.json();

      // Fetch recent sends (last 24 hours)
      const { data: sends } = await supabase
        .from("dc_sends")
        .select("*")
        .gte("sent_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order("sent_at", { ascending: false })
        .limit(20);

      // Fetch recent errors
      const { data: errors } = await supabase
        .from("dc_sends")
        .select("*")
        .eq("success", false)
        .gte("sent_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order("sent_at", { ascending: false })
        .limit(10);

      // Calculate stats
      const successfulToday = sends?.filter((s) => s.success).length || 0;
      const totalToday = sends?.length || 0;
      const successRate =
        totalToday > 0 ? (successfulToday / totalToday) * 100 : 100;

      setData({
        scheduler: statusData.scheduler,
        state: statusData.state,
        stats: {
          totalToday: statusData.state.sends_today,
          successRate: successRate,
          remaining: 50 - statusData.state.sends_today,
        },
        recentSends: sends || [],
        recentErrors: errors || [],
      });

      setLastUpdate(new Date());
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, []);

  // Auto-refresh every 10 seconds
  useEffect(() => {
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Start scheduler
  const handleStart = async (fids: number[], template: string) => {
    const res = await fetch("/api/dc/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fids, template }),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Failed to start");
    }

    // Refresh data
    await fetchData();
  };

  // Stop scheduler
  const handleStop = async () => {
    const res = await fetch("/api/dc/stop", {
      method: "POST",
    });

    if (!res.ok) {
      throw new Error("Failed to stop");
    }

    // Refresh data
    await fetchData();
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <div className="text-xl font-medium text-gray-700">
            Loading Dashboard...
          </div>
        </div>
      </div>
    );
  }

  const cycleStart = data.state.current_cycle_start
    ? new Date(data.state.current_cycle_start)
    : null;
  const hoursRemaining = cycleStart
    ? Math.max(
        0,
        24 - (Date.now() - cycleStart.getTime()) / (1000 * 60 * 60)
      )
    : 24;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                DC Dashboard
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Direct Cast Scheduler - Production System
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-gray-500">Last Updated</div>
                <div className="text-sm font-medium text-gray-700">
                  {lastUpdate.toLocaleTimeString()}
                </div>
              </div>
              <div
                className={`h-3 w-3 rounded-full ${
                  data.scheduler.running ? "bg-green-500 animate-pulse" : "bg-gray-400"
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Status Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatusCard
            title="Scheduler Status"
            value={data.scheduler.running ? "Running" : "Stopped"}
            description={data.scheduler.running ? "Active" : "Inactive"}
            status={data.scheduler.running ? "success" : "neutral"}
            icon={data.scheduler.running ? "🟢" : "⚪"}
          />

          <StatusCard
            title="Sent Today"
            value={`${data.stats.totalToday}/50`}
            description={`${data.stats.remaining} remaining`}
            status={
              data.stats.totalToday >= 50
                ? "success"
                : data.stats.totalToday > 0
                ? "warning"
                : "neutral"
            }
            icon="📊"
          />

          <StatusCard
            title="Success Rate"
            value={`${data.stats.successRate.toFixed(1)}%`}
            description="Last 24 hours"
            status={
              data.stats.successRate >= 95
                ? "success"
                : data.stats.successRate >= 80
                ? "warning"
                : "error"
            }
            icon="✓"
          />

          <StatusCard
            title="Cycle Time"
            value={`${hoursRemaining.toFixed(1)}h`}
            description="Until next reset"
            status="neutral"
            icon="⏰"
          />
        </div>

        {/* Control Panel */}
        <div className="mb-8">
          <ControlPanel
            isRunning={data.scheduler.running}
            onStart={handleStart}
            onStop={handleStop}
          />
        </div>

        {/* Last Error Alert */}
        {data.state.last_error && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="text-2xl">⚠️</div>
              <div className="flex-1">
                <h3 className="font-bold text-red-900 mb-1">Last Error</h3>
                <p className="text-sm text-red-800 font-mono">
                  {data.state.last_error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentSends sends={data.recentSends} />
          <ErrorLog errors={data.recentErrors} />
        </div>

        {/* Footer Stats */}
        <div className="mt-8 bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="font-bold text-gray-900 mb-4">System Info</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-500">Daily Limit</div>
              <div className="font-bold text-gray-900">50 DCs</div>
            </div>
            <div>
              <div className="text-gray-500">Delay Range</div>
              <div className="font-bold text-gray-900">20-40 min</div>
            </div>
            <div>
              <div className="text-gray-500">FID Cooldown</div>
              <div className="font-bold text-gray-900">30 days</div>
            </div>
            <div>
              <div className="text-gray-500">Max Retries</div>
              <div className="font-bold text-gray-900">3 attempts</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
