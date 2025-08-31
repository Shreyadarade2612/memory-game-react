import React from 'react';
import GameBoard from './components/GameBoard';

export default function App() {
  return (
    <div className="app-root">
      <header>
        <h1>Memory Game</h1>
        <p>Match pairs, beat the timer, and get the highest score!</p>
      </header>

      <main>
        <GameBoard />
      </main>

      <footer>
        <small>Built with React • HTML • CSS • JavaScript</small>
      </footer>
    </div>
  );
}
