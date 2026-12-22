# Accessibility Statement

ReelPulse Studio is committed to making creator analytics and short-form video scheduling accessible to everyone, including people using keyboard navigation, screen readers, and reduced-motion settings.

## Current Measures

- **Reduced motion:** 3D tilt cards, the WebGL skyline chart, and the 3D traffic ring respect `prefers-reduced-motion: reduce`.
- **WebGL fallbacks:** Both 3D visualizations fall back gracefully when WebGL is disabled or unavailable, and all data is also available in 2D charts and sortable tables.
- **Keyboard support:** Interactive controls use native `<button>`, `<a>`, and form elements; the mobile navigation drawer closes on `Escape`.
- **Color & contrast:** High-contrast dark theme (`#06090F` surface with `#F1F5F9` primary text) and tabular numerals for metric readability.

## Known Limitations

- The 3D WebGL skyline (`ThreeDTimelineChart`) relies on pointer hover/drag for orbiting; equivalent data is available in the 2D Analytics Studio Compare tab and Video Performance Table.
- The 7 × 24 audience heatmap currently relies on hover tooltips (`title` attributes).

## Reporting Accessibility Barriers

If you encounter an accessibility issue, please open a GitHub Issue using the Bug Report template and include the page URL, browser/assistive technology used, and a description of the barrier.
