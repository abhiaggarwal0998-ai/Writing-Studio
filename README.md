# Writing Studio

A concept build of Writing Studio: a writing environment where the writer keeps authorship and control, and a Partner thinks with them instead of writing for them.

**This is a concept build. The Partner's replies are scripted, not live model calls.** It shows the intended experience: reading without fixing, correcting what the Partner believes about your essay, choosing at consequential decisions, and seeing who made which call.

## Run it

- Open `index.html` in a browser (CSS and JS are inlined; fonts load from Google Fonts).
- Open `index.html?demo` to autoplay the scripted demo.

## Files

| Path | What it is |
|---|---|
| `index.html` | Built, self-contained demo (CSS and JS inlined, fonts from Google Fonts) |
| `src/` | Source: `index.html` template, `style.css`, `app.js`, `demo.js` (autoplay script) |
| `tools/build.js` | Inlines `src/` into `index.html` (needs `@fontsource/newsreader` and `@fontsource/inter`) |
| `tools/rec.js`, `mux.js`, `split.js`, `vo.py` | Recording, voice-over and muxing helpers for the demo video |
| `narration-script-v11.md` | Narration script for the demo video |
