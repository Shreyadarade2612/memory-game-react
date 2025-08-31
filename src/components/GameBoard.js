import React, { useState, useEffect, useRef } from 'react';
import Card from './Card';

/*
 GameBoard responsibilities:
 - create and shuffle deck
 - handle card clicks and matching logic
 - timer start/stop
 - score tracking and reset
*/

const SYMBOLS = ['🍎','🍌','🍓','🍇','🍍','🥝','🍒','🍉'];

function createShuffledDeck() {
  // each pair has same pairId
  const pairs = SYMBOLS.map((s, idx) => ({ symbol: s, pairId: idx }));
  const doubled = [...pairs, ...pairs]; // 16 cards
  // assign unique id and shuffle
  return doubled
    .map((card, index) => ({ ...card, id: index, flipped: false, matched: false }))
    .sort(() => Math.random() - 0.5);
}

export default function GameBoard() {
  const [deck, setDeck] = useState(() => createShuffledDeck());
  const [first, setFirst] = useState(null);
  const [lock, setLock] = useState(false);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(0);
  const [matches, setMatches] = useState(0);

  const timerRef = useRef(null);

  // start timer only once (first flip)
  function startTimerOnce() {
    if (timerRef.current) return;
    timerRef.current = setInterval(() => setTime(t => t + 1), 1000);
  }
  function stopTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  useEffect(() => {
    // cleanup interval on unmount
    return () => stopTimer();
  }, []);

  useEffect(() => {
    // win condition
    if (matches === SYMBOLS.length) {
      stopTimer();
      setTimeout(() => alert(`You won! Time: ${time}s — Score: ${score}`), 150);
    }
  }, [matches, time, score]);

  function handleCardClick(cardId) {
    if (lock) return;

    setDeck(prev => {
      const clicked = prev.find(c => c.id === cardId);
      if (clicked.matched || clicked.flipped) return prev; // ignore clicks on matched or already flipped same card
      return prev.map(c => (c.id === cardId ? { ...c, flipped: true } : c));
    });

    startTimerOnce();

    // set first or check second
    const clickedCard = deck.find(c => c.id === cardId) || null;
    if (!first) {
      // set first to the freshly flipped card after state update
      setFirst({ ...clickedCard, id: cardId });
      return;
    }

    // if clicking same card as first, ignore
    if (first.id === cardId) return;

    // second card logic
    setLock(true);
    const secondCard = deck.find(c => c.id === cardId) || { ...clickedCard, id: cardId };

    setTimeout(() => {
      setDeck(prev => {
        const a = prev.find(p => p.id === first.id);
        const b = prev.find(p => p.id === secondCard.id);
        if (!a || !b) return prev;

        if (a.pairId === b.pairId) {
          // match
          setScore(s => s + 10);
          setMatches(m => m + 1);
          return prev.map(x =>
            x.pairId === a.pairId ? { ...x, matched: true, flipped: true } : x
          );
        } else {
          // not match
          setScore(s => Math.max(0, s - 2));
          return prev.map(x =>
            x.id === a.id || x.id === b.id ? { ...x, flipped: false } : x
          );
        }
      });

      setFirst(null);
      setLock(false);
    }, 700);
  }

  function resetGame() {
    stopTimer();
    setDeck(createShuffledDeck());
    setFirst(null);
    setLock(false);
    setScore(0);
    setTime(0);
    setMatches(0);
  }

  return (
    <div className="game-wrap">
      <div className="controls">
        <div>⏱ Time: <strong>{time}</strong>s</div>
        <div>⭐ Score: <strong>{score}</strong></div>
        <button onClick={resetGame} className="reset-btn">Reset</button>
      </div>

      <div className="board">
        {deck.map(card => (
          <Card
            key={card.id}
            card={card}
            onClick={() => handleCardClick(card.id)}
          />
        ))}
      </div>
    </div>
  );
}
