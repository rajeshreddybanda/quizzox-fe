import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import socket from '../socket';
import { initAudio, playClickSound, playJoinSound } from '../sounds';

export default function HostLobby() {
    const { joinCode } = useParams();
    const navigate = useNavigate();

    const [quizInfo, setQuizInfo] = useState(null);
    const [players, setPlayers] = useState([]);
    const [status, setStatus] = useState('waiting');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const connectedCount = useMemo(
        () => players.filter((player) => player.isConnected).length,
        [players]
    );

    useEffect(() => {
        initAudio();

        fetch(`/api/quiz/${joinCode}`)
            .then((response) => response.json())
            .then((data) => {
                if (data.error) {
                    setError(data.error);
                    return;
                }
                setQuizInfo(data);
            })
            .catch(() => setError('Failed to load quiz details'));

        if (!socket.connected) {
            socket.connect();
        }

        socket.emit('create-game', { joinCode }, (response) => {
            if (response?.error) {
                setError(response.error);
            }
        });

        socket.on('lobby-updated', ({ players: lobbyPlayers, status: gameStatus }) => {
            setPlayers(lobbyPlayers || []);
            setStatus(gameStatus || 'waiting');
            playJoinSound();
        });

        socket.on('game-starting', () => {
            navigate(`/play/${joinCode}?role=host`);
        });

        socket.on('game-over', () => {
            navigate(`/results/${joinCode}`);
        });

        return () => {
            socket.off('lobby-updated');
            socket.off('game-starting');
            socket.off('game-over');
        };
    }, [joinCode, navigate]);

    const startGame = () => {
        if (connectedCount < 2) {
            setError('At least 2 players are required to start.');
            return;
        }

        initAudio();
        playClickSound();
        setLoading(true);

        socket.emit('start-game', { joinCode }, (response) => {
            if (response?.error) {
                setError(response.error);
                setLoading(false);
            }
        });
    };

    return (
        <main className="page-wrap px-4 py-8">
            <section className="mx-auto w-full max-w-2xl space-y-5">
                <div className="neon-card p-6 text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Share Quiz Code</p>
                    <p className="mt-2 font-display text-5xl font-black tracking-[0.2em] text-neon-secondary">{joinCode}</p>
                    {quizInfo && <p className="mt-2 text-sm text-white/75">{quizInfo.title}</p>}
                </div>

                <div className="neon-card p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-white">Players</h2>
                        <span className="rounded-lg border border-neon-primary/50 bg-neon-primary/15 px-3 py-1 text-sm text-neon-primary">
                            {connectedCount} connected
                        </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {players.map((player) => (
                            <div key={player.name} className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-2xl">
                                    {player.avatar || '🎮'}
                                </div>
                                <p className="mt-2 truncate text-sm font-semibold text-white">{player.name}</p>
                                <p className={`text-xs ${player.isConnected ? 'text-success' : 'text-danger'}`}>
                                    {player.isConnected ? 'Online' : 'Offline'}
                                </p>
                            </div>
                        ))}
                        {players.length === 0 && <p className="col-span-full text-sm text-white/60">Waiting for players to join...</p>}
                    </div>
                </div>

                {error && <p className="rounded-xl border border-danger/60 bg-danger/20 px-4 py-2 text-sm text-danger">{error}</p>}

                <button
                    type="button"
                    disabled={connectedCount < 2 || loading || status !== 'waiting'}
                    onClick={startGame}
                    className="w-full rounded-2xl border border-neon-primary/60 bg-neon-primary/25 px-4 py-4 text-lg font-semibold text-white transition hover:bg-neon-primary/35 disabled:opacity-50"
                >
                    {loading ? 'Starting...' : 'Start Quiz'}
                </button>
            </section>
        </main>
    );
}
