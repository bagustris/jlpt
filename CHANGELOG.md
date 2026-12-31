# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Starting after 1.2.2, this project uses [Calendar Versioning](https://calver.org/)
(`YYYY-MM-DD.N`: the release date plus a counter, `.1` for the first release
that day, `.2` for the next, ...) instead of semantic versioning. Versions
are stamped automatically on every push or PR merge to `main` (see
`scripts/bump-version.py`); describe your change under `## [Unreleased]`.

The version shown in the app's Settings → About panel is read from the latest
entry below (see `loadAppVersion()` in `js/app.js`), so this file is the single
source of truth for the app version.

## [Unreleased]

### Fixed
- A question no longer offers another correct reading of the same kanji as a
  wrong option (e.g. 休 with both やす.む and やす.まる).
- The N4 word count is 667, not 668.
- Readings that differ only in where the okurigana starts (い.う / いう) count as
  the same answer, so neither is offered as a wrong option for the other.
- Reverse mode no longer offers a kanji with the same reading and the same
  meaning as the answer (柳 / 楊 やなぎ "willow").
- The progress bar of a level counts different questions, not repeated answers to
  the same ones.
- A word listed with two readings (後 あと / うしろ) is no longer asked twice with
  the same reading in one round.
- Holding down or quickly pressing keys no longer skips the result of an answer.
- Auto-advance no longer stops when the speech engine never reports that it is done.
- Turning "Show meaning" off during a reverse question keeps the meaning, which is
  part of the question.

## [2026-12-25.1]

### Added
- **Check for updates** button in Settings, below Install: re-checks for a new
  release, installs it and reloads, instead of waiting for the next visit.
- Release versions are now `YYYY-MM-DD.N` and are stamped automatically on
  push/merge to `main` (CHANGELOG, service-worker cache version, About panel).

### Fixed
- Installing an update now bypasses the browser's HTTP cache, so a new release
  can no longer pick up stale copies of its own files.

## [1.2.2] - 2026-12-25

### Fixed
- Settings dialog: scrolling it on a phone no longer reloads the page. The
  overlay is now its own scroll container (`overflow-y: auto` +
  `overscroll-behavior: contain`), so a swipe over the settings panel stops
  at the dialog instead of chaining to the document and triggering Android
  Chrome's pull-to-refresh; `overscroll-behavior-y: contain` on the page
  itself suppresses the same gesture on every other screen. The panel is
  also centred with `margin: auto` rather than flex `align-items: center`,
  so its top is reachable when it is taller than the viewport instead of
  being clipped off screen.

## [1.2.1] - 2026-12-14

### Fixed
- Updating this app no longer deletes the offline caches of other apps on the same
  site; only this app's old caches are removed.

## [1.2.0] - 2026-08-26

### Changed
- `data/kanji-n{1-5}.json` and `data/compounds-n{1-5}.json` are now
  generated from the shared [kanji-data](https://github.com/bagustris/kanji-data)
  repo (`vendor/kanji-data` submodule) instead of a sibling checkout of
  kanji-slideshow, via `vendor/kanji-data/scripts/export_jlpt_web.py`. No
  data changed — the regenerated files are byte-identical to before.
- Auto-advance can now be combined with "Show readings & details after
  answering" instead of being force-disabled while it's on. The timed pause
  is held to at least 10 seconds whenever the detail panel is showing, giving
  enough time to read it before the quiz moves on.
- Pitch accent is now plotted as a high/low dot diagram instead of shown as
  the raw kanjium pattern number (e.g. "0" or "0,3"), which meant nothing
  without already knowing the convention. The digit itself is no longer
  shown anywhere on screen.

### Added
- Kanji-mode quiz prompts now show an animated stroke-order diagram (from
  KanjiVG data mirrored into kanji-data) instead of a static character —
  in the app's accent red, larger than the old plain-character size, and
  drawn in twice as fast as a typical stroke-order reference diagram since
  this is a quiz prompt, not a lookup view. Tap/click it to replay. Falls
  back to a plain accent-red character (not bold — a bold system-font
  glyph next to the KanjiVG brush-stroke look read as two mismatched
  fonts) for kanji without stroke data. Word and reverse-mode prompts are
  unchanged.
- N1's stroke-order coverage gap closed: 247 of N1's 1,232 kanji (mostly
  人名用漢字 name-kanji, e.g. 伊, 柚, 鴻) were outside kanji-data's
  jōyō-only mirror and fell back to the plain character. Those 247 are now
  fetched directly from KanjiVG upstream into kanji-data — every kanji at
  every level (N5-N1) now animates.

## [1.1.0] - 2026-08-11

### Added
- Settings toggle **解答後に読み方などを表示 / Show readings & details after
  answering** (on by default) to hide the post-answer detail panel (on'yomi/
  kun'yomi, strokes, example sentence and compound words in kanji mode; pitch
  accent and source kanji in compound mode).

### Fixed
- Opening Settings while a graded answer was waiting for a manual "tap to
  continue" would let that same click fall through to the continue gate and
  skip past the question underneath. The gate now ignores clicks inside the
  settings overlay.

### Changed
- Auto-advance is now suppressed whenever "Show readings & details after
  answering" is on — its timed pause is sized for the reading alone and would
  cut the detail panel off before it can be read. The Settings toggle is
  disabled in that case and the quiz waits for a manual continue; the
  underlying auto-advance preference is preserved and resumes once the detail
  panel is turned off.

## [1.0.0] - 2026-08-09

### Added
- Multiple-choice reading quiz for JLPT kanji and compound words (N5–N1), with
  an adaptive distractor engine that ranks wrong answers by reading/meaning/
  frequency similarity and past confusions.
- Reverse quiz (逆引き: reading + meaning → kanji), tracked as its own
  spaced-repetition skill.
- Optional spoken readings (読み上げ) via the browser's speech synthesis, and
  auto-advance (自動で次へ) with a length-adaptive reveal pause.
- Adaptive learning engine (spaced repetition with per-item intervals, answer
  latency awareness, leech scaffolding for weak spots) and cumulative review
  (ふくしゅう) pooling every studied level.
- Post-answer detail panel surfacing on'yomi/kun'yomi, stroke count, an example
  sentence and pitch-accented compounds.
- Progress dashboard and per-question/per-level history in `localStorage`.
- Installable, offline-capable PWA via a precaching service worker.
- Settings panel (show meaning, spoken readings, auto-advance, round size) and
  an About section.
