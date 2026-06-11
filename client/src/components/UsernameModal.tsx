import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface UsernameModalProps {
  isOpen: boolean;
  onSubmit: (username: string) => void;
}

export const UsernameModal: React.FC<UsernameModalProps> = ({ isOpen, onSubmit }) => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const trimmed = username.trim();
    if (!trimmed) {
      setError('Lütfen bir isim gir');
      return;
    }
    if (trimmed.length > 50) {
      setError('İsim çok uzun (max 50 karakter)');
      return;
    }
    onSubmit(trimmed);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">İSMİN NE?</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-gray-400 text-sm">
            Global Leaderboard'da yer almak için ismini gir.
          </p>
          <Input
            placeholder="İsmin"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError('');
            }}
            onKeyPress={handleKeyPress}
            maxLength={50}
            autoFocus
            className="text-center text-lg"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <Button
            onClick={handleSubmit}
            className="w-full bg-white text-black hover:bg-gray-100 font-bold"
          >
            KARİYERE BAŞLA
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
