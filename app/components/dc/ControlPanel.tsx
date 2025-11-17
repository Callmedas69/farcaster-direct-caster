"use client";

import { useState } from "react";

interface ControlPanelProps {
  isRunning: boolean;
  onStart: (fids: number[], template: string) => Promise<void>;
  onStop: () => Promise<void>;
}

export default function ControlPanel({
  isRunning,
  onStart,
  onStop,
}: ControlPanelProps) {
  const [fidsText, setFidsText] = useState("");
  const [template, setTemplate] = useState(
    "Hey! Check out our project - FID: {fid}"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async () => {
    setError("");
    setLoading(true);

    try {
      // Parse FIDs
      const fidsArray = fidsText
        .split(/[\n,]/)
        .map((f) => f.trim())
        .filter((f) => f.length > 0)
        .map((f) => parseInt(f, 10))
        .filter((f) => !isNaN(f));

      if (fidsArray.length === 0) {
        throw new Error("Please enter at least one valid FID");
      }

      if (!template.trim()) {
        throw new Error("Please enter a message template");
      }

      await onStart(fidsArray, template);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start");
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    setLoading(true);
    try {
      await onStop();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to stop");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">
        Scheduler Control
      </h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target FIDs (one per line or comma-separated)
          </label>
          <textarea
            value={fidsText}
            onChange={(e) => setFidsText(e.target.value)}
            disabled={isRunning}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono disabled:bg-gray-50 disabled:text-gray-500"
            rows={6}
            placeholder="12345&#10;67890&#10;11111"
          />
          <p className="text-xs text-gray-500 mt-1">
            {fidsText
              ? `${
                  fidsText.split(/[\n,]/).filter((f) => f.trim()).length
                } FIDs entered`
              : "Enter FIDs to target"}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message Template
          </label>
          <textarea
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            disabled={isRunning}
            className={`w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-500 ${
              template.length > 1024 ? "border-red-500" : "border-gray-300"
            }`}
            rows={4}
            placeholder="Your message here... Use {fid}, {date}, {timestamp}"
            maxLength={1024}
          />
          <p
            className={`text-xs mt-1 ${
              template.length > 1024 ? "text-red-600" : "text-gray-500"
            }`}
          >
            {template.length}/1024 characters • Available variables: {"{fid}"}
            , {"{date}"}, {"{timestamp}"}
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          {!isRunning ? (
            <button
              onClick={handleStart}
              disabled={loading || !fidsText.trim() || !template.trim()}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-medium px-6 py-3 rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              {loading ? "Starting..." : "Start Scheduler"}
            </button>
          ) : (
            <button
              onClick={handleStop}
              disabled={loading}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white font-medium px-6 py-3 rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              {loading ? "Stopping..." : "Stop Scheduler"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
