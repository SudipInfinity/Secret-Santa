const LIGHT_COLORS = ['#d64545', '#2f7d4f', '#e0a92e', '#3b82f6'];

// A delicate string of twinkling Christmas lights
const ChristmasLights = ({ count = 10 }) => (
  <div className="relative mx-auto flex w-fit items-start gap-2.5 px-4 py-1" aria-hidden="true">
    <span className="absolute inset-x-4 top-1 h-px bg-pine-900/15" />
    {Array.from({ length: count }, (_, i) => {
      const color = LIGHT_COLORS[i % LIGHT_COLORS.length];
      return (
        <span key={i} className="relative flex flex-col items-center">
          <span className="h-1.5 w-px bg-pine-900/20" />
          <span
            className="block h-2 w-2 rounded-full animate-twinkle"
            style={{
              backgroundColor: color,
              color,
              animationDelay: `${(i % 6) * 0.3}s`,
            }}
          />
        </span>
      );
    })}
  </div>
);

export default ChristmasLights;
