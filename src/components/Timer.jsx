export default function Timer({ timeLeft, totalTime = 15, paused = false }) {
    const radius = 46;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.max(0, Math.min(1, timeLeft / totalTime));
    const dashOffset = circumference * (1 - progress);

    const urgent = timeLeft <= 5;
    const danger = timeLeft <= 3;

    return (
        <div className={`relative h-28 w-28 ${urgent ? 'heartbeat' : ''}`}>
            <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r={radius} className="fill-none stroke-white/10" strokeWidth="10" />
                <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    className="fill-none transition-all duration-200"
                    stroke={danger ? 'var(--color-danger)' : urgent ? 'var(--color-neon-secondary)' : 'var(--color-neon-primary)'}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`font-display text-4xl font-black ${danger ? 'text-danger' : 'text-white'}`}>
                    {Math.max(0, Math.ceil(timeLeft))}
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/55">{paused ? 'Paused' : 'Seconds'}</span>
            </div>
        </div>
    );
}
