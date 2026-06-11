import React from 'react';
import { cn } from '@/lib/utils';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
];

interface KeyboardProps {
  onKeyPress: (key: string) => void;
  keyStates: Record<string, 'correct' | 'present' | 'absent' | null>;
  disabled?: boolean;
}

export const Keyboard: React.FC<KeyboardProps> = ({
  onKeyPress,
  keyStates,
  disabled = false,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const key = e.key.toUpperCase();
    if (/^[A-Z]$/.test(key) || key === 'ENTER' || key === 'BACKSPACE') {
      onKeyPress(key);
    }
  };

  const handleClick = (key: string) => {
    if (disabled) return;
    onKeyPress(key);
  };

  const getKeyDisplay = (key: string) => {
    if (key === 'ENTER') return 'ENTER';
    if (key === 'BACKSPACE') return '⌫';
    return key;
  };

  return (
    <div className="flex flex-col gap-2 w-full max-w-2xl mx-auto">
      {KEYBOARD_ROWS.map((row, rowIdx) => (
        <div
          key={rowIdx}
          className="flex justify-center gap-1"
        >
          {row.map((key) => {
            const state = keyStates[key];
            const isLarge = key === 'ENTER' || key === 'BACKSPACE';

            return (
              <button
                key={key}
                onClick={() => handleClick(key)}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                className={cn(
                  'py-3 px-2 rounded-lg font-bold text-sm',
                  'transition-all duration-200 active:scale-95',
                  'border border-gray-600',
                  isLarge && 'flex-1',
                  !isLarge && 'flex-1 max-w-12',
                  state === 'correct' && 'bg-green-500 border-green-500 text-black',
                  state === 'present' && 'bg-yellow-500 border-yellow-500 text-black',
                  state === 'absent' && 'bg-gray-700 border-gray-700 text-gray-400',
                  !state && 'bg-gray-800 text-white hover:bg-gray-700',
                  disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {getKeyDisplay(key)}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};
