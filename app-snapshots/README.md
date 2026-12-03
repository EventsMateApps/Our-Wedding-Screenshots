# app-snapshots

The full visual catalog of **every in-app screen and Compose/SwiftUI preview**,
mirrored here from each app's automated snapshot-test goldens. These are distinct
from the store and marketing screenshots in `ios/`, `android/` and `web/` (curated,
per locale); these are the exhaustive per-screen regression references.

```
app-snapshots/
├── android/   # Roborazzi goldens, grouped by feature (budget, guests, onboarding, …)
└── ios/       # swift-snapshot-testing goldens, grouped by module (BudgetKit, GuestKit, …)
```

## Source of truth

The canonical goldens live in each app repo next to the tests, and CI diffs
against them on every PR:

- **Android** — `our-wedding-android` → `app/src/test/screenshots/`
  (record with `./gradlew recordRoborazziDevDebug`)
- **iOS** — `our-wedding-ios` → `LocalSPMs/SingleOne/Tests/*/__Snapshots__/`
  (recorded by the snapshot suites in record mode)

This folder is a **read-only mirror** — don't edit images here.

- **Android** is published every night by the "Android · Nightly screenshots"
  workflow of `our-wedding-android` (`fastlane/lib/nightly_screenshots.rb`,
  `stage_snapshots`): it replaces `app-snapshots/android/` with the goldens
  committed on `main`, so a re-recorded golden shows up here the next morning.
- **iOS** is synced by hand: in `our-wedding-ios/LocalSPMs/SingleOne`, run
  `SCREENSHOTS_REPO=/path/to/Our-Wedding-Screenshots scripts/sync-snapshots.sh --commit`.
