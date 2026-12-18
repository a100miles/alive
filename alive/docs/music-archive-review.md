# Music archive · 2026-12-17

The December recording of [A24](https://a24.raviklaassens.com/) and the [October comparisons](comparisons/index.html) informed the new Music scene. The previous [interaction notes](reference-interactions.md) still describe the original measurements. The WebGL geometry and easing below are visual estimates. No A24 scripts, artwork, reviews or audio are used by the app.

## From the recording to Music

- At 2–7 seconds the centre stays anchored while the face tilts. Two uneven lines draw around the moving perimeter. The local print, light and contour sit on the same tilted plane. Touch has a stationary selection contour.
- At 7.5–13.5 seconds the next disc enters from the upper right. Earlier covers narrow toward the lower left. The local perspective distance is twice the unprojected diameter. At rest the local plane uses 39° X, −24° Y and −22° Z. Size and spacing depend on viewport height with a width cap. Portrait screens have smaller side discs and independent spacing. The desktop and phone silhouettes target the earlier 1440 × 900 and 390 × 844 reference frames.
- A later pass replaced the fixed 1.05-second disc tween with a critically damped response. Fractional trackpad deltas and wheel notches update the destination while preserving the current velocity. Lean follows direction and speed. At the ends the page can scroll. Horizontal dragging, swipes, keyboard arrows, Home, End and the release index select without starting playback.
- At 29.5–31 seconds the neighbours leave, the central disc contracts and the title and rules enter. Music implements an interruptible 810 ms exit followed by a staggered release sheet. Its URL uses the existing Music route with the release ID in the hash. Back restores the selected disc. Details remain accessible by ordinary page scrolling.
- At 33–38 and 44–46 seconds the reference reveals full imagery across a moving edge and offers the next title. Music reveals the owner's original cover photograph and presents a clickable next disc. Reduced motion skips the spatial transitions. The two actions below the archive lead to playback and track notes.

## Local assets and typography

The four existing Tamerlan recordings and their original photo mappings are unchanged. The covers use direct lettering with a different placement or ink for each photograph. Bodoni Moda sets the Music titles and listening links, Indie Flower retains the handwritten printing on the first two discs, Arvo sets navigation and metadata values, and Cutive Mono sets labels. The existing paper, ink, grain and persistent player remain.

## Verification

### Mobile Chrome on iPhone follow-up (2026-12-18)

The active disc's two graphite lines now rotate in opposite directions on touch screens, including across repeated cycles in WebKit. Reduced motion keeps the outline stationary. Swipes on the projected disc accept either axis and a fresh tap can open the selected release immediately after a swipe. Vertical scrolling remains native outside the disc. The existing perspective and damped selection model are retained.

When the browser locks native media volume, the shared player now creates a Web Audio gain stage on the first explicit Play action, keeping the same streaming audio element. Volume and mute carry between Music and the cassette. Typecheck, lint, production build, 14 unit tests, Go test/fmt/vet and targeted Edge disc, music and cassette tests passed. The iPhone 13 emulation in Windows Playwright WebKit and Edge showed moving contours and supported taps, release selection and reduced motion. Edge touch swipes covered both directions and normal scrolling outside the disc. With native volume locked in Edge, actual GainNode values changed on touch and mute in both player layouts. The installed Windows WebKit has no AudioContext, so audio attenuation remains unverified on a physical iPhone. Desktop and phone captures were inspected.

The movable cassette follow-up passed typecheck, lint, build, 13 unit tests, Go tests, formatting and vet. Both Edge cassette scenarios passed, including dragging by the shell and folded title, slider isolation, keyboard movement and reset, edge clamping, resizing and a synthetic touch drag. Reviewed the moved player at desktop and phone widths. No physical phone was used. Placement lasts until closing the player or reloading.

The inertia and [cassette player](cassette-player.png) follow-up passed 13 unit tests and six targeted Playwright tests in Edge. The virtual-clock test checks the incoming disc hub's horizontal translation at 48, 176, 304, 432 and 800 ms against an estimated 17%, 72%, 91%, 98% and 100% travel respectively, with an eight percentage point tolerance. Unit tests cover retargeting, reversing, fractional input and 60 vs 120 Hz integration. The cassette outside Music uses the existing audio provider, pauses the spools with playback and shows tape transfer based on progress. Checked seek, mute, volume, next, folding, focus on close, reduced motion and 44 px targets at 1440, 390 and 320 px. Physical device feel remains unverified.

### Earlier archive pass

- TypeScript, ESLint, production build, 10 Vitest tests, Go tests and vet passed. `gofmt -l .` reported no files. The scoped Impeccable detector returned no findings.
- Playwright in Edge covered the shared disc flight at 390, 768 and 1440 px, interruption, keyboard focus, wheel selection and scroll handoff, the index, history, Escape and a live reduced-motion change. A synthetic touch test at 390 × 844 covered a swipe, tap, explicit playback and pause. The owner music test checked all four files, byte ranges, seek and continuing playback after route changes. Some initial runs timed out during concurrent checks. These scenarios passed on rerun.
- Inspected the archive at 320, 390, 768, 1440 and 1920 px, including the long titles and the detail view on desktop and phone. The new local composition baselines are [desktop](../frontend/e2e/reconstruction.visual.spec.ts-snapshots/music-desktop-win32.png) and [phone](../frontend/e2e/reconstruction.visual.spec.ts-snapshots/music-mobile-win32.png).
- Both updated baselines matched in comparison runs. The local server took 5.8–11.6 seconds to serve one cover in two traces. The final phone comparisons used a temporary 25-second assertion timeout for loading and playback, with no change to image tolerance or the runtime. No physical phone, Safari or screen-reader certification. Only relevant browser scenarios were exercised. Older unrelated test fixtures still refer to retired sample content.
