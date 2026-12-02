export function ProgressBar({ current }: { current: number }) {
  return (
    <div className="grid grid-cols-10 gap-1.5" aria-label={`Question ${current} of 10`}>
      {Array.from({ length: 10 }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`h-1.5 rounded-full transition-colors duration-300 ${
            index < current ? "bg-accent" : "bg-progress-empty"
          }`}
        />
      ))}
    </div>
  );
}
