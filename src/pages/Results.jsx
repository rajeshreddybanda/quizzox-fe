import { useEffect, useMemo, useState } from 'react';
import Confetti from 'react-confetti';
import { useNavigate, useParams } from 'react-router-dom';
import Podium from '../components/Podium';
import { playClickSound, playVictorySound } from '../sounds';

export default function Results() {
    const { joinCode } = useParams();
    const navigate = useNavigate();

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showConfetti, setShowConfetti] = useState(true);
    const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

    const playerName = sessionStorage.getItem('playerName');

    const me = useMemo(() => {
        if (!results?.players || !playerName) return null;
        return results.players.find((player) => player.name === playerName);
    }, [playerName, results]);

    useEffect(() => {
        const onResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
        window.addEventListener('resize', onResize);

        fetch(`/api/quiz/${joinCode}/results`)
            .then((response) => response.json())
            .then((data) => {
                setResults(data);
                setLoading(false);
                playVictorySound();
            })
            .catch(() => setLoading(false));

        const timer = window.setTimeout(() => setShowConfetti(false), 5000);

        return () => {
            window.removeEventListener('resize', onResize);
            window.clearTimeout(timer);
        };
    }, [joinCode]);

    if (loading) {
        return (
            <main className="page-center px-4">
                <div className="rounded-2xl border border-white/10 bg-panel p-6 text-white/75">Loading results...</div>
            </main>
        );
    }

    if (!results?.players?.length) {
        return (
            <main className="page-center px-4">
                <div className="rounded-2xl border border-danger/50 bg-danger/15 p-6 text-center text-danger">
                    <p>No results found for this quiz.</p>
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="mt-4 rounded-xl border border-neon-secondary/60 bg-neon-secondary/20 px-4 py-2 text-white"
                    >
                        Back Home
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="page-wrap px-4 py-8">
            {showConfetti && (
                <Confetti
                    width={windowSize.width}
                    height={windowSize.height}
                    numberOfPieces={260}
                    recycle={false}
                    colors={['#7C3AED', '#22D3EE', '#22C55E', '#EAB308']}
                />
            )}

            <section className="mx-auto w-full max-w-4xl space-y-5">
                <div className="neon-card p-6 text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-neon-secondary">Final Standings</p>
                    <h1 className="mt-2 font-display text-4xl font-black text-neon-primary">{results.quizTitle}</h1>
                </div>

                <div className="neon-card p-6">
                    <h2 className="text-center font-display text-2xl font-black text-gold">Top 3 Podium</h2>
                    <Podium players={results.players.slice(0, 3)} />
                </div>

                {me && (
                    <div className="neon-card p-4">
                        <p className="text-sm text-white/70">
                            You finished <span className="font-semibold text-neon-secondary">#{me.rank}</span> with{' '}
                            <span className="font-semibold text-neon-secondary">{me.score.toLocaleString()} points</span> ({me.accuracy}% accuracy).
                        </p>
                    </div>
                )}

                <div className="neon-card p-6">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-neon-secondary">Complete Leaderboard</h3>
                    <div className="mt-4 space-y-2">
                        {results.players.map((player) => (
                            <div
                                key={`res-${player.rank}-${player.name}`}
                                className={`flex items-center gap-3 rounded-xl border p-3 ${
                                    player.name === playerName ? 'border-neon-primary/60 bg-neon-primary/15' : 'border-white/10 bg-white/5'
                                }`}
                            >
                                <span className="w-7 text-center text-sm font-semibold text-white/80">#{player.rank}</span>
                                <span className="text-xl">{player.avatar || '🎮'}</span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-white">{player.name}</p>
                                    <p className="text-xs text-white/60">
                                        {player.correctAnswers}/{player.totalQuestions} correct | Best streak {player.streak}
                                    </p>
                                </div>
                                <p className="font-display text-lg font-black text-neon-secondary">{player.score.toLocaleString()}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => {
                            playClickSound();
                            navigate('/create');
                        }}
                        className="rounded-2xl border border-neon-primary/60 bg-neon-primary/25 px-4 py-3 font-semibold text-white"
                    >
                        Host New Quiz
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            playClickSound();
                            navigate('/');
                        }}
                        className="rounded-2xl border border-neon-secondary/60 bg-neon-secondary/15 px-4 py-3 font-semibold text-white"
                    >
                        Back Home
                    </button>
                </div>
            </section>
        </main>
    );
}
