export default function MainLoading() {
  return (
    <div className="animate-pulse space-y-6 p-4">
      <div className="h-14 rounded-2xl bg-white/80" />
      <div className="h-12 rounded-xl bg-white/80" />
      <div className="flex gap-3 overflow-hidden">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-20 w-20 shrink-0 rounded-2xl bg-white/80" />
        ))}
      </div>
      <div className="h-36 rounded-2xl bg-white/80" />
      <div className="grid grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="aspect-[4/3] rounded-2xl bg-white/80" />
        ))}
      </div>
    </div>
  );
}
