const FLAG_COLORS = ['#d64545', '#2f7d4f', '#e0a92e', '#f8f3e6'];

// A string of festive bunting flags
const Bunting = ({ count = 11 }) => (
  <div className="relative mx-auto flex w-fit items-start" aria-hidden="true">
    <span className="absolute inset-x-2 top-0.5 h-px bg-pine-900/20" />
    {Array.from({ length: count }, (_, i) => (
      <span
        key={i}
        className="relative mx-1 flex origin-top animate-bunting flex-col items-center"
        style={{ animationDelay: `${(i % 5) * 0.2}s` }}
      >
        <span className="h-1.5 w-px bg-pine-900/20" />
        <span
          className="block h-0 w-0 border-l-[8px] border-r-[8px] border-t-[13px] border-l-transparent border-r-transparent"
          style={{ borderTopColor: FLAG_COLORS[i % FLAG_COLORS.length] }}
        />
      </span>
    ))}
  </div>
);

export default Bunting;
