# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Route transition animation between pages.
- `QuickFiles` converter tab with:
  - PDF -> Word extraction workflow
  - PNG -> JPG conversion workflow
  - Text -> PDF generation workflow
- Expanded QuickResume visual styles and neutral accent themes.
- Project governance docs:
  - `CONTRIBUTING.md`
  - `SECURITY.md`
  - `.gitignore`
- Container and release tooling:
  - `Dockerfile`
  - `docker-compose.yml`
  - `.github/workflows/release.yml`
  - `docs/RELEASE.md`

### Changed

- App branding updated to QuickSuite with custom logo and favicon.
- Navigation now routes home by clicking the top-left logo.

## [1.0.0] - 2026-04-14

### Added

- Initial QuickSuite multi-tool workspace:
  - QuickPDF
  - QuickResume
  - QuickNotes
