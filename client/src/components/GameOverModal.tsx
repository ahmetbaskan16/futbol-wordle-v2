import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { isFenerbahce, isGalatasaray } from '@shared/gameLogic';

interface GameOverModalProps {
  isOpen: boolean;
  won: boolean;
  club: string;
  guesses: number;
  timeTaken: number;
  onPlayAgain: () => void;
  onViewStats: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  won,
  club,
  guesses,
  timeTaken,
  onPlayAgain,
  onViewStats,
}) => {
  const getTitle = () => {
    if (!won) {
      return `OYUN BİTTİ: ${club}`;
    }

    if (isFenerbahce(club)) {
      return 'EN BÜYÜK FENERBAHÇE! 💛💙';
    }

    if (isGalatasaray(club)) {
      return 'Sarı-kırmızı bir tat... 🍋';
    }

    return 'G O O O A L !';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className={`sm:max-w-md ${isFenerbahce(club) && won ? 'border-yellow-400 border-2' : ''}`}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            {getTitle()}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {won && (
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-gray-800 p-3 rounded-lg">
                <div className="text-2xl font-bold text-green-500">{guesses}</div>
                <div className="text-xs text-gray-400">DENEME</div>
              </div>
              <div className="bg-gray-800 p-3 rounded-lg">
                <div className="text-2xl font-bold text-blue-500">{formatTime(timeTaken)}</div>
                <div className="text-xs text-gray-400">ZAMAN</div>
              </div>
              <div className="bg-gray-800 p-3 rounded-lg">
                <div className="text-2xl font-bold text-yellow-500">+1</div>
                <div className="text-xs text-gray-400">SKOR</div>
              </div>
            </div>
          )}

          {!won && (
            <div className="text-center py-4">
              <p className="text-gray-300 text-lg font-semibold">{club}</p>
              <p className="text-gray-400 text-sm mt-2">Sonraki oyunda başarılı olacaksın!</p>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={onViewStats}
              variant="outline"
              className="flex-1"
            >
              İSTATİSTİKLER
            </Button>
            <Button
              onClick={onPlayAgain}
              className="flex-1 bg-white text-black hover:bg-gray-100"
            >
              TEKRAR OYNA
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
