import React from 'react';
import { cn } from '@/lib/utils';

interface GameBoardProps {
  targetWord: string;
  guesses: (string | null)[][];
  tileStates: Record<string, 'correct' | 'present' | 'absent' | null>;
  currentRow: number;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  targetWord,
  guesses,
  tileStates,
  currentRow,
}) => {
  const targetChars = targetWord.split('');
  const attempts = guesses.length;

  return (
    <div className="flex flex-col gap-2">
      {guesses.map((rowGuess, rowIdx) => (
        <div key={rowIdx} className="flex gap-2 justify-center">
          {targetChars.map((char, charIdx) => {
            const isSpace = char === ' ' || char === '-';
            const tileId = `tile-${rowIdx}-${charIdx}`;
            const state = tileStates[tileId];
            const guessChar = rowGuess[charIdx] || '';
            const isActive = rowIdx === currentRow;

            if (isSpace) {
              return (
                <div
                  key={charIdx}
                  className="w-3 h-14 flex-shrink-0"
                />
              );
            }

            return (
              <div
                key={charIdx}
                id={tileId}
                className={cn(
                  'w-14 h-14 flex items-center justify-center',
                  'border-2 rounded-lg font-bold text-xl',
                  'transition-all duration-300',
                  isActive && guessChar && 'scale-110',
                  state === 'correct' && 'bg-green-500 border-green-500 text-black animate-flip',
                  state === 'present' && 'bg-yellow-500 border-yellow-500 text-black animate-flip',
                  state === 'absent' && 'bg-gray-600 border-gray-600 text-white opacity-60 animate-flip',
                  !state && 'bg-gray-800 border-gray-600 text-white'
                )}
              >
                {guessChar.toUpperCase()}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
