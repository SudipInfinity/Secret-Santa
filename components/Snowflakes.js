'use client';

import { useEffect, useState } from 'react';

// Snowflake Component - Creates falling snow effect
const Snowflakes = () => {
  // Start empty so the server-rendered HTML and the first client render match.
  // The random values are generated after mount, on the client only.
  const [snowflakes, setSnowflakes] = useState([]);

  useEffect(() => {
    setSnowflakes(
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        fallDuration: 4 + Math.random() * 7,
        swayDuration: 2 + Math.random() * 4,
        delay: Math.random() * 6,
        opacity: 0.25 + Math.random() * 0.65,
        size: 2 + Math.random() * 5,
        isCrystal: i % 7 === 0,
      }))
    );
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {snowflakes.map((flake) => {
        const motion = {
          left: `${flake.left}%`,
          opacity: flake.opacity,
          animation: `fall ${flake.fallDuration}s linear infinite, sway ${flake.swayDuration}s ease-in-out infinite alternate`,
          animationDelay: `${flake.delay}s, ${flake.delay}s`,
        };

        return flake.isCrystal ? (
          <span
            key={flake.id}
            className="absolute text-pine-300 select-none"
            style={{ ...motion, fontSize: `${flake.size * 3}px` }}
          >
            ❄
          </span>
        ) : (
          <div
            key={flake.id}
            className="absolute rounded-full bg-pine-300"
            style={{ ...motion, width: `${flake.size}px`, height: `${flake.size}px` }}
          />
        );
      })}
    </div>
  );
};

export default Snowflakes;
