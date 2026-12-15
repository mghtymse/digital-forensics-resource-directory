# Changelog

All notable changes to the Digital Forensics Resource Directory are documented here.

## [0.8.0] — 2026-12-15

### Added
- Expanded the catalogue from **100 to 112** resources, including document and email forensic utilities, official cloud/email evidence references, and Linux forensic analysis resources.
- Added a detailed Linux forensic artefact reference, Linux authentication and login artefact tooling, and filesystem journal examination resources.
- Added official guidance for cloud/eDiscovery evidence handling and email format/authentication standards.

### Improved
- Corrected resource domain and artefact classifications following a focused forensic-examination coverage audit.
- Updated contributor guidance with two supported routes: suggest a resource through GitHub Issues, or submit a resource YAML pull request.
- Completed a 112-resource catalogue-quality audit with evidence-backed licence and maintenance dispositions; corrected the mac-robber maintenance status and verification date.
- Strengthened automated link checks with retries, request pacing, a longer timeout and lower concurrency.
- Added separate, explicit monitoring of a Linux Forensics reference whose host rate-limits GitHub Actions; automated HTTP 429 remains a warning, not a successful verification.

### Validation
- **112/112** resources passed metadata validation, with **0 failures** and **11 advisory duplicate/shared-URL warnings**.
- **27** Playwright website regression tests passed.
- GitHub Pages deployment succeeded on `main`.
- Latest manual link run: **198 URL entries considered; 197 successful checks, 1 separately monitored exclusion, 0 timeouts and 0 main-check errors**.
- Stale-resource report: **112 scanned, 0 overdue, 0 date problems**.

### Known Review Items
- **16** catalogue resources retain **20 advisory metadata flags**, including uncertain maintenance or usage/licensing information; these were individually reviewed rather than guessed.
- The [Linux Forensics cheat sheet](https://www.linuxforensics.app/en/artifacts/cheat-sheet) was independently confirmed accessible in Chrome, but returns **HTTP 429** to the automated monitor. This documented browser-accessible / automated-access-restricted exception is reported in the link-check workflow.
- Successful website builds emit Node.js dependency deprecation warnings; no build failure was reported.

### Highlights
- Catalogue-quality and coverage audit: #67
- Resource additions and classification improvements: #68, #70, #71, #72
- Contributor workflow documentation: #76
- Link-monitoring improvements and verified exception: #78
- Licensing and maintenance review: #79

## [0.7.0] — 2026-12-05

### Added
- Improved accessibility support for keyboard and screen-reader users.
- Clearer explanations of why Related Resources are recommended.
- Improved keyboard navigation and horizontal scrolling for comparison tables.

### Improved
- Homepage navigation, search visibility and resource discovery.
- Resource catalogue presentation, search, filtering and sorting usability.
- Resource detail pages, including clearer pricing, licensing and commercial-use information.
- Explanations of resource verification dates and maintenance status.
- Saved Search management, including duplicate prevention and renaming.
- Artefact Discovery navigation, preserving searches when returning to the index.
- Resource card layouts on narrow mobile screens.
- Accessibility labels, focus management and dynamic result announcements.

### Fixed
- Resource card overflow at narrow viewport widths.
- Keyboard accessibility of horizontally scrolling comparison tables.
- Loss of artefact search state when navigating back to the index.

### Validation
- 100 resources passed metadata validation.
- 180 successful automated link checks with zero errors.
- Zero overdue resource verifications.
- All automated website regression tests passed.
- Production build completed successfully without warnings.
- Mobile, tablet and screen-reader usability checks completed.

## [0.6.0] — 2026-11-27

### Added
- Expanded the catalogue from 50 to 100 unique digital forensics resources.
- Added coverage for Windows, macOS, Linux, Android and iOS forensic examination.
- Expanded disk, filesystem, mobile, database, multimedia, cloud, network and specialist forensic resources.
- Introduced the **Forensic Tool Validation** and **Document Forensics** domains.
- Added forensic datasets, sample evidence, benchmarking tools and research references.
- Added `scripts/audit_resources.py` for advisory metadata quality checks.

### Improved
- Strengthened duplicate detection using normalised resource names.
- Added warnings for shared website and repository URLs.
- Consolidated validation warnings and failures into an end-of-run summary.
- Improved resource licensing, commercial-use and maintenance classifications.
- Resolved duplicate catalogue entries.

### Validation
- 100 resources passed metadata validation.
- 180 link checks passed with zero errors.
- No resources overdue for verification.
- All 10 Playwright regression tests passed.
- Production build and public website functionality verified.

### Known Review Items
- 19 advisory metadata flags remain across 16 resources for future review.
