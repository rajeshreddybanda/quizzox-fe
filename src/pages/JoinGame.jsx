import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AvatarPicker from '../components/AvatarPicker';
import socket from '../socket';
import { AVATARS, DEFAULT_POWERUPS } from '../constants/game';
import { initAudio, playClickSound } from '../sounds';

export default function JoinGame() {
    const navigate = useNavigate();

    const [nickname, setNickname] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const [avatar, setAvatar] = useState(AVATARS[0]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleJoin = async (event) => {
        event.preventDefault();
        setError('');

        const safeName = nickname.trim();
        const safeCode = joinCode.trim().toUpperCase();

        if (!safeName) {
            setError('Nickname is required.');
            return;
        }

        if (!/^[A-Z0-9]{6,8}$/.test(safeCode)) {
            setError('Use a valid 6-8 character quiz code.');
            return;
        }

        initAudio();
        playClickSound();
        setLoading(true);

        try {
            const quizRes = await fetch(`/api/quiz/${safeCode}`);
            const quizData = await quizRes.json();
            if (!quizRes.ok) {
                throw new Error(quizData.error || 'Quiz not found');
            }

            if (!socket.connected) {
                socket.connect();
            }

            socket.emit('join-game', { joinCode: safeCode, playerName: safeName, avatar }, (response) => {
                if (response?.error) {
                    setError(response.error);
                    setLoading(false);
                    return;
                }

                sessionStorage.setItem('playerName', safeName);
                sessionStorage.setItem('playerAvatar', avatar);
                sessionStorage.setItem('joinCode', safeCode);
                sessionStorage.setItem('powerUps', JSON.stringify(response?.player?.powerUps || DEFAULT_POWERUPS));

                navigate(`/play/${safeCode}?role=player`);
            });
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    return (
        <main className="page-center px-4 py-8">
            <section className="w-full max-w-xl rounded-3xl border border-white/10 bg-panel/85 p-6">
                <h1 className="text-center font-display text-4xl font-black text-neon-secondary">Join Quizzox</h1>
                <p className="mt-2 text-center text-sm text-white/65">Enter code, pick avatar, and jump in.</p>

                <form onSubmit={handleJoin} className="mt-6 space-y-4">
                    <div>
                        <label className="field-label">Nickname</label>
                        <input
                            value={nickname}
                            onChange={(event) => setNickname(event.target.value.slice(0, 20))}
                            className="neon-input mt-2"
                            placeholder="Player Name"
                            autoFocus
                        />
                    </div>

                    <div>
                        <label className="field-label">Quiz Code</label>
                        <input
                            value={joinCode}
                            onChange={(event) => setJoinCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))}
                            className="neon-input mt-2 text-center font-display text-3xl tracking-[0.3em]"
                            placeholder="A1B2C3"
                        />
                    </div>

                    <AvatarPicker value={avatar} onChange={setAvatar} />

                    {error && <p className="rounded-xl border border-danger/60 bg-danger/20 px-4 py-2 text-sm text-danger">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-2xl border border-neon-secondary/60 bg-neon-secondary/20 px-4 py-4 text-lg font-semibold text-white transition hover:bg-neon-secondary/30 disabled:opacity-50"
                    >
                        {loading ? 'Joining...' : 'Join Game'}
                    </button>
                </form>
            </section>
        </main>
    );
}
