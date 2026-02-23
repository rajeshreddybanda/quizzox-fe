import { AVATARS } from '../constants/game';

export default function AvatarPicker({ value, onChange }) {
    return (
        <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/60">Avatar</p>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                {AVATARS.map((avatar) => {
                    const selected = avatar === value;
                    return (
                        <button
                            key={avatar}
                            type="button"
                            onClick={() => onChange(avatar)}
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border text-lg transition ${
                                selected
                                    ? 'border-neon-primary bg-neon-primary/20 shadow-neon'
                                    : 'border-white/10 bg-white/5 hover:border-neon-secondary/70'
                            }`}
                        >
                            {avatar}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
