import { motion } from 'framer-motion';

function rankClass(rank) {
    if (rank === 1) return 'border-gold/70 bg-gold/15 text-gold';
    if (rank === 2) return 'border-white/30 bg-white/10 text-white';
    if (rank === 3) return 'border-orange-400/60 bg-orange-400/15 text-orange-300';
    return 'border-white/15 bg-white/5 text-white/80';
}

export default function Leaderboard({ players = [], highlightName }) {
    if (!players.length) return null;

    return (
        <div className="space-y-3">
            {players.map((player, index) => {
                const highlight = highlightName && player.name === highlightName;
                return (
                    <motion.div
                        key={`${player.name}-${player.rank}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.04 }}
                        className={`flex items-center gap-3 rounded-2xl border p-3 ${
                            highlight ? 'border-neon-primary bg-neon-primary/15 shadow-neon' : 'border-white/10 bg-panel/80'
                        }`}
                    >
                        <div className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-black ${rankClass(player.rank)}`}>
                            {player.rank}
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-lg">
                            {player.avatar || '🎮'}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-white">{player.name}</p>
                            <p className="text-[11px] text-white/60">Streak: {player.streak}</p>
                        </div>
                        <p className="font-display text-xl font-black text-neon-secondary">{player.score.toLocaleString()}</p>
                    </motion.div>
                );
            })}
        </div>
    );
}
