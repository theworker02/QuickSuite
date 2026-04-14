# Contributing to QuickSuite

Thanks for helping improve QuickSuite.

## How to Contribute

1. Fork the repo and create a feature branch.
2. Install dependencies:
   - `npm install`
3. Start local dev:
   - `npm run dev`
4. Make focused changes with clear commit messages.
5. Validate before opening a PR:
   - `npm run build`
6. Open a pull request with:
   - what changed
   - why it changed
   - screenshots/GIFs for UI changes

## Development Guidelines

- Keep UI changes consistent with existing Radix Themes patterns.
- Preserve existing route behavior (`#/...`) and tool navigation.
- Prefer small, reviewable PRs.
- Update docs (`README`, `CHANGELOG`) for notable user-facing changes.

## Pull Request Checklist

- [ ] Code builds successfully (`npm run build`)
- [ ] No unrelated files are included
- [ ] README/docs updated if needed
- [ ] Screenshots included for visible UI updates

## Reporting Bugs

When opening bug reports, include:

- Browser and OS
- Steps to reproduce
- Expected behavior
- Actual behavior
- Console errors (if any)
