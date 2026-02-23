import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { initAudio, playClickSound } from '../sounds';

export default function Home() {
    const navigate = useNavigate();

    const goTo = (path) => {
        initAudio();
        playClickSound();
        navigate(path);
    };

    return (
        <main className="page-center px-4">
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl rounded-3xl border border-white/10 bg-panel/80 p-8 shadow-neon"
            >
                <p className="text-center text-xs font-semibold uppercase tracking-[0.32em] text-neon-secondary">Real-time Arcade Quiz</p>
                <h1 className="mt-3 text-center font-display text-6xl font-black text-neon-primary neon-text">QUIZZOX</h1>
                <p className="mx-auto mt-4 max-w-xl text-center text-white/75">
                    Host live quiz battles, trigger power-ups, and race the 15-second clock.
                </p>

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => goTo('/create')}
                        className="rounded-2xl border border-neon-primary/60 bg-neon-primary/20 px-5 py-4 text-lg font-semibold text-white transition hover:bg-neon-primary/30 hover:shadow-neon"
                    >
                        Host Quiz
                    </button>
                    <button
                        type="button"
                        onClick={() => goTo('/join')}
                        className="rounded-2xl border border-neon-secondary/60 bg-neon-secondary/15 px-5 py-4 text-lg font-semibold text-white transition hover:bg-neon-secondary/25 hover:shadow-cyan"
                    >
                        Join Match
                    </button>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-2 text-sm text-white/75 sm:grid-cols-4">
                    {['15s Timer', 'Combo Multipliers', 'Live Leaderboard', 'Power-Ups'].map((item) => (
                        <span key={item} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-center">
                            {item}
                        </span>
                    ))}
                </div>
            </motion.section>
        </main>
    );
}
