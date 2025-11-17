import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
          <div className="text-6xl mb-6">📨</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Farcaster DC System
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto">
            Production-ready Direct Cast scheduler for Farcaster. Send 50 DCs
            per day with intelligent pacing, error handling, and state
            persistence.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              href="/dashboard"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-lg transition-colors text-lg shadow-lg hover:shadow-xl"
            >
              Open Dashboard
            </Link>
            <a
              href="/api/dc/health"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-8 py-4 rounded-lg transition-colors text-lg"
            >
              Health Check
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl mb-2">🎯</div>
              <div className="font-semibold text-gray-900 mb-1">50 DC/day</div>
              <div className="text-sm text-gray-600">
                Hard limit with safe pacing
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl mb-2">🔄</div>
              <div className="font-semibold text-gray-900 mb-1">Auto Retry</div>
              <div className="text-sm text-gray-600">
                3 attempts with backoff
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl mb-2">💾</div>
              <div className="font-semibold text-gray-900 mb-1">Persistent</div>
              <div className="text-sm text-gray-600">Survives restarts</div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-600">
          <p>
            View{" "}
            <a
              href="/.docs/dc_implementation.md"
              className="text-blue-600 hover:underline"
            >
              documentation
            </a>{" "}
            for architecture details
          </p>
        </div>
      </div>
    </div>
  );
}
