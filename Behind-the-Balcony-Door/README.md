# Story reader

A self-contained static GitHub Pages reader. This folder does not depend on or modify the other story readers in the repository.

## Publish updates

- Edit `manifest.json` to change the story display title.
- Add future episode JSON files to `episodes/`. An episode has an `id`, `title`, and ordered `parts`. Each part has an `id`, `title`, and `blocks` array. Each block has `type` (`scene` or `paragraph`) and exact `text`.
- Register each episode in `manifest.json` under `episodes` in reading order.
- Add photos to `images/`. Update `characters` for the character gallery or `illustrations` to place a photo after a specific paragraph. An illustration's `after` value must match the beginning of that paragraph exactly.
- Commit and push to the configured Pages source branch. Once deployment completes, refresh the existing reader URL. Reader content is loaded from JSON with cache disabled.

The Episode 01 file preserves the original episode's 11 part titles and all nonblank paragraphs in their original order. Character illustrations are separate from the original story text.

The character gallery includes a separate `referenceCharacters` library of existing adult female portraits copied verbatim from the repository (source paths and blob SHAs recorded). These reference-only entries do not establish any new appearance in the story; Dhika remains part of a separate story. Missing or unavailable faces are not replaced.
