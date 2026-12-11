# Data Contract

Canonical schema and integrity rules for the `Garden-of-Wisdom` CSV corpus.

## Files

- `quotes.csv` — canonical UTF-8 CSV (RFC 4180, CRLF), one row per quote (`324` rows).
- `sources.csv` — canonical UTF-8 source manifest (`32` rows) linked via `quotes.csv.source_id`.
- `exports/bahai-homepage-preview/v1/collection.json` — frozen downstream preview seam consumed by `bahai-homepage` and `song-book`. Downstream consumers must not live-read `quotes.csv`.

## `quotes.csv` schema

| Column | Type | Required value | Notes |
|---|---|---|---|
| `id` | string (numeric legacy ID) | yes | Stable legacy identifier from the original corpus (non-contiguous gaps at `250→261` and `290→301` are preserved). Never renumber. |
| `quote_text` | string | yes | Quote text as transcribed. Never silently rewrite `quote_text`; any wording discrepancy discovered during primary-source verification must be recorded in an audit report and kept `unverified` until explicitly resolved. |
| `tradition` | string | yes | Tradition/culture label (`27` values currently in use). |
| `source_ref` | string | yes | Human-readable citation (work, section, chapter/verse, date, or oral-tradition label). |
| `author` | string | yes | Attributed author, speaker, or oral-tradition collective. |
| `tags` | string | yes | Comma-separated, lowercase, singular-preferred theme tags. |
| `item_type` | enum | yes | One of `full-passage`, `excerpt`, `paraphrase`, `oral-attribution`, `unknown`. Heuristic defaults must be confirmed at verification time. |
| `verification_status` | enum | yes | One of `unverified`, `verified`, `disputed`. Only mark `verified` after a primary-source check confirms verbatim wording, author, and citation. |
| `source_id` | string | no | Foreign key into `sources.csv.source_id`. Blank only when no manifest row applies; if present, must exist in `sources.csv`. |
| `has_unresolved_glyph` | boolean string | yes | `"true"` or `"false"`. `"true"` flags rows containing a literal `_` placeholder where an original diacritic or modifier letter was omitted. |
| `source_url` | string (URL, `none`, or blank) | conditional | Added for issue `#4`. Canonical primary-source URL where the row was verified. See validation rules below. |

### `source_url` contract (issue #4)

- **Column presence:** `source_url` is part of the canonical `quotes.csv` header.
- **Unverified / disputed rows** (`verification_status` in `{"unverified", "disputed"}`):
  - Leave `source_url` **blank (`""`)**. Do **not** backfill unverified rows with guessed, search-result, or third-party links.
  - If a non-blank value is recorded, it must be a well-formed `http://` or `https://` URL (no whitespace, non-empty host).
- **Verified rows** (`verification_status == "verified"`):
  - `source_url` **must not be blank**.
  - Value must be either:
    1. a well-formed `http://` or `https://` URL pointing to the authoritative primary source (e.g., `https://www.bahai.org/library/authoritative-texts/...`), or
    2. the explicit `null`-equivalent sentinel `none` (exact lowercase `"none"`) when a verified primary source is print-only / offline and has no canonical public URL.
- **Downstream H2B mapping:** `source_url` maps directly to the H2B collection item field `source_url` (`"none"` or `""` maps to JSON `null`).

## `sources.csv` schema

| Column | Notes |
|---|---|
| `source_id` | Stable manifest key (mostly integer strings; `7.1` for Hadith collections is preserved as-is). |
| `source_title` | Human-readable title of the work or oral-tradition collection. |
| `tradition` | Tradition(s) covered by the source. |
| `gutenberg_search_term` | Project Gutenberg lookup hint or `N/A - ...` rationale for copyrighted/oral/collection sources. |
| `notes` | Provenance and usage notes. |

## Verification & Enforcement

Run deterministic checks locally after any edit to `quotes.csv`, `sources.csv`, or export scripts:

```bash
python3 scripts/validate_quotes.py
python3 scripts/validate_homepage_preview_export.py
pytest
```
