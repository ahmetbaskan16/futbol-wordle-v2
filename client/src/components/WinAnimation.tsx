import React, { useEffect, useState } from 'react';
import { isFenerbahce, isGalatasaray } from '@shared/gameLogic';

interface WinAnimationProps {
  club: string;
  isVisible: boolean;
}

export const WinAnimation: React.FC<WinAnimationProps> = ({ club, isVisible }) => {
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; delay: number }>>([]);

  useEffect(() => {
    if (isVisible) {
      // Confetti oluştur
      const particles = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
      }));
      setConfetti(particles);
    }
  }, [isVisible]);

  const isFener = isFenerbahce(club);
  const isGala = isGalatasaray(club);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Fenerbahçe özel efekt */}
      {isFener && (
        <div className="absolute inset-0 animate-fenerbahce-glow">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl font-bold text-yellow-400 animate-bounce opacity-80">
              🟡
            </div>
          </div>
        </div>
      )}

      {/* Galatasaray özel efekt */}
      {isGala && (
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-red-900/20 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl font-bold text-red-500 animate-bounce opacity-80">
              🔴
            </div>
          </div>
        </div>
      )}

      {/* Confetti */}
      {confetti.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-2 h-2 animate-pop"
          style={{
            left: `${particle.left}%`,
            top: '-10px',
            backgroundColor: isFener ? '#FDD015' : isGala ? '#DC143C' : '#4ADE80',
            animation: `fall 2s ease-in forwards`,
            animationDelay: `${particle.delay}s`,
          }}
        />
      ))}

      <style>{`
        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
