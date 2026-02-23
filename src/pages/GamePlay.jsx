import { useEffect, useMemo, useRef, useState } from 'react';
import Confetti from 'react-confetti';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import HostControls from '../components/HostControls';
import Leaderboard from '../components/Leaderboard';
import PowerUpBar from '../components/PowerUpBar';
import Timer from '../components/Timer';
import socket from '../socket';
import { DEFAULT_POWERUPS } from '../constants/game';
import {
    initAudio,
    playClickSound,
    playCorrectSound,
    playCountdownBeep,
    playGoSound,
    playNewQuestionSound,
    playStreakSound,
    playTickSound,
    playUrgentTickSound,
    playWrongSound,
    startBackgroundMusic,
    stopBackgroundMusic,
} from '../sounds';

export default function GamePlay() {
    const { joinCode } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const role = searchParams.get('role') || 'player';

    const playerName = sessionStorage.getItem('playerName') || '';

    const [phase, setPhase] = useState('waiting');
    const [countdown, setCountdown] = useState(3);

    const [questionIndex, setQuestionIndex] = useState(0);
    const [totalQuestions, setTotalQuestions] = useState(0);
    const [question, setQuestion] = useState(null);

    const [deadlineMs, setDeadlineMs] = useState(null);
    const [pausedRemainingMs, setPausedRemainingMs] = useState(0);
    const [now, setNow] = useState(Date.now());

    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [answerResult, setAnswerResult] = useState(null);
    const [correctIndex, setCorrectIndex] = useState(null);
    const [removedOptions, setRemovedOptions] = useState([]);

    const [leaderboard, setLeaderboard] = useState([]);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [intermissionDeadlineMs, setIntermissionDeadlineMs] = useState(null);
    const [intermissionDurationMs, setIntermissionDurationMs] = useState(3000);
    const [statusText, setStatusText] = useState('Waiting for host...');
    const [controlBusy, setControlBusy] = useState(false);

    const [showConfetti, setShowConfetti] = useState(false);
    const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

    const [powerUps, setPowerUps] = useState(() => {
        try {
            const raw = sessionStorage.getItem('powerUps');
            return raw ? JSON.parse(raw) : DEFAULT_POWERUPS;
        } catch {
            return DEFAULT_POWERUPS;
        }
    });
    const [activePowerups, setActivePowerups] = useState({ timeBoost: false, doubleScore: false });

    const countdownIntervalRef = useRef(null);
    const lastTickRef = useRef(null);

    const timeLeft = useMemo(() => {
        if (phase === 'question' && deadlineMs) {
            return Math.max(0, (deadlineMs - now) / 1000);
        }
        if (phase === 'paused') {
            return pausedRemainingMs / 1000;
        }
        return 0;
    }, [deadlineMs, now, pausedRemainingMs, phase]);

    const intermissionRemainingMs = useMemo(() => {
        if (phase !== 'intermission' || !intermissionDeadlineMs) return 0;
        return Math.max(0, intermissionDeadlineMs - now);
    }, [phase, intermissionDeadlineMs, now]);

    const nextQuestionSeconds = Math.ceil(intermissionRemainingMs / 1000);
    const intermissionProgress = intermissionDurationMs > 0
        ? Math.max(0, (intermissionRemainingMs / intermissionDurationMs) * 100)
        : 0;

    useEffect(() => {
        if (!['question', 'intermission'].includes(phase)) return undefined;

        const id = window.setInterval(() => setNow(Date.now()), 120);
        return () => window.clearInterval(id);
    }, [phase]);

    useEffect(() => {
        if (phase !== 'question') return;

        const sec = Math.ceil(timeLeft);
        if (sec === lastTickRef.current) return;
        lastTickRef.current = sec;

        if (sec <= 0) return;
        if (sec <= 5) {
            playUrgentTickSound();
        } else {
            playTickSound();
        }
    }, [phase, timeLeft]);

    useEffect(() => {
        const onResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    useEffect(() => {
        initAudio();

        if (!socket.connected) {
            socket.connect();
        }

        if (role === 'host') {
            socket.emit('create-game', { joinCode }, () => {});
        }

        socket.on('game-starting', ({ countdownMs = 3000, totalQuestions: total }) => {
            const startCount = Math.ceil(countdownMs / 1000);
            setTotalQuestions(total || 0);
            setPhase('countdown');
            setCountdown(startCount);
            setStatusText('Match starting...');
            startBackgroundMusic();

            if (countdownIntervalRef.current) {
                clearInterval(countdownIntervalRef.current);
            }

            let current = startCount;
            playCountdownBeep();

            countdownIntervalRef.current = setInterval(() => {
                current -= 1;
                if (current <= 0) {
                    clearInterval(countdownIntervalRef.current);
                    countdownIntervalRef.current = null;
                    setCountdown(0);
                    playGoSound();
                    return;
                }

                setCountdown(current);
                playCountdownBeep();
            }, 1000);
        });

        socket.on('question-started', ({ questionIndex: qIndex, totalQuestions: total, question: payload, timeLimitMs, startedAt }) => {
            if (countdownIntervalRef.current) {
                clearInterval(countdownIntervalRef.current);
                countdownIntervalRef.current = null;
            }

            setPhase('question');
            setQuestionIndex(qIndex);
            setTotalQuestions(total);
            setQuestion(payload);
            setDeadlineMs(startedAt + timeLimitMs);
            setPausedRemainingMs(0);
            setSelectedAnswer(null);
            setAnswerResult(null);
            setCorrectIndex(null);
            setRemovedOptions([]);
            setActivePowerups({ timeBoost: false, doubleScore: false });
            setIntermissionDeadlineMs(null);
            setStatusText('Answer before the clock runs out.');
            lastTickRef.current = null;
            playNewQuestionSound();
        });

        socket.on('powerup-applied', ({ type, remaining, payload }) => {
            setPowerUps((prev) => ({ ...prev, [type]: remaining }));

            if (type === 'removeOption') {
                setRemovedOptions(payload?.removeIndices || []);
            }

            if (type === 'timeBoost') {
                setActivePowerups((prev) => ({ ...prev, timeBoost: true }));
            }

            if (type === 'doubleScore') {
                setActivePowerups((prev) => ({ ...prev, doubleScore: true }));
            }
        });

        socket.on('answer-result', (payload) => {
            setAnswerResult(payload);
            setScore(payload.totalScore);
            setStreak(payload.streak);

            if (payload.isCorrect) {
                playCorrectSound();
                if (payload.streak >= 2) {
                    playStreakSound(payload.streak);
                }
                setShowConfetti(true);
                window.setTimeout(() => setShowConfetti(false), 1400);
            } else {
                playWrongSound();
            }
        });

        socket.on('game-paused', ({ remainingMs, reason }) => {
            setPhase('paused');
            setPausedRemainingMs(remainingMs || 0);
            setDeadlineMs(null);
            setIntermissionDeadlineMs(null);
            setStatusText(reason === 'host_disconnected' ? 'Host disconnected. Waiting to resume...' : 'Game paused by host.');
        });

        socket.on('game-resumed', ({ remainingMs, resumedAt }) => {
            setPhase('question');
            setPausedRemainingMs(0);
            setDeadlineMs(resumedAt + remainingMs);
            setStatusText('Quiz resumed.');
        });

        socket.on('question-ended', ({ correctIndex: correct, leaderboard: board, nextQuestionInMs = 3000 }) => {
            setPhase('intermission');
            setCorrectIndex(correct);
            setLeaderboard(board || []);
            setDeadlineMs(null);
            setPausedRemainingMs(0);
            setIntermissionDurationMs(nextQuestionInMs);
            setIntermissionDeadlineMs(Date.now() + nextQuestionInMs);
            setStatusText('Question complete. Next question starts in 3 seconds.');
        });

        socket.on('leaderboard-update', ({ leaderboard: board }) => {
            setLeaderboard(board || []);
        });

        socket.on('game-over', () => {
            stopBackgroundMusic();
            navigate(`/results/${joinCode}`);
        });

        return () => {
            if (countdownIntervalRef.current) {
                clearInterval(countdownIntervalRef.current);
            }
            stopBackgroundMusic();
            socket.off('game-starting');
            socket.off('question-started');
            socket.off('powerup-applied');
            socket.off('answer-result');
            socket.off('game-paused');
            socket.off('game-resumed');
            socket.off('question-ended');
            socket.off('leaderboard-update');
            socket.off('game-over');
        };
    }, [joinCode, navigate]);

    const usePowerup = (type) => {
        if (role !== 'player' || phase !== 'question' || selectedAnswer !== null) return;

        socket.emit('use-powerup', { joinCode, type, questionIndex }, (response) => {
            if (response?.error) {
                setStatusText(response.error);
            }
        });
    };

    const submitAnswer = (optionIndex) => {
        if (role !== 'player') return;
        if (phase !== 'question') return;
        if (selectedAnswer !== null) return;
        if (removedOptions.includes(optionIndex)) return;

        setSelectedAnswer(optionIndex);

        socket.emit('submit-answer', {
            joinCode,
            questionIndex,
            selectedIndex: optionIndex,
        }, (response) => {
            if (response?.error) {
                setStatusText(response.error);
            }
        });
    };

    const handleHostAction = (eventName) => {
        setControlBusy(true);
        initAudio();
        playClickSound();

        socket.emit(eventName, { joinCode }, (response) => {
            if (response?.error) {
                setStatusText(response.error);
            }
            setControlBusy(false);
        });
    };

    const optionClass = (optionIndex) => {
        const isSelected = selectedAnswer === optionIndex;
        const isCorrect = correctIndex === optionIndex;
        const isWrongSelection = isSelected && answerResult && !answerResult.isCorrect;
        const removed = removedOptions.includes(optionIndex);

        if (isCorrect) return 'option-btn option-correct';
        if (isWrongSelection) return 'option-btn option-wrong';
        if (removed && selectedAnswer === null) return 'option-btn option-removed';
        if (isSelected) return 'option-btn option-selected';
        return 'option-btn';
    };

    if (phase === 'countdown') {
        return (
            <main className="page-center px-4">
                <div className="rounded-3xl border border-neon-primary/50 bg-panel p-14 text-center shadow-neon">
                    <p className="text-sm uppercase tracking-[0.26em] text-white/60">Game starts in</p>
                    <p className="mt-2 font-display text-8xl font-black text-neon-primary neon-text">{countdown}</p>
                </div>
            </main>
        );
    }

    return (
        <main className="page-wrap px-4 py-6">
            {showConfetti && role === 'player' && (
                <Confetti
                    width={windowSize.width}
                    height={windowSize.height}
                    numberOfPieces={180}
                    recycle={false}
                    colors={['#7C3AED', '#22D3EE', '#22C55E', '#EAB308']}
                />
            )}

            <section className="mx-auto w-full max-w-6xl">
                <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
                    <div className="neon-card p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                                Question {Math.min(questionIndex + 1, totalQuestions || 1)} / {totalQuestions || 1}
                            </p>
                            <div className="flex items-center gap-2">
                                {role === 'player' && (
                                    <span className="rounded-lg border border-neon-secondary/50 bg-neon-secondary/15 px-3 py-1 text-sm font-semibold text-neon-secondary">
                                        Score: {score.toLocaleString()}
                                    </span>
                                )}
                                {role === 'player' && streak > 0 && (
                                    <span className="rounded-lg border border-success/50 bg-success/20 px-3 py-1 text-sm font-semibold text-success">
                                        Combo x{streak + 1}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="mt-4 flex justify-center">
                            <Timer timeLeft={timeLeft} paused={phase === 'paused'} totalTime={15} />
                        </div>

                        {question ? (
                            <>
                                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
                                    <h2 className="text-xl font-semibold text-white">{question.questionText}</h2>
                                </div>

                                <div className="mt-4 grid gap-3">
                                    {question.options.map((optionText, optionIndex) => (
                                        <button
                                            key={`option-${optionIndex}`}
                                            type="button"
                                            disabled={
                                                role !== 'player'
                                                || phase !== 'question'
                                                || selectedAnswer !== null
                                                || removedOptions.includes(optionIndex)
                                            }
                                            onClick={() => submitAnswer(optionIndex)}
                                            className={optionClass(optionIndex)}
                                        >
                                            <span className="option-label">{String.fromCharCode(65 + optionIndex)}</span>
                                            <span>{optionText}</span>
                                        </button>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-white/70">
                                {phase === 'waiting' ? 'Waiting for host to start...' : 'Preparing question...'}
                            </div>
                        )}

                        {role === 'player' && phase === 'question' && (
                            <div className="mt-5">
                                <PowerUpBar
                                    powerUps={powerUps}
                                    disabled={selectedAnswer !== null}
                                    onUse={usePowerup}
                                />
                                <div className="mt-2 flex flex-wrap gap-2 text-xs text-white/70">
                                    {activePowerups.timeBoost && <span className="rounded-md bg-neon-secondary/20 px-2 py-1">Time Boost Active</span>}
                                    {activePowerups.doubleScore && <span className="rounded-md bg-neon-primary/20 px-2 py-1">Double Score Active</span>}
                                </div>
                            </div>
                        )}

                        {role === 'host' && (
                            <HostControls
                                phase={phase}
                                disabled={controlBusy}
                                onPause={() => handleHostAction('pause-game')}
                                onResume={() => handleHostAction('resume-game')}
                            />
                        )}

                        {phase === 'intermission' && (
                            <div className="mt-5 rounded-2xl border border-neon-secondary/40 bg-neon-secondary/10 p-4">
                                <p className="text-sm font-semibold text-neon-secondary">Your next question is coming...</p>
                                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                                    <div
                                        className="h-full bg-neon-secondary transition-[width] duration-100 ease-linear"
                                        style={{ width: `${intermissionProgress}%` }}
                                    />
                                </div>
                                <p className="mt-2 text-xs text-white/75">
                                    Starting in {Math.max(0, nextQuestionSeconds)}s
                                </p>
                            </div>
                        )}

                        {answerResult && role === 'player' && (
                            <div className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
                                answerResult.isCorrect
                                    ? 'border-success/60 bg-success/15 text-success'
                                    : 'border-danger/60 bg-danger/15 text-danger'
                            }`}>
                                <p className="font-semibold">
                                    {answerResult.isCorrect ? 'Correct answer!' : 'Wrong answer'}
                                </p>
                                <p className="mt-1 text-white/80">
                                    +{answerResult.points} pts
                                    {answerResult.doubleScoreApplied ? ' (Double Score used)' : ' (Max 100 if answered in <4s)'}
                                </p>
                            </div>
                        )}

                        <p className="mt-4 text-sm text-white/70">{statusText}</p>
                    </div>

                    <aside className="neon-card p-5">
                        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-neon-secondary">Live Leaderboard</h3>
                        <div className="mt-4">
                            <Leaderboard players={leaderboard} highlightName={playerName} />
                            {!leaderboard.length && <p className="text-sm text-white/60">Leaderboard updates after each question.</p>}
                        </div>
                    </aside>
                </div>
            </section>
        </main>
    );
}
