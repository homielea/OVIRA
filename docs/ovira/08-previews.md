# Previews

- **Vercel project for previews:** a project imported from `homielea/OVIRA` (created 2026-12-07), with `VITE_FEATURE_CONSULTA=true`. Every pushed branch gets its own preview link; open it with `/mvp` at the end.
- **Do not connect** the older `ovira-private-mvp` project to this repository. It holds the 2026-10-31 prototype, deployed from a local folder, and is the reference for the original look.
- `vercel.json` rewrites unknown paths to `index.html`, so `/mvp` and `/consulta/...` links open directly. Files such as `/sw.js` are served first.
- Previews are for internal testing with synthetic data only. Clinical copy is draft until reviewed (OV-D04).
