"use client";

interface ErrorRecord {
  id: string;
  fid: number;
  error_message: string | null;
  sent_at: string;
  retry_count: number;
}

interface ErrorLogProps {
  errors: ErrorRecord[];
  loading?: boolean;
}

export default function ErrorLog({ errors, loading }: ErrorLogProps) {
  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Errors</h2>
        <div className="text-center py-8 text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">
        Recent Errors
        <span className="text-sm font-normal text-gray-500 ml-2">
          (Last 24 hours)
        </span>
      </h2>

      {errors.length === 0 ? (
        <div className="text-center py-8 text-green-600 bg-green-50 rounded-lg">
          No errors - All systems operational!
        </div>
      ) : (
        <div className="space-y-3">
          {errors.map((error) => (
            <div
              key={error.id}
              className="border border-red-200 bg-red-50 rounded-lg p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-red-900">
                    FID {error.fid}
                  </span>
                  <span className="text-xs text-red-600">
                    {error.retry_count} retries
                  </span>
                </div>
                <span className="text-xs text-red-600">
                  {new Date(error.sent_at).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-red-800 font-mono">
                {error.error_message || "Unknown error"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
