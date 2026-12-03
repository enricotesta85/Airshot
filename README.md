# NIGHTSHOT — Spatial AR Survival Horror

Versione corrente: `0.5.2-webxr-cache-overlay-fix`. Tutti i CSS e i moduli JavaScript critici hanno un identificatore di versione per impedire a Chrome di riutilizzare file precedenti. In WebXR il contenitore `#app` viene usato come DOM Overlay trasparente, mentre le sessioni XR erroneamente opache vengono rifiutate. La modalità classica verifica inoltre che la fotocamera abbia realmente prodotto almeno un fotogramma prima di iniziare.

Prototipo web di survival horror in realtà aumentata. La modalità principale usa WebXR `immersive-ar`, il reference space `local-floor` e hit testing: gli zombie occupano coordinate tridimensionali espresse in metri e non sono vincolati allo schermo. È disponibile una modalità classica con fotocamera e orientamento per i browser senza WebXR AR.

## Avvio

Aprire <https://enricotesta85.github.io/Airshot/> direttamente in Chrome su Android. WebXR richiede HTTPS, un dispositivo compatibile con ARCore e l’autorizzazione della fotocamera. Sul Samsung Galaxy S24 Ultra è consigliato Chrome aggiornato e Google Play Services for AR installato/aggiornato.

## Architettura

- `src/main.js` — UI, autorizzazioni, diagnostica e ciclo della partita.
- `src/game.js` — WebXR, hit test, rendering, combattimento, onde e tracking del giocatore.
- `src/zombie.js` — personaggi 3D procedurali, hitbox e animazioni/stati.
- `src/audio.js` — audio sintetizzato, spazializzazione stereo, battito e feedback.
- `src/config.js` — parametri modificabili per armi, zombie, onde e qualità.
- `styles.css` — HUD verticale e interfaccia survival horror.

Three.js 0.170.0 viene importato come modulo ES da jsDelivr. Non sono presenti backend, chiavi API o dati inviati a server applicativi.

## Funzioni implementate

- WebXR 6DoF reale con `local-floor`, hit test e posizionamento metrico persistente durante la sessione.
- Scansione iniziale e reticolo di rilevamento del pavimento.
- Tre zombie 3D a figura intera: Classico, Corridore e Gigante.
- Macchina a stati: comparsa, ricerca, inseguimento, attacco, reazione, morte.
- Raycasting al centro dello schermo con hitbox testa, torso e arti.
- Pistola, caricatore, riserva, ricarica, salute, punti e record locale.
- Cinque onde definite e progressione successiva parametrica.
- Torcia virtuale, ombre, nebbia/illuminazione virtuale, suoni sintetizzati, battito e vibrazione.
- Pausa automatica se il tracking viene perso; raggio di sicurezza configurabile.
- Qualità bassa/media/alta e riduzione automatica se gli FPS medi scendono sotto 27.
- Fallback fotocamera + sensori e demo senza fotocamera.

## Limiti tecnici dichiarati

- L’occlusione geometrica con mobili richiede il WebXR Depth Sensing Module e integrazione shader specifica. La build rileva la disponibilità dell’API ma non applica ancora l’occlusione per-pixel.
- WebXR non espone in modo uniforme mesh delle pareti su Chrome/ARCore: questa versione posiziona sul pavimento ma non costruisce collisioni con superfici verticali reali.
- I personaggi sono mesh procedurali originali ottimizzate, non scansioni fotorealistiche. Questo evita download GLB pesanti e problemi di licenza nel prototipo, ma il livello visivo resta inferiore a un titolo nativo AAA.
- Il flash fisico non viene comandato: `MediaStreamTrack.applyConstraints({torch:true})` non è affidabile mentre ARCore controlla la fotocamera. La torcia illumina i contenuti virtuali.
- L’audio direzionale è sintetizzato e usa posizione relativa/stereo; per una produzione servono campioni registrati e WebAudio PannerNode dedicati a ciascun nemico.

## Asset e licenze

- Modelli, texture procedurali, animazioni, effetti e audio sono generati dal codice del progetto e non incorporano asset di terzi.
- Three.js: MIT License, <https://github.com/mrdoob/three.js/blob/dev/LICENSE>.
- Il CDN jsDelivr distribuisce il pacchetto npm ufficiale `three@0.170.0`.

## Pubblicazione

Il sito è statico e GitHub Pages serve direttamente il branch `main`. `.nojekyll` deve restare nella root. Non è richiesta una fase di build.
