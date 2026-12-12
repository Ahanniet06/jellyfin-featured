# Jellyfin Featured

Independent Jellyfin 12.4 plugin: rotating movie hero banner in Jellyfin Web. No TMDB API key. Uses existing library metadata and respects Jellyfin's per-user visibility query. The server returns up to 30 unique accessible movies with backdrop artwork. The browser rotates on genuine home visits, preloads the next backdrop and renews the batch on exhaustion or after 10 minutes. A session-scoped last movie ID avoids immediate repetitions after reload when possible. The mobile image uses a 16:9 aspect ratio with text underneath. The visible backdrop slowly zooms and pans in an 18-second alternating animation; the text remains stationary. Motion pauses off-screen or in a hidden tab and respects reduced-motion preferences. The banner is hidden when disabled or no movie is accessible. Settings include heading, desktop height, logo and synopsis.

## Installation

After GitHub Actions completes successfully, add `https://raw.githubusercontent.com/Ahanniet06/jellyfin-featured/main/manifest.json` to Jellyfin's plugin repositories. Install Featured and restart Jellyfin. Refresh the browser. The initial empty manifest deliberately exposes no unverified binaries.

## Build and testing

The release workflow compiles and runs batch-selection tests, starts Jellyfin 12.4, checks authentication and HTML injection, renders a synthetic movie banner in Chromium, and tests persisted settings. It publishes only if the workflow succeeds. Version 1.0.0 was published successfully; version 1.1.0 was published successfully; version 1.1.2 is subject to the release workflow. The play button prefers a native playback manager if exposed, otherwise attempts to trigger the native play button on the matching detail page; if the control cannot be matched, it opens the details page. Actual video playback, Safari, ElegantFin and simultaneous installation with Top 10 still need real-world validation. This is a Web plugin, not a native TV client modification. No changes to the Jellyfin Web files on disk.
