const ProgressBar = ({ current, goal }) => {
  const percent = Math.min(100, (current / goal) * 100);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-sm font-semibold text-[#B31942] sm:text-base">
        <span>Progress to the goal</span>
        <span className="text-[#0A3161]">{Math.round(percent)}%</span>
      </div>
      <div className="mt-2 rounded-full border border-[#0A3161]/20 bg-[#f5f7fa] p-2 shadow-[inset_0_2px_6px_rgba(10,49,97,0.12)]">
        <div
          className="relative h-6 overflow-hidden rounded-full bg-gradient-to-r from-[#0A3161] via-[#0f4a8a] to-[#B31942] transition-all duration-500"
          style={{ width: `${percent}%` }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.28)_50%,transparent_100%)]" />
          <div className="absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#FFFFFF] bg-[#FFFFFF]/80" />
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-[#B31942] sm:text-base">
        <span className="text-[#0A3161]">{current}</span> / {goal} hot dogs
      </p>
    </div>
  );
};

export default ProgressBar;
