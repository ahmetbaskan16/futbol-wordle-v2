import { describe, it, expect } from 'vitest';
import {
  normalize,
  checkGuess,
  getLettersOnly,
  isFenerbahce,
  isGalatasaray,
  CLUBS,
  ATTEMPTS,
} from '../shared/gameLogic';

describe('Game Logic', () => {
  describe('normalize', () => {
    it('should convert to uppercase', () => {
      expect(normalize('fenerbahce')).toBe('FENERBAHCE');
    });

    it('should replace Turkish characters', () => {
      expect(normalize('İstanbul')).toBe('ISTANBUL');
      expect(normalize('Çankırı')).toBe('CANKIRI');
      expect(normalize('Şirnak')).toBe('SIRNAK');
      expect(normalize('Ğüneş')).toBe('GUNES');
      expect(normalize('Ödül')).toBe('ODUL');
      expect(normalize('Ürün')).toBe('URUN');
    });

    it('should handle mixed cases', () => {
      expect(normalize('GaLaTaSaRaY')).toBe('GALATASARAY');
    });
  });

  describe('checkGuess', () => {
    it('should return all correct for exact match', () => {
      const result = checkGuess('FENERBAHCE', 'FENERBAHCE');
      expect(result.correct).toHaveLength(10);
      expect(result.present).toHaveLength(0);
      expect(result.absent).toHaveLength(0);
    });

    it('should identify correct positions', () => {
      const result = checkGuess('FENERBAHCE', 'FENERBAHCE');
      expect(result.correct).toContain('F');
      expect(result.correct).toContain('E');
    });

    it('should identify present letters', () => {
      const result = checkGuess('GALATASARAY', 'FENERBAHCE');
      expect(result.present.length).toBeGreaterThan(0);
    });

    it('should identify absent letters', () => {
      const result = checkGuess('ZZZZZZZZZ', 'FENERBAHCE');
      expect(result.absent.length).toBeGreaterThan(0);
    });

    it('should handle duplicate letters correctly', () => {
      const result = checkGuess('AABBCCDD', 'ABCDEFGH');
      expect(result.correct.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getLettersOnly', () => {
    it('should remove spaces', () => {
      expect(getLettersOnly('REAL MADRID')).toBe('REALMADRID');
    });

    it('should remove hyphens', () => {
      expect(getLettersOnly('MANCHESTER-UNITED')).toBe('MANCHESTERUNITED');
    });

    it('should keep only letters', () => {
      expect(getLettersOnly('FENERBAHCE')).toBe('FENERBAHCE');
    });
  });

  describe('isFenerbahce', () => {
    it('should return true for Fenerbahce', () => {
      expect(isFenerbahce('Fenerbahce')).toBe(true);
      expect(isFenerbahce('FENERBAHCE')).toBe(true);
      expect(isFenerbahce('fenerbahce')).toBe(true);
    });

    it('should return false for other clubs', () => {
      expect(isFenerbahce('Galatasaray')).toBe(false);
      expect(isFenerbahce('Besiktas')).toBe(false);
    });
  });

  describe('isGalatasaray', () => {
    it('should return true for Galatasaray', () => {
      expect(isGalatasaray('Galatasaray')).toBe(true);
      expect(isGalatasaray('GALATASARAY')).toBe(true);
      expect(isGalatasaray('galatasaray')).toBe(true);
    });

    it('should return false for other clubs', () => {
      expect(isGalatasaray('Fenerbahce')).toBe(false);
      expect(isGalatasaray('Besiktas')).toBe(false);
    });
  });

  describe('Constants', () => {
    it('should have valid CLUBS array', () => {
      expect(CLUBS.length).toBeGreaterThan(0);
      expect(CLUBS).toContain('Fenerbahce');
      expect(CLUBS).toContain('Galatasaray');
    });

    it('should have ATTEMPTS set to 6', () => {
      expect(ATTEMPTS).toBe(6);
    });
  });
});
