import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { initAudio, playClickSound } from '../sounds';

function blankQuestion() {
    return {
        questionText: '',
        options: ['', '', '', ''],
        correctIndex: 0,
    };
}

export default function CreateQuiz() {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [hostName, setHostName] = useState('');
    const [questions, setQuestions] = useState([blankQuestion()]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const canSubmit = useMemo(() => {
        if (!title.trim() || !hostName.trim()) return false;
        return questions.every(
            (question) => question.questionText.trim() && question.options.every((option) => option.trim())
        );
    }, [hostName, questions, title]);

    const updateQuestion = (index, patch) => {
        setQuestions((prev) => prev.map((question, i) => (i === index ? { ...question, ...patch } : question)));
    };

    const updateOption = (qIndex, oIndex, value) => {
        setQuestions((prev) => prev.map((question, i) => {
            if (i !== qIndex) return question;
            const options = [...question.options];
            options[oIndex] = value;
            return { ...question, options };
        }));
    };

    const addQuestion = () => {
        initAudio();
        playClickSound();
        setQuestions((prev) => [...prev, blankQuestion()]);
    };

    const removeQuestion = (index) => {
        if (questions.length <= 1) return;
        initAudio();
        playClickSound();
        setQuestions((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (!canSubmit) {
            setError('Fill all fields before creating the quiz.');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/api/quiz', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, hostName, questions }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Failed to create quiz');
            }

            navigate(`/host/${data.joinCode}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="page-wrap px-4 py-8">
            <section className="mx-auto w-full max-w-3xl">
                <h1 className="text-center font-display text-4xl font-black text-neon-primary">Create Quizzox Match</h1>
                <p className="mt-2 text-center text-sm text-white/65">Every question runs on a strict 15-second timer.</p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    <div className="neon-card p-5">
                        <label className="field-label">Quiz Title</label>
                        <input
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            className="neon-input mt-2"
                            placeholder="Friday Trivia Night"
                        />

                        <label className="field-label mt-4 block">Host Nickname</label>
                        <input
                            value={hostName}
                            onChange={(event) => setHostName(event.target.value)}
                            className="neon-input mt-2"
                            placeholder="GameMaster"
                        />
                    </div>

                    {questions.map((question, qIndex) => (
                        <motion.div key={`q-${qIndex}`} className="neon-card p-5" layout>
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-neon-secondary">Question {qIndex + 1}</h2>
                                {questions.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeQuestion(qIndex)}
                                        className="rounded-lg border border-danger/50 bg-danger/20 px-3 py-1 text-xs font-semibold text-danger"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>

                            <input
                                value={question.questionText}
                                onChange={(event) => updateQuestion(qIndex, { questionText: event.target.value })}
                                className="neon-input mt-3"
                                placeholder="Question text"
                            />

                            <div className="mt-4 space-y-2">
                                {question.options.map((option, oIndex) => {
                                    const selected = question.correctIndex === oIndex;
                                    return (
                                        <div key={`q-${qIndex}-o-${oIndex}`} className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => updateQuestion(qIndex, { correctIndex: oIndex })}
                                                className={`flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-black ${
                                                    selected
                                                        ? 'border-success/70 bg-success/25 text-success'
                                                        : 'border-white/20 bg-white/5 text-white/70'
                                                }`}
                                            >
                                                {selected ? '✓' : String.fromCharCode(65 + oIndex)}
                                            </button>
                                            <input
                                                value={option}
                                                onChange={(event) => updateOption(qIndex, oIndex, event.target.value)}
                                                className="neon-input"
                                                placeholder={`Option ${oIndex + 1}`}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ))}

                    <button
                        type="button"
                        onClick={addQuestion}
                        className="w-full rounded-2xl border border-neon-secondary/50 bg-neon-secondary/10 px-4 py-3 font-semibold text-neon-secondary transition hover:bg-neon-secondary/20"
                    >
                        + Add Question
                    </button>

                    {error && <p className="rounded-xl border border-danger/60 bg-danger/20 px-4 py-2 text-sm text-danger">{error}</p>}

                    <button
                        type="submit"
                        disabled={!canSubmit || loading}
                        className="w-full rounded-2xl border border-neon-primary/60 bg-neon-primary/25 px-4 py-4 text-lg font-semibold text-white transition hover:bg-neon-primary/35 disabled:opacity-50"
                    >
                        {loading ? 'Creating...' : 'Create Quiz'}
                    </button>
                </form>
            </section>
        </main>
    );
}
