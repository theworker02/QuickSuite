# QuickSuite

[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?logo=javascript&logoColor=111111)](https://developer.mozilla.org/docs/Web/JavaScript)
[![QuickSuite](https://img.shields.io/badge/QuickSuite-Document%20Workspace-0EA5E9)](#quicksuite)
[![Open Source](https://img.shields.io/badge/Open%20Source-Yes-3DA639)](#license)

QuickSuite is a multi-tool document workspace built with React + Radix UI Themes. Free, Open-source, available to use for anyone.

## Homepage Preview

![QuickSuite Homepage](./docs/images/homepage-screenshot.png)

It includes:

- `QuickPDF`: Generate, read, preview, and sign PDFs in-browser
- `QuickResume`: Build styled resume PDFs with visual presets and accent themes
- `QuickNotes`: Clean and summarize messy notes into professional PDF briefs
- `QuickFiles`: Convert PDF -> Word, PNG -> JPG, and Text -> PDF

## Features

- Hash-based in-app navigation with animated page transitions
- Dark UI with sky-blue interaction styling
- Local PDF generation/signing via `pdf-lib`
- In-browser PDF rendering via `pdfjs-dist`
- Branded navigation and favicon assets

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start dev server

```bash
npm run dev
```

Open: `http://127.0.0.1:5173`

### 3. Production build

```bash
npm run build
```

### 4. Preview production build

```bash
npm run preview
```

## Containerized Run

### Docker (single image)

```bash
docker build -t quicksuite:latest .
docker run --rm -p 8080:8080 quicksuite:latest
```

Open: `http://127.0.0.1:8080`

### Docker Compose

```bash
docker compose up --build
```

## Release

Release automation is configured with GitHub Actions:

- Workflow: [`.github/workflows/release.yml`](./.github/workflows/release.yml)
- Trigger: Push a version tag like `v1.0.1`
- Outputs:
  - GitHub Release + `dist` archive artifact
  - GHCR container image (`ghcr.io/<owner>/quicksuite:<tag>`)

Detailed process: [Release Guide](./docs/RELEASE.md)

## Scripts

- `npm run dev`: Start local development server
- `npm run build`: Create production build in `dist/`
- `npm run preview`: Preview the production build
- `npm run docker:build`: Build local production container image
- `npm run docker:run`: Run local container on port `8080`
- `npm run docker:up`: Build and run via Docker Compose

## Tech Stack

- Vite + React 19
- Radix UI Themes
- `pdf-lib`
- `pdfjs-dist`
- `@lottiefiles/dotlottie-react`

## Routes

- `#/` -> Home
- `#/pdf-studio` -> QuickPDF
- `#/resume-generator` -> QuickResume
- `#/quick-notes` -> QuickNotes
- `#/quick-files` -> QuickFiles

## GitHub Notes

- `.gitignore` excludes `node_modules`, `dist`, logs, and local env files.
- Build artifacts should not be committed.
- Keep feature docs updated in this README when adding new tabs/tools.

## Project Docs

- [README](./README.md)
- [Contributing Guide](./docs/CONTRIBUTING.md)
- [Changelog](./docs/CHANGELOG.md)
- [Security Policy](./docs/SECURITY.md)
- [Release Guide](./docs/RELEASE.md)
- [License](./docs/LICENSE)

## License

This project is licensed under the MIT License. See [LICENSE](.docs/LICENSE).
