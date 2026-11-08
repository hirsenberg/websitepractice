# Website Design Experiment

A standalone snapshot of the Memo Without SLA / hello 帅哥 interactive story prototype, exported on 2026-11-08 (UTC+8).

## Run locally

Use a local static HTTP server so scripts, image loading and GIF progress work correctly:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Run this command from the repository root, then open http://127.0.0.1:8080/ in your browser. No npm install, build step, account, API server or database is required. Opening index.html directly with file:// is not recommended.

## Contents

- index.html: current entry page and startup loader references.
- preview.css / preview.js: editable presentation and local story behavior.
- boot.js: source loader template; the entry page uses a generated, fingerprinted loader in assets/penpot/.
- design-data.js: story screens and navigation data, loaded when needed.
- assets/: supplied artwork, optimized images, GIF and fingerprinted runtime assets. The nine dog expression crops and their mapping are retained under assets/dog/; they are reusable assets, not automatically activated by this export.
- EXPORT_MANIFEST.json: exported source-file sizes and SHA-256 checksums.

The snapshot preserves the existing visuals, Chinese dialogue, branching, image/GIF loading and touch behavior. Fingerprinted runtime files are included intentionally; changing only preview.js or boot.js does not automatically update the fingerprinted copies used by index.html. Rebuild/update those references when developing further.

## Data and privacy

This is a static frontend snapshot. It does not include or connect to the production backend, analytics endpoints, administrator dashboard, database, secrets, logs, credentials, backups, server deployment configuration or Cloudflare Tunnel. Story state is local to the frontend implementation. Do not add tracking without separately reviewing its notice, consent and deployment requirements.

## Asset provenance

This export includes the artwork supplied for the project and locally prepared derivatives. No new asset license or permission to redistribute third-party material is granted by this repository. Keep the repository private unless all intended publication rights are confirmed. No license is assigned automatically.

## Hosting

Uploading this repository does not automatically publish a website. This task does not enable GitHub Pages or change the existing live preview.
