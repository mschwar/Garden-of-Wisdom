# Provenance — Bahá’í Primary-Source Audit (Issues #4 & #6)

Audited 2026-12-11 against the official Bahá’í Reference Library (`https://www.bahai.org/library/authoritative-texts/`).
This pass covers all `40` remaining `tradition = Baha'i` rows in `quotes.csv` outside the `5` rows already audited in G4 (`ids 3, 12, 15, 26, 30`).
In parallel (Issue `#4`), the optional `source_url` column was added to `quotes.csv`, populated for the `4` G4 verified rows from `exports/bahai-homepage-preview/v1/mapping.json` and the `15` freshly verified rows below, and left blank (`""`) for all `305` unverified rows.

Primary texts are copyright © Bahá’í International Community (<https://www.bahai.org/legal>).

## Verification Method

1. Downloaded 29 official XHTML primary-text editions directly from `https://www.bahai.org/library/authoritative-texts/` (covering all major works of Bahá’u’lláh, ‘Abdu’l-Bahá, the Báb, and Shoghi Effendi).
2. Checked every remaining `tradition = Baha'i` row (`40` rows) deterministically against all 18,306 official paragraphs for byte-exact, apostrophe-normalized, word-level, and fuzzy/phrase matches.
3. Verified specific cited sections (e.g., `Gleanings CV/CXXI/CXXXV/CLIII`, `SWAB 1/66/130/201/255`, `Paris Talks` dates, `PUP 25 May 1912`, `Hidden Words Persian 1`, `Kitáb-i-Íqán`, `Tablets of Bahá’u’lláh` individual Tablets) and ran targeted web lookups for rows absent from the 29 official XHTML texts.
4. Applied G4's strict acceptance rule:
   - **`quote_text` was never rewritten** on any row.
   - Marked `verified` + populated canonical `source_url` **only** when the Garden quote appears verbatim as a complete sentence in an authoritative `bahai.org` primary text and can be cleanly attributed.
   - When wording was exact but author, work, section, or date was clearly wrong (the exact defect class G4 fixed on ids `12` and `26`), corrected the metadata explicitly in `quotes.csv` and recorded the exact delta here and in `mapping.json`.
   - Kept **every** wording divergence, vocative mismatch, mid-sentence truncation, paraphrase, pilgrim note, and unlocated quote **`unverified`** with blank `source_url` (fail-closed).

Machine-readable verdicts: `mapping.json`. Full 40-row review table: `REVIEW.md`.

## Explicit Corrections Applied to `quotes.csv`

Zero `quote_text` values were altered across all 324 rows.

### Verified with unchanged metadata (`7` rows)

- **id 2** (`Bahá’u’lláh`, `Epistle to the Son of the Wolf, p. 14`) — exact sentence verified (`epistle-son-wolf.xhtml#867043958`; also `Gleanings, CXXXII`).
- **id 6** (`Bahá’u’lláh`, `The Hidden Words, Persian 5`) — exact closing sentence verified (`hidden-words.xhtml#646280975`).
- **id 21** (`Bahá’u’lláh`, `Epistle to the Son of the Wolf, p. 26`) — exact sentence verified (`epistle-son-wolf.xhtml#207876061`; quoting *Tajallíyát*, third Tajallí).
- **id 221** (`The Báb`, `Selections from the Writings of the Báb, p. 77`) — exact sentence verified (`selections-writings-bab.xhtml#352433880`, Excerpts from the Persian Bayán).
- **id 224** (`Bahá’u’lláh`, `Kitáb-i-Aqdas, ¶4`) — exact quoted sentence verified (`kitab-i-aqdas.xhtml#304611242`; also `Gleanings, CLV`).
- **id 284** (`‘Abdu’l-Bahá`, `Paris Talks, p. 17`) — exact opening sentence of Talk 2 (18 October 1911) verified (`paris-talks.xhtml#409112410`).
- **id 288** (`‘Abdu’l-Bahá`, `Paris Talks, p. 143`) — verbatim sentence in Part Two, Talk 44 (12 November 1911) verified (`paris-talks.xhtml#352527373`). Note: CSV uses ASCII apostrophe U+0027 (`man's`) vs BRL typographic U+2019 (`man’s`); `quote_text` left untouched.

### Verified with explicit metadata corrections (`8` rows)

- **id 4** — `source_ref`: `Gleanings, CV` → `Gleanings, XLIII`. Exact sentence is in `Gleanings, XLIII` (`gleanings-writings-bahaullah.xhtml#294539200`; also *Lawḥ-i-Dunyá*); `Gleanings, CV` does not contain it.
- **id 5** — `source_ref`: `Tablets of Bahá’u’lláh, Words of Paradise` → `Tablets of Bahá’u’lláh, Lawḥ-i-Maqṣúd`; `item_type`: `unknown` → `excerpt`. Exact sentence is in *Lawḥ-i-Maqṣúd* (`tablets-bahaullah.xhtml#260206487`; also `Gleanings CXII & CXXXII`, `ESW`, `Tabernacle of Unity ¶1.15`); does not appear in *Words of Paradise*.
- **id 7** — `source_ref`: `Gleanings, CLIII` → `Gleanings, CXXX`. Exact opening sentence of `Gleanings, CXXX` (`gleanings-writings-bahaullah.xhtml#174232426`; also `ESW`); `Gleanings, CLIII` does not contain it.
- **id 28** — `source_ref`: `Paris Talks, Feb 23 1913` → `Paris Talks, 21 October 1911`. Exact sentence is in Part One, Talk 6 (`paris-talks.xhtml#512608651`); *Paris Talks* has no February 1913 talks.
- **id 281** — **author mismatch**: `Shoghi Effendi` → `Bahá’u’lláh`; `source_ref`: `The World Order of Bahá’u’lláh, p. 203` → `Gleanings, CXXXI; cited in The World Order of Bahá’u’lláh`. Same author-misattribution class as G4 id `12`: Shoghi Effendi explicitly quotes Bahá’u’lláh (`"He declares"`) on p. 203 of *The World Order of Bahá’u’lláh*; exact wording matches `Gleanings, CXXXI` (`gleanings-writings-bahaullah.xhtml#877770890`).
- **id 286** — `source_ref`: `Epistle to the Son of the Wolf, p. 28` → `Tablets of Bahá’u’lláh, Words of Paradise (Sixth Leaf)`. Exact two sentences appear in *Kalimát-i-Firdawsíyyih* (*Words of Paradise*, Sixth Leaf, `tablets-bahaullah.xhtml#549730774`); not in *Epistle to the Son of the Wolf*.
- **id 289** — `source_ref`: `Selections from the Writings of ‘Abdu’l-Bahá, 66` → `Selections from the Writings of ‘Abdu’l-Bahá, 44`. Exact sentence is in Selection `44` (`selections-writings-abdul-baha.xhtml#790411885`; also quoted in *Bahá’í Administration*); Selection `66` does not contain it.
- **id 290** — `source_ref`: `Kitáb-i-Íqán, p. 138` → `Kitáb-i-Aqdas, ¶182`. Exact sentence is in `Kitáb-i-Aqdas, ¶182` (`kitab-i-aqdas.xhtml#912049805`; also `Gleanings, LXX`); does not appear in *Kitáb-i-Íqán*.

### G4 rows updated with `source_url` only (Issue #4; already audited on 2026-09-11)

- **ids 3, 12, 15, 26** received their exact canonical `source_url` from `exports/bahai-homepage-preview/v1/mapping.json`. `exports/bahai-homepage-preview/v1/collection.json` and its SHA-256 remain unchanged.
- **id 30** remains `unverified` with blank `source_url`.

## Unverified Rows & Discrepancy Classes (Operator Curation Queue — `25` rows)

All `25` rows below remain `unverified` with blank `source_url` in `quotes.csv` and untouched `quote_text`:

### 1. Cross-tradition & author misattribution (`2` additional rows beyond id `281`)

- **id 10** (`‘Abdu’l-Bahá`, `Selections from the Writings of ‘Abdu’l-Bahá, 130`): *"If you desire mercy, show mercy to the weak."* Not in `SWAB 130` (a Tablet to a physician) or anywhere in the 29 BRL texts; matches **Jalāl al-Dīn Rūmī, *Masnavi*, Book 1, line 821**. Needs operator decision to reclassify or remove.
- **id 29** (`‘Abdu’l-Bahá`, `Selections from the Writings of ‘Abdu’l-Bahá, 201`): *"Love ye all mankind; no one should wish for another what he doth not wish for himself."* Not in `SWAB 201` or BRL; second clause echoes **Bahá’u’lláh** (`Gleanings, CXXV` / `Kitáb-i-Íqán`, Part Two).

### 2. Located on BRL with wording, vocative, or mid-sentence truncation discrepancies (`17` rows)

- **Wording / vocative / paraphrase divergence (`6` rows):**
  - **id 1** (`Gleanings, CXXXII`, also unresolved `_` glyphs in `Bahá_u'lláh`): `heart of men` vs official `hearts of men`.
  - **id 11** (wrongly cited as `Paris Talks, Oct 10 1911` — non-existent date): older pre-1978 translation (*Bahá’í World Faith*, p. 216–217) of the Tablet now officially translated in `Selections from the Writings of ‘Abdu’l-Bahá, 1` (`#159531595`).
  - **id 17** (`Epistle to the Son of the Wolf`, quoting *Words of Paradise*, Third Leaf): paraphrases `And if thine eyes be turned towards justice, choose thou for thy neighbor that which thou choosest for thyself.`
  - **id 18** (wrongly cited as `Hidden Words, Persian 1`; actual is **`Arabic 1`**): omits `My first counsel is this:` and truncates closing clause.
  - **id 19** (`Words of Paradise`, Tenth Leaf): paraphrases `Blessed is he who preferreth his brother before himself.`
  - **id 282** (`Hidden Words, Arabic 13`, confirming Issue #6 comment): `O Son of Man!` vs `O Son of Spirit!`, `I have created` vs `I created`, `Noble have I` vs `Noble I`.
- **Mid-sentence truncation and/or minor punctuation/hyphenation divergence (`11` rows):**
  - **Correct work/locator (`6` rows):** `id 8` (`Hidden Words, Arabic 2` — also `best-beloved` vs `best beloved` & omitted vocative), `id 9` (`Hidden Words, Persian 44`), `id 13` (`Hidden Words, Arabic 31`), `id 20` (`Hidden Words, Persian 3` — also extra comma & omitted vocative), `id 24` (`Epistle to the Son of the Wolf, p. 26`), `id 223` (`Kitáb-i-Aqdas, ¶1`).
  - **Wrong work/section/tablet (`5` rows):** `id 14` (`Gleanings CV` → `Gleanings CVI`), `id 16` (`Law_-i-_ikmat` with unresolved `_` glyphs → *Aṣl-i-Kullu’l-Khayr / Words of Wisdom*), `id 23` (*Words of Paradise* → *Aṣl-i-Kullu’l-Khayr / Words of Wisdom*), `id 285` (`Gleanings CXXXV` → `Gleanings CXXXVII`), `id 287` (`SWAB 1` → `Paris Talks, Talk 1`, also mid-sentence start & `loving kindness` vs `loving-kindness`).

### 3. Non-authoritative pilgrim-note paraphrase (`1` row)

- **id 31** (`‘Abdu’l-Bahá (paraphrased)`, `The Chosen Highway, p. 167`, `item_type = paraphrase`): Not on `bahai.org/library/authoritative-texts/`; originates in pilgrim memoirs (*Daily Lessons Received at ‘Akká*, *Portals to Freedom*), not an authoritative primary text.

### 4. Not located on BRL / invalid locator (`5` additional rows beyond ids `10` and `29`)

- **id 22** (`Gleanings, CXXI` — wrong section; paraphrases *Bishárát* / `Kitáb-i-Aqdas ¶33`).
- **id 25** (`Tablets of Bahá’u’lláh, Ishráqát` — `repose` and `enchain` absent from *Ishráqát*; not found in BRL).
- **id 27** (`Promulgation of Universal Peace, May 25 1912` — absent from Talk 54 and all 29 BRL works).
- **id 222** (`Selections from the Writings of the Báb, p. 57` — absent from *Selections of the Báb* and all 29 BRL works).
- **id 283** (`Selections from the Writings of ‘Abdu’l-Bahá, 255` — **non-existent selection**; SWAB ends at Selection `237`; closest echoes are `PUP` Talks 44 & 140).

## What This Audit Does Not Do

- Does **not** alter `quote_text` on any row (including the 17 wording/truncation rows and the ASCII apostrophe on id `288`).
- Does **not** alter `exports/bahai-homepage-preview/v1/collection.json` or its donor set `[3, 12, 15, 26]`.
- Does **not** audit non-Bahá’í traditions (`279` rows across `26` other traditions).
