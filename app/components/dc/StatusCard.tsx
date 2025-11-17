"use client";

interface StatusCardProps {
  title: string;
  value: string | number;
  description?: string;
  status?: "success" | "warning" | "error" | "neutral";
  icon?: string;
}

export default function StatusCard({
  title,
  value,
  description,
  status = "neutral",
  icon,
}: StatusCardProps) {
  const statusColors = {
    success: "bg-green-50 border-green-200 text-green-900",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-900",
    error: "bg-red-50 border-red-200 text-red-900",
    neutral: "bg-gray-50 border-gray-200 text-gray-900",
  };

  const iconColors = {
    success: "text-green-600",
    warning: "text-yellow-600",
    error: "text-red-600",
    neutral: "text-gray-600",
  };

  return (
    <div
      className={`border rounded-lg p-6 ${statusColors[status]} transition-all hover:shadow-md`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium opacity-75">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
          {description && (
            <p className="text-sm opacity-60 mt-1">{description}</p>
          )}
        </div>
        {icon && (
          <div className={`text-3xl ${iconColors[status]}`}>{icon}</div>
        )}
      </div>
    </div>
  );
}
