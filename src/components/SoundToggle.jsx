import { useEffect, useState } from 'react';
import { initAudio, isSoundEnabled, playClickSound, setSoundEnabled } from '../sounds';

export default function SoundToggle() {
    const [enabled, setEnabled] = useState(isSoundEnabled());

    useEffect(() => {
        setEnabled(isSoundEnabled());
    }, []);

    const handleToggle = () => {
        initAudio();
        const next = !enabled;
        setSoundEnabled(next);
        setEnabled(next);
        if (next) {
            playClickSound();
        }
    };

    return (
        <button
            type="button"
            onClick={handleToggle}
            className="fixed right-4 top-4 z-50 rounded-full border border-neon-secondary/50 bg-panel/90 px-4 py-2 text-xs font-semibold tracking-wide text-neon-secondary transition hover:border-neon-secondary hover:text-white"
        >
            {enabled ? '🔊 Sound On' : '🔇 Sound Off'}
        </button>
    );
}
