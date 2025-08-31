import React from 'react';

export default function Card({ card, onClick }) {
  // card.flipped or card.matched -> show symbol, else show back
  const content = card.flipped || card.matched ? card.symbol : '❓';
  const className = 'card' + (card.matched ? ' matched' : '');

  return (
    <div className={className} onClick={onClick}>
      <div className="face">{content}</div>
    </div>
  );
}
