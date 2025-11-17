"use client";

interface SendRecord {
  id: string;
  fid: number;
  message: string;
  sent_at: string;
  success: boolean;
  error_message: string | null;
  retry_count: number;
}

interface RecentSendsProps {
  sends: SendRecord[];
  loading?: boolean;
}

export default function RecentSends({ sends, loading }: RecentSendsProps) {
  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Sends</h2>
        <div className="text-center py-8 text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">
        Recent Sends
        <span className="text-sm font-normal text-gray-500 ml-2">
          (Last 24 hours)
        </span>
      </h2>

      {sends.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No sends recorded yet
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr className="text-left">
                <th className="pb-3 font-medium text-gray-700">FID</th>
                <th className="pb-3 font-medium text-gray-700">Message</th>
                <th className="pb-3 font-medium text-gray-700">Time</th>
                <th className="pb-3 font-medium text-gray-700">Status</th>
                <th className="pb-3 font-medium text-gray-700">Retries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sends.map((send) => (
                <tr key={send.id} className="hover:bg-gray-50">
                  <td className="py-3 font-mono text-gray-900">{send.fid}</td>
                  <td className="py-3 text-gray-700 max-w-xs truncate">
                    {send.message}
                  </td>
                  <td className="py-3 text-gray-600">
                    {new Date(send.sent_at).toLocaleString()}
                  </td>
                  <td className="py-3">
                    {send.success ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Success
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800"
                        title={send.error_message || "Failed"}
                      >
                        Failed
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-gray-600">{send.retry_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
