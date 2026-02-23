import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import SoundToggle from './components/SoundToggle';
import CreateQuiz from './pages/CreateQuiz';
import GamePlay from './pages/GamePlay';
import Home from './pages/Home';
import HostLobby from './pages/HostLobby';
import JoinGame from './pages/JoinGame';
import Results from './pages/Results';

function App() {
    return (
        <Router>
            <div className="app-shell">
                <div className="arcade-grid" />
                <div className="arcade-glow arcade-glow-top" />
                <div className="arcade-glow arcade-glow-bottom" />
                <SoundToggle />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/create" element={<CreateQuiz />} />
                    <Route path="/host/:joinCode" element={<HostLobby />} />
                    <Route path="/join" element={<JoinGame />} />
                    <Route path="/play/:joinCode" element={<GamePlay />} />
                    <Route path="/results/:joinCode" element={<Results />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
