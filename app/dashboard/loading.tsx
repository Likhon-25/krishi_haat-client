export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading dashboard">
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-lg bg-navy/10" />
        <div className="h-4 w-72 rounded-lg bg-navy/10" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl border border-navy/10 bg-white p-5"
          />
        ))}
      </div>

      <div className="h-64 rounded-2xl border border-navy/10 bg-white" />
    </div>
  );
}
