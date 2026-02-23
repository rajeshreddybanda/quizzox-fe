export default function HostControls({ phase, onPause, onResume, disabled }) {
    if (!['question', 'paused'].includes(phase)) {
        return null;
    }

    return (
        <div className="mt-4 rounded-2xl border border-neon-primary/30 bg-panel p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">Host Controls</p>
            <div className="mt-3 flex flex-wrap gap-2">
                {phase === 'question' && (
                    <button
                        type="button"
                        onClick={onPause}
                        disabled={disabled}
                        className="rounded-xl border border-danger/50 bg-danger/20 px-4 py-2 text-sm font-semibold text-danger transition hover:border-danger hover:bg-danger/30 disabled:opacity-50"
                    >
                        Pause
                    </button>
                )}
                {phase === 'paused' && (
                    <button
                        type="button"
                        onClick={onResume}
                        disabled={disabled}
                        className="rounded-xl border border-success/50 bg-success/20 px-4 py-2 text-sm font-semibold text-success transition hover:border-success hover:bg-success/30 disabled:opacity-50"
                    >
                        Resume
                    </button>
                )}
            </div>
        </div>
    );
}
