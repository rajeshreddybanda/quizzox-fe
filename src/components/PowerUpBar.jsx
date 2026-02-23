import { POWERUP_CONFIG } from '../constants/game';

const ORDER = ['timeBoost', 'removeOption', 'doubleScore'];

export default function PowerUpBar({ powerUps, disabled, onUse }) {
    return (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ORDER.map((type) => {
                const item = POWERUP_CONFIG[type];
                const count = powerUps?.[type] ?? 0;
                return (
                    <button
                        key={type}
                        type="button"
                        disabled={disabled || count <= 0}
                        onClick={() => onUse(type)}
                        className="rounded-xl border border-neon-secondary/30 bg-panel px-3 py-2 text-left transition enabled:hover:border-neon-secondary enabled:hover:shadow-neon disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-white">
                                {item.icon} {item.label}
                            </span>
                            <span className="rounded-md bg-neon-secondary/20 px-2 py-0.5 text-xs font-bold text-neon-secondary">
                                {count}
                            </span>
                        </div>
                        <p className="mt-1 text-[11px] text-white/65">{item.description}</p>
                    </button>
                );
            })}
        </div>
    );
}
