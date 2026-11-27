# Scan Train — Football Cognitive Training (MVP)

A mobile-first, frontend-only training tool. The player props a phone up in front of them and reacts to randomised colour, number or direction cues while doing ball-mastery drills.

## Run

```bash
npm install
npm run dev        # local dev server
npm run build      # type-check + production build → dist/
npm run preview    # serve the production build
```

## Deploy

Static output in `dist/`. `vercel.json` and `netlify.toml` are included; importing the repo into either service works with no extra setup.

### Embedding (Whop / iframe)

The build uses relative asset paths, so it works from any sub-path. To allow fullscreen and keep-screen-awake inside an iframe, the embed needs:

```html
<iframe src="https://your-deploy.example" allow="fullscreen; screen-wake-lock; autoplay" allowfullscreen></iframe>
```

Without these permissions the app still works; it simply skips fullscreen and wake lock.

## How it works

| Area | File |
| --- | --- |
| Session engine (timestamp clock, cue scheduling, pause/resume, completion) | `src/lib/sessionEngine.ts` |
| Randomised intervals (±40% around 2/3/5s, min 1s) and no-repeat cue picking | `src/lib/random.ts` |
| React binding (one rAF loop per session) | `src/hooks/useTrainingSession.ts` |
| Audio: Web Audio tones + Speech Synthesis, no downloaded assets | `src/lib/audio.ts` |
| Screen Wake Lock / Fullscreen, both degrade gracefully | `src/lib/wakeLock.ts`, `src/lib/fullscreen.ts` |
| Modes, difficulties, cue definitions | `src/config.ts` |
| Screens | `src/components/SetupScreen.tsx`, `TrainingScreen.tsx`, `SessionSummary.tsx` |

- The timer is derived from `performance.now()` timestamps, so delayed frames never cause drift. Cues are scheduled against session time, so nothing can fire while paused or after the end.
- If the tab is backgrounded, the session pauses automatically.
- Settings are remembered locally (if storage is available). Audio stays off until the player turns it on, and playback is only unlocked by the Start tap.
- Desktop shortcuts: `Space` pauses/resumes, `Esc` asks to end.
- The summary shows only measured data: time trained, cues shown and the per-cue breakdown. The app does not measure reactions, so it reports no scores.
