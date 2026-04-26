Labeling schema for TruthLens

Fields (CSV):
- id: unique identifier for the annotation
- videoId: YouTube video id (optional)
- url: original URL used for the annotation
- thumbnailUrl: URL to the thumbnail image
- videoTitle: video title (if available)
- label: one of `genuine`, `suspicious`, `clickbait`
- reasons: pipe-separated short tags describing why (e.g. `all-caps|exclaim`)
- annotatedAt: ISO timestamp of annotation
- annotator: optional annotator identifier (email or initials)

Usage:
- Use the Annotator UI at `/annotator` to add URLs, label items, and export a CSV for training/evaluation.
- Labels are persisted to `localStorage` under the key `truthlens.labels` for convenience.

Notes:
- This is a lightweight local-first labeling tool intended for small-scale data collection and quick iteration.
- For production, wire this to a backend to store labels centrally and manage annotator accounts.
