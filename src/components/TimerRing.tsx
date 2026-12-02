export function TimerRing({ timeLeft }: { timeLeft: number }) {
  const urgent = timeLeft <= 5;
  return (
    <div
      role="timer"
      aria-label={`${timeLeft} seconds left`}
      aria-live="off"
      className={`relative flex h-14 w-14 items-center justify-center rounded-full font-semibold ${
        urgent ? "text-wrong" : "text-accent-label"
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 52 52" className="absolute inset-0 -rotate-90">
        <circle cx="26" cy="26" r="22" fill="none" stroke="var(--progress-empty)" strokeWidth="4" />
        <circle
          cx="26"
          cy="26"
          r="22"
          fill="none"
          stroke={urgent ? "var(--wrong)" : "var(--accent)"}
          strokeWidth="4"
          strokeDasharray={2 * Math.PI * 22}
          strokeDashoffset={(2 * Math.PI * 22 * (15 - timeLeft)) / 15}
          strokeLinecap="round"
        />
      </svg>
      <span>{timeLeft}</span>
    </div>
  );
}
