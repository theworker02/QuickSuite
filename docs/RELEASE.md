# Release Guide

This project ships two release outputs:

1. A versioned build artifact (`dist` archive)
2. A container image published to GHCR (`ghcr.io/<owner>/quicksuite`)

## Versioning

Use semantic tags:

- `v1.0.0`
- `v1.1.0`
- `v1.1.1`

## Local Pre-Release Checklist

1. Install dependencies:
   - `npm ci`
2. Validate production build:
   - `npm run build`
3. Smoke-test container locally:
   - `docker compose up --build`
   - Open `http://127.0.0.1:8080`

## Triggering a GitHub Release

1. Update `docs/CHANGELOG.md` under `[Unreleased]`.
2. Commit changes to your default branch.
3. Create and push a version tag:

```bash
git tag v1.0.1
git push origin v1.0.1
```

4. GitHub Actions workflow `Release` will:
   - build the app
   - create and upload `quicksuite-<tag>.tar.gz`
   - create a GitHub Release
   - build and push multi-arch Docker image to GHCR

## Container Image

After release, pull and run:

```bash
docker pull ghcr.io/<owner>/quicksuite:<tag>
docker run --rm -p 8080:8080 ghcr.io/<owner>/quicksuite:<tag>
```
