const PIECES = Array.from({ length: 30 }, (_, i) => i);

// A short, purely decorative burst. Hidden for users who prefer reduced motion.
export default function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((i) => (
        <span
          key={i}
          className={`box-${(i % 5) + 1}`}
          style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 60}ms` }}
        />
      ))}
    </div>
  );
}
