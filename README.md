# Jellyfin Featured

Independent Jellyfin 12.4 plugin: daily movie hero banner in Jellyfin Web. No TMDB API key. Uses existing library metadata and respects Jellyfin's per-user visibility query. Rotation occurs at midnight UTC, with a new selection each day while the eligible library is unchanged. The banner is hidden when disabled or no movie is accessible. Settings include heading, desktop height, logo and synopsis.

## Installation

After GitHub Actions completes successfully, add `https://raw.githubusercontent.com/Ahanniet06/jellyfin-featured/main/manifest.json` to Jellyfin's plugin repositories. Install Featured and restart Jellyfin. Refresh the browser. The initial empty manifest deliberately exposes no unverified binaries.

## Build and testing

The release workflow compiles and runs daily-selection tests, starts Jellyfin 12.4, checks authentication and HTML injection, renders a synthetic movie banner in Chromium, and tests persisted settings. It publishes only if the workflow succeeds. JavaScript syntax checked locally; .NET and browser integration not yet run. The play button prefers a native playback manager if exposed, otherwise attempts to trigger the native play button on the matching detail page; if the control cannot be matched, it opens the details page. Actual video playback, Safari, ElegantFin and simultaneous installation with Top 10 still need real-world validation. This is a Web plugin, not a native TV client modification. No changes to the Jellyfin Web files on disk.
