# Futbol Wordle v2 - Geliştirme Planı

## Veritabanı & Backend
- [x] Veritabanı şeması tasarlama (scores, leaderboard tabloları)
- [x] tRPC prosedürleri oluşturma (submitScore, getLeaderboard, getPlayerStats)
- [x] Oyun mantığı helper fonksiyonları (normalize, checkGuess vb.)

## React Bileşenleri
- [x] GameBoard bileşeni (tahmin tahtası, tile animasyonları)
- [x] Keyboard bileşeni (QWERTY klavye, durum renklendirilmesi)
- [x] UsernameModal bileşeni (oyun başlamadan isim girişi)
- [x] GameOverModal bileşeni (kazanma/kaybetme ekranı)
- [x] StatsModal bileşeni (kişisel istatistikler, liderlik tablosu)
- [x] LeaderboardDisplay bileşeni (global sıralama gösterimi)

## Oyun Mekaniği
- [x] Oyun durumu yönetimi (currentRow, currentLetter, gameOver vb.)
- [x] Tahmin kontrol mantığı (correct, present, absent)
- [x] Kulüp listesi ve normalize fonksiyonu
- [x] Animasyon sistemi (flip, pop, glow efektleri)
- [x] Fenerbahçe/Galatasaray özel temaları

## İstatistikler & Veri Yönetimi
- [x] localStorage entegrasyonu (username, local stats)
- [x] Kişisel en iyi koşular listesi (bestRuns)
- [x] Seri takibi (streak, maxStreak)
- [x] Global liderlik tablosu API entegrasyonu
- [x] Skor gönderme ve güncelleme mantığı

## Stil & Tasarım
- [x] Tailwind CSS yapılandırması (renk paleti, tipografi)
- [x] Responsive tasarım (mobile, tablet, desktop)
- [x] Animasyon CSS (flip, pop, glow, scale)
- [x] Modal ve overlay stilleri
- [x] Tema konsistensiyesi (dark theme)

## Testler
- [x] Oyun mekaniği testleri (normalize, checkGuess)
- [x] tRPC prosedür testleri
- [x] Bileşen render testleri
- [x] localStorage entegrasyonu testleri

## Son Kontroller
- [x] Responsive tasarım doğrulaması
- [x] Tarayıcı uyumluluğu testi
- [x] Performance optimizasyonu
- [x] Erişilebilirlik (a11y) kontrolleri
