/**
 * Futbol Wordle Oyun Mantığı
 * Hem server hem client tarafında kullanılabilir
 */

export const CLUBS = [
  'Fenerbahce', 'Fenerbahce', 'Fenerbahce', 'Fenerbahce', 'Fenerbahce',
  'Galatasaray', 'Besiktas', 'Trabzonspor', 'Eyupspor', 'Basaksehir',
  'Kasimpasa', 'Sivasspor', 'Antalyaspor', 'Konyaspor', 'Alanyaspor',
  'Rizespor', 'Goztepe', 'Gaziantep', 'Samsunspor', 'Bodrumspor',
  'Adana Demirspor', 'Hatayspor', 'Kayserispor', 'Sakaryaspor', 'Ankaragucu',
  'Kocaelispor', 'Genclerbirligi', 'Altay', 'Istanbulspor', 'Bursaspor',
  'Real Madrid', 'Barcelona', 'Atletico Madrid', 'Manchester City', 'Arsenal',
  'Liverpool', 'Manchester United', 'Chelsea', 'Bayern Munich', 'Borussia Dortmund',
  'Juventus', 'Inter Milan', 'AC Milan', 'Napoli', 'AS Roma', 'PSG', 'Boca Juniors',
  'River Plate', 'Flamengo', 'Palmeiras', 'Al Nassr', 'Al Hilal', 'Inter Miami',
  'Ajax', 'PSV', 'Benfica', 'Porto', 'Sporting CP', 'Celtic', 'Rangers',
  'Monaco', 'Lyon', 'Marseille', 'Lille', 'Nice', 'Leipzig', 'Leverkusen',
  'Tottenham', 'Newcastle', 'Aston Villa', 'Everton', 'West Ham', 'Sevilla',
  'Valencia', 'Villarreal', 'Real Sociedad', 'Bilbao', 'Lazio', 'Atalanta'
];

export const ATTEMPTS = 6;

/**
 * Türkçe karakterleri normalize et
 */
export function normalize(str: string): string {
  return str
    .toUpperCase()
    .replace(/İ/g, 'I')
    .replace(/I/g, 'I')
    .replace(/Ğ/g, 'G')
    .replace(/Ü/g, 'U')
    .replace(/Ş/g, 'S')
    .replace(/Ö/g, 'O')
    .replace(/Ç/g, 'C')
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Tahmin durumunu kontrol et
 * @returns { correct: string[], present: string[], absent: string[] }
 */
export function checkGuess(
  guess: string,
  targetWord: string
): Record<string, string[]> {
  const guessArr = guess.split('');
  const targetArr = targetWord.split('');
  const states: Record<string, number> = {};

  // Doğru yerleri işaretle
  guessArr.forEach((char, i) => {
    if (char === targetArr[i]) {
      states[i] = 2; // correct
      targetArr[i] = null as any;
    }
  });

  // Yanlış yerlerde olan harfleri işaretle
  guessArr.forEach((char, i) => {
    if (states[i] !== 2) {
      const idx = targetArr.indexOf(char);
      if (idx !== -1) {
        states[i] = 1; // present
        targetArr[idx] = null as any;
      } else {
        states[i] = 0; // absent
      }
    }
  });

  const result = {
    correct: [] as string[],
    present: [] as string[],
    absent: [] as string[],
  };

  guessArr.forEach((char, i) => {
    if (states[i] === 2) result.correct.push(char);
    else if (states[i] === 1) result.present.push(char);
    else result.absent.push(char);
  });

  return result;
}

/**
 * Rastgele bir kulüp seç
 */
export function selectRandomClub(): string {
  return CLUBS[Math.floor(Math.random() * CLUBS.length)];
}

/**
 * Oyun tahtası için harfleri hazırla (boşluk ve kısa çizgi hariç)
 */
export function getLettersOnly(word: string): string {
  return word.replace(/[^A-Z]/g, '');
}

/**
 * Fenerbahçe mi kontrol et
 */
export function isFenerbahce(club: string): boolean {
  return normalize(club) === normalize('Fenerbahce');
}

/**
 * Galatasaray mı kontrol et
 */
export function isGalatasaray(club: string): boolean {
  return normalize(club) === normalize('Galatasaray');
}
