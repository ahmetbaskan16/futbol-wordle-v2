import React, { useState, useEffect, useCallback } from 'react';
import { GameBoard } from '@/components/GameBoard';
import { Keyboard } from '@/components/Keyboard';
import { UsernameModal } from '@/components/UsernameModal';
import { GameOverModal } from '@/components/GameOverModal';
import { StatsModal } from '@/components/StatsModal';
import { WinAnimation } from '@/components/WinAnimation';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import {
  CLUBS,
  ATTEMPTS,
  normalize,
  getLettersOnly,
  selectRandomClub,
  checkGuess,
  isFenerbahce,
  isGalatasaray,
} from '@shared/gameLogic';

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

export default function Game() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [username, setUsername] = useState('');
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [showGameOverModal, setShowGameOverModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);

  // Oyun durumu
  const [targetClub, setTargetClub] = useState('');
  const [targetWord, setTargetWord] = useState('');
  const [targetLettersOnly, setTargetLettersOnly] = useState('');
  const [currentRow, setCurrentRow] = useState(0);
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  const [guesses, setGuesses] = useState<(string | null)[][]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [tileStates, setTileStates] = useState<Record<string, 'correct' | 'present' | 'absent' | null>>({});
  const [keyStates, setKeyStates] = useState<Record<string, 'correct' | 'present' | 'absent' | null>>({});

  // İstatistikler
  const [localStats, setLocalStats] = useState<LocalStats>({
    played: 0,
    wins: 0,
    streak: 0,
    maxStreak: 0,
    bestRuns: [],
    totalScore: 0,
  });
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(false);

  // tRPC mutations
  const submitResultMutation = trpc.game.submitResult.useMutation();
  const getLeaderboardQuery = trpc.game.getLeaderboard.useQuery({ limit: 100 });

  // localStorage'dan verileri yükle
  useEffect(() => {
    const savedUsername = localStorage.getItem('futbol_wordle_username');
    const savedStats = localStorage.getItem('futbol_wordle_stats');

    if (savedUsername) {
      setUsername(savedUsername);
    } else if (isAuthenticated && !authLoading) {
      setShowUsernameModal(true);
    }

    if (savedStats) {
      try {
        setLocalStats(JSON.parse(savedStats));
      } catch (e) {
        console.error('Failed to parse stats:', e);
      }
    }
  }, [isAuthenticated, authLoading]);

  // Oyunu başlat
  useEffect(() => {
    if (username && !gameOver) {
      initializeGame();
    }
  }, [username]);

  const initializeGame = useCallback(() => {
    const club = selectRandomClub();
    const normalized = normalize(club);
    const lettersOnly = getLettersOnly(normalized);

    setTargetClub(club);
    setTargetWord(normalized);
    setTargetLettersOnly(lettersOnly);
    setCurrentRow(0);
    setCurrentLetterIndex(0);
    setGameOver(false);
    setGameWon(false);
    setStartTime(Date.now());
    setTileStates({});
    setKeyStates({});

    // Oyun tahtasını oluştur (sadece harfler için)
    const newGuesses = Array.from({ length: ATTEMPTS }, () =>
      Array(lettersOnly.length).fill(null)
    );
    setGuesses(newGuesses);
  }, []);

  const saveStats = useCallback((stats: LocalStats) => {
    localStorage.setItem('futbol_wordle_stats', JSON.stringify(stats));
    setLocalStats(stats);
  }, []);

  const handleKeyPress = useCallback(
    (key: string) => {
      if (gameOver) return;

      if (key === 'ENTER') {
        handleSubmitGuess();
      } else if (key === 'BACKSPACE' || key === 'DELETE') {
        if (currentLetterIndex > 0) {
          const newGuesses = [...guesses];
          newGuesses[currentRow][currentLetterIndex - 1] = null;
          setGuesses(newGuesses);
          setCurrentLetterIndex(currentLetterIndex - 1);
        }
      } else if (/^[A-Z]$/.test(key)) {
        if (currentLetterIndex < targetLettersOnly.length) {
          const newGuesses = [...guesses];
          newGuesses[currentRow][currentLetterIndex] = key;
          setGuesses(newGuesses);
          setCurrentLetterIndex(currentLetterIndex + 1);
        }
      }
    },
    [gameOver, targetLettersOnly, currentRow, currentLetterIndex, guesses]
  );

  const handleSubmitGuess = useCallback(() => {
    if (gameOver) return;

    const currentGuess = guesses[currentRow].filter(g => g !== null).join('');

    if (currentGuess.length !== targetLettersOnly.length) {
      // Toast göster: "YETERSİZ HARF"
      return;
    }

    const result = checkGuess(currentGuess, targetLettersOnly);
    const newTileStates = { ...tileStates };
    const newKeyStates = { ...keyStates };

    // Tile'ları güncelle
    guesses[currentRow].forEach((char, idx) => {
      if (char) {
        const tileId = `tile-${currentRow}-${idx}`;
        if (result.correct.includes(char)) {
          newTileStates[tileId] = 'correct';
          newKeyStates[char] = 'correct';
        } else if (result.present.includes(char)) {
          newTileStates[tileId] = 'present';
          if (newKeyStates[char] !== 'correct') {
            newKeyStates[char] = 'present';
          }
        } else {
          newTileStates[tileId] = 'absent';
          if (!newKeyStates[char]) {
            newKeyStates[char] = 'absent';
          }
        }
      }
    });

    setTileStates(newTileStates);
    setKeyStates(newKeyStates);

    const isWin = currentGuess === targetLettersOnly;
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    if (isWin) {
      // Kazanış
      setGameWon(true);
      setGameOver(true);

      // İstatistikleri güncelle
      const newStats = { ...localStats };
      newStats.played += 1;
      newStats.wins += 1;
      newStats.streak += 1;
      newStats.totalScore += 1;
      if (newStats.streak > newStats.maxStreak) {
        newStats.maxStreak = newStats.streak;
      }
      newStats.bestRuns.push({
        guesses: currentRow + 1,
        time: timeTaken,
        club: targetClub,
      });
      newStats.bestRuns.sort((a, b) => a.guesses - b.guesses || a.time - b.time);
      newStats.bestRuns = newStats.bestRuns.slice(0, 10);

      saveStats(newStats);

      // Skoru veritabanına kaydet
      if (user) {
        submitResultMutation.mutate({
          username,
          club: targetClub,
          guesses: currentRow + 1,
          won: true,
          timeTaken,
        });
      }

      setTimeout(() => setShowGameOverModal(true), 500);
    } else if (currentRow === ATTEMPTS - 1) {
      // Kaybetmiş
      setGameOver(true);

      // İstatistikleri güncelle
      const newStats = { ...localStats };
      newStats.played += 1;
      newStats.streak = 0;

      saveStats(newStats);

      // Kaybedişi veritabanına kaydet
      if (user) {
        submitResultMutation.mutate({
          username,
          club: targetClub,
          guesses: ATTEMPTS,
          won: false,
          timeTaken,
        });
      }

      setTimeout(() => setShowGameOverModal(true), 500);
    } else {
      // Devam et
      setCurrentRow(currentRow + 1);
      setCurrentLetterIndex(0);
    }
  }, [gameOver, targetLettersOnly, currentRow, guesses, tileStates, keyStates, startTime, localStats, user, username, targetClub, submitResultMutation, saveStats]);

  // Fiziksel klavye desteği
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      if (/^[a-zA-Z]$/.test(e.key)) {
        handleKeyPress(key);
      } else if (e.key === 'Enter') {
        handleKeyPress('ENTER');
      } else if (e.key === 'Backspace') {
        handleKeyPress('BACKSPACE');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyPress]);

  // Liderlik tablosunu yükle
  useEffect(() => {
    if (showStatsModal && leaderboard.length === 0) {
      setIsLoadingLeaderboard(true);
      getLeaderboardQuery.refetch().then((result) => {
        if (result.data) {
          setLeaderboard(
            result.data.map((entry: any) => ({
              username: entry.username,
              totalScore: entry.totalScore,
              id: entry.id,
            }))
          );
        }
        setIsLoadingLeaderboard(false);
      });
    }
  }, [showStatsModal]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <Loader2 className="animate-spin w-8 h-8 text-white" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4 text-white">Football Wordle</h1>
          <p className="text-gray-400 mb-6">Oyun oynamak için giriş yapmalısın</p>
          <Button onClick={() => window.location.href = '/login'}>
            GİRİŞ YAP
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 flex items-center justify-between">
          <div className="flex-1" />
          <div className="flex-1">
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">FOOTBALL WORDLE</h1>
            <p className="text-gray-400 text-xs sm:text-sm">THE ULTIMATE CLUB CHALLENGE</p>
          </div>
          <div className="flex-1 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowStatsModal(true)}
              className="text-white border-gray-700 hover:bg-gray-800"
            >
              📊 İSTATİSTİKLER
            </Button>
          </div>
        </div>

        {/* Game Board */}
        <div className="mb-8 flex justify-center">
          {targetWord && (
            <GameBoard
              targetWord={targetWord}
              guesses={guesses}
              tileStates={tileStates}
              currentRow={currentRow}
            />
          )}
        </div>

        {/* Keyboard */}
        <div className="mb-8">
          {targetWord && (
            <Keyboard
              onKeyPress={handleKeyPress}
              keyStates={keyStates}
              disabled={gameOver}
            />
          )}
        </div>
      </div>

      {/* Win Animation */}
      <WinAnimation club={targetClub} isVisible={gameWon} />

      {/* Modals */}
      <UsernameModal
        isOpen={showUsernameModal}
        onSubmit={(name) => {
          localStorage.setItem('futbol_wordle_username', name);
          setUsername(name);
          setShowUsernameModal(false);
        }}
      />

      <GameOverModal
        isOpen={showGameOverModal}
        won={gameWon}
        club={targetClub}
        guesses={currentRow + 1}
        timeTaken={Math.floor((Date.now() - startTime) / 1000)}
        onPlayAgain={() => {
          setShowGameOverModal(false);
          initializeGame();
        }}
        onViewStats={() => {
          setShowGameOverModal(false);
          setShowStatsModal(true);
        }}
      />

      <StatsModal
        isOpen={showStatsModal}
        onClose={() => setShowStatsModal(false)}
        localStats={localStats}
        leaderboard={leaderboard}
        currentUsername={username}
        isLoading={isLoadingLeaderboard}
      />
    </div>
  );
}
