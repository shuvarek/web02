# web02

Materiał edukacyjny o tangensie phi (φ) w elektronice — strona statyczna (SVG + vanilla JS,
bez zależności), gotowa na GitHub Pages.

## Rozdziały

- [Rozdział 1: Okrąg, kąty i sinusoida](rozdzial-1.html) — animacja pokazująca, jak obrót
  punktu po okręgu tworzy sinusoidę
- [Rozdział 2: Dwa punkty i przesunięcie fazy φ](rozdzial-2.html) — dwa punkty (napięcie i prąd)
  na jednym okręgu, kąt φ między nimi i dwie przesunięte sinusoidy; suwak φ, preset'y oraz
  przełącznik obciążenia indukcyjnego/pojemnościowego
- [Rozdział 3: Moc czynna P](rozdzial-3.html) — moc chwilowa p(t) = u·i, wartość średnia
  i wzór P = U·I·cos φ; wykres u, i i p w jednym okresie
- [Rozdział 4: Moc bierna Q i pozorna S](rozdzial-4.html) — skąd bierze się moc bierna,
  znak Q dla obciążenia indukcyjnego i pojemnościowego, trójkąt mocy S² = P² + Q²
- [Rozdział 5: cos φ i tg φ](rozdzial-5.html) — współczynnik mocy, tg φ = Q/P, kompensacja
  mocy biernej i powiązanie z okręgiem

## Struktura

- `index.html` — strona główna z linkami do rozdziałów
- `rozdzial-1.html` — animacja okręgu i sinusoidy (rozdział 1)
- `rozdzial-2.html` — animacja dwóch punktów i przesunięcia fazy (rozdział 2)
- `rozdzial-3.html` — moc czynna, wykres p(t) (rozdział 3)
- `rozdzial-4.html` — moc bierna i pozorna, trójkąt mocy (rozdział 4)
- `rozdzial-5.html` — cos φ i tg φ (rozdział 5)
- `style.css` — style
- `script.js` — logika animacji rozdziału 1
- `script-2.js` — logika animacji rozdziału 2

## Uruchomienie

Otwórz `index.html` w przeglądarce albo włącz GitHub Pages dla gałęzi `main` (folder `/`).
