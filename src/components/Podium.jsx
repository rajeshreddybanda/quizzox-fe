import { motion } from 'framer-motion';

const LEVELS = {
    1: 'h-44 border-gold/70 bg-gold/20 text-gold',
    2: 'h-36 border-white/40 bg-white/10 text-white',
    3: 'h-28 border-orange-400/60 bg-orange-400/15 text-orange-300',
};

export default function Podium({ players = [] }) {
    if (!players.length) return null;

    const top = players.slice(0, 3);
    const order = [top[1], top[0], top[2]].filter(Boolean);

    return (
        <div className="mt-8 flex h-72 items-end justify-center gap-3">
            {order.map((player, index) => (
                <motion.div
                    key={player.name}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 * index }}
                    className="flex w-28 flex-col items-center"
                >
                    <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-panel text-2xl">
                        {player.avatar || '🎮'}
                    </div>
                    <p className="max-w-full truncate text-sm font-semibold text-white">{player.name}</p>
                    <p className="mb-2 text-xs text-white/65">{player.score.toLocaleString()} pts</p>
                    <div className={`w-full rounded-t-2xl border pt-3 text-center font-display text-xl font-black ${LEVELS[player.rank] || LEVELS[3]}`}>
                        #{player.rank}
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
