import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

interface LocalStats {
  played: number;
  wins: number;
  streak: number;
  maxStreak: number;
  bestRuns: Array<{ guesses: number; time: number; club: string }>;
  totalScore: number;
}

interface LeaderboardEntry {
  username: string;
  totalScore: number;
  id?: number;
}

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  localStats: LocalStats;
  leaderboard: LeaderboardEntry[];
  currentUsername?: string;
  isLoading?: boolean;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  localStats,
  leaderboard,
  currentUsername,
  isLoading = false,
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const winRate = localStats.played > 0 
    ? Math.round((localStats.wins / localStats.played) * 100)
    : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">İSTATİSTİKLER</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="personal" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="personal">KİŞİSEL</TabsTrigger>
            <TabsTrigger value="global">GLOBAL</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="flex-1 overflow-hidden flex flex-col">
            <div className="grid grid-cols-4 gap-2 mb-4">
              <div className="bg-gray-800 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-white">{localStats.played}</div>
                <div className="text-xs text-gray-400">OYNANAN</div>
              </div>
              <div className="bg-gray-800 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-green-500">{winRate}%</div>
                <div className="text-xs text-gray-400">BAŞARI</div>
              </div>
              <div className="bg-gray-800 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-blue-500">{localStats.streak}</div>
                <div className="text-xs text-gray-400">SERİ</div>
              </div>
              <div className="bg-gray-800 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-yellow-500">{localStats.maxStreak}</div>
                <div className="text-xs text-gray-400">EN İYİ SERİ</div>
              </div>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">
              <h3 className="text-sm font-bold text-gray-300 mb-2">EN İYİ KOŞULAR</h3>
              <ScrollArea className="flex-1">
                <div className="space-y-2 pr-4">
                  {localStats.bestRuns.length > 0 ? (
                    localStats.bestRuns.map((run, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center bg-gray-800 p-2 rounded text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-yellow-500">#{idx + 1}</span>
                          <span className="text-white">{run.club}</span>
                        </div>
                        <div className="flex gap-3 text-xs text-gray-400">
                          <span>{run.guesses} deneme</span>
                          <span>{formatTime(run.time)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-500 text-xs py-4">Henüz galibiyet yok</p>
                  )}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          <TabsContent value="global" className="flex-1 overflow-hidden flex flex-col">
            <ScrollArea className="flex-1">
              <div className="space-y-2 pr-4">
                {isLoading ? (
                  <p className="text-center text-gray-400 text-sm py-4">Yükleniyor...</p>
                ) : leaderboard.length > 0 ? (
                  leaderboard.map((entry, idx) => (
                    <div
                      key={idx}
                      className={`flex justify-between items-center p-2 rounded text-sm ${
                        currentUsername && entry.username.toLowerCase() === currentUsername.toLowerCase()
                          ? 'bg-green-900 border border-green-500'
                          : 'bg-gray-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-yellow-500 w-6">{idx + 1}</span>
                        <span className="text-white">{entry.username}</span>
                      </div>
                      <span className="font-bold text-white">{entry.totalScore}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-500 text-xs py-4">Henüz skor yok</p>
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
