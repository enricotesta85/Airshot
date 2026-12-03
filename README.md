# FRUIT BLADE AR

FRUIT BLADE AR è un prototipo arcade 3D per smartphone: i frutti compaiono nello spazio davanti al giocatore e vengono tagliati trascinando rapidamente il dito sullo schermo. La build è interamente statica e pubblicabile su GitHub Pages.

## Avvio

Aprire `https://enricotesta85.github.io/Airshot/` in Chrome su Android. La modalità **Gioca con fotocamera** è quella raccomandata e usa la fotocamera posteriore insieme ai sensori di orientamento. **Modalità demo** non richiede permessi. **AR spaziale sperimentale** richiede Chrome, Google Play Services per AR e il supporto WebXR `immersive-ar` del dispositivo.

La versione NIGHTSHOT precedente è conservata nel branch `backup/nightshot-final-2026-12-04`.

## Funzioni implementate

- 15 frutti tridimensionali procedurali con forme, superfici, dimensioni, polpa, semi e punteggi distinti.
- Gesto continuo Pointer Events con lunghezza e velocità minime, campionamento interpolato e scia luminosa.
- Raycasting 3D lungo il gesto; un singolo tocco non effettua il taglio.
- Taglio orientato come il gesto mediante due mesh complementari con clipping plane e superficie interna testurizzata.
- Tagli multipli sui frammenti, fino a tre livelli e massimo 34 frammenti attivi.
- Separazione, impulso legato alla velocità della lama, rotazione, gravità, rimbalzo e dissolvenza.
- Succo e polpa particellari con colore specifico, feedback visivo, audio sintetizzato e vibrazione.
- 10 ondate (5, 7, 10, 12, 15, 18, 20, 24, 28, 35 frutti), tre vite, combo, record locale e difficoltà progressiva.
- Varianti dorata, congelata, arcobaleno e vita.
- Qualità bassa/media/alta, intensità particelle, sensibilità, audio, vibrazione e modalità da fermo.
- Diagnostica esplicita per HTTPS, WebGL, fotocamera, sensori e WebXR.
- Fallback immediato alla fotocamera in caso di errore WebXR; nessuna acquisizione simultanea della fotocamera.

## Architettura

| Modulo | Responsabilità |
|---|---|
| `src/config.js` | Parametri, ondate, qualità e persistenza |
| `src/fruit-catalog.js` | Catalogo dei 15 frutti |
| `src/fruit.js` | Mesh, texture, materiali interni e sezionamento |
| `src/gesture.js` | Pointer Events, interpolazione e scia |
| `src/game.js` | Rendering, camera/WebXR, spawn, fisica, ondate e punteggio |
| `src/effects.js` | Particelle, schizzi ed etichette 3D |
| `src/audio.js` | Effetti Web Audio sintetizzati |
| `src/main.js` | Interfaccia, impostazioni, diagnostica e lifecycle |

## Tecnologie e licenze

- [Three.js](https://threejs.org/) 0.170.0, licenza MIT, caricato come modulo ES da jsDelivr.
- HTML, CSS, JavaScript ES modules, WebGL 2, Web Audio API, MediaDevices, Pointer Events e WebXR.
- I modelli, le texture dei frutti e i suoni sono generati proceduralmente a runtime: non sono inclusi asset di terzi.

## Limiti tecnici dichiarati

Il sezionamento usa mesh complementari ritagliate da piani orientati e dischi interni testurizzati; è più leggero di una ricostruzione CSG completa e supporta tagli ripetuti, ma un taglio molto decentrato può mostrare un bordo interno semplificato. La modalità fotocamera offre rotazione tramite sensori ma non traslazione 6DoF. La modalità WebXR usa coordinate reali, `local-floor` e hit test quando disponibili; la resa della fotocamera immersiva dipende dal browser e da Google Play Services per AR e deve essere verificata fisicamente sul telefono. Occlusione reale e light estimation non sono garantite dalle API disponibili.

## Pubblicazione

GitHub Pages pubblica il branch `main`. Non sono necessari build, backend, chiavi private o servizi a pagamento.
