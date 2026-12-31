# Changelog

---

## [0dfb5dc] - 2026-12-30 15:43:35 IST

- **Progression**: `bb13bda` --> `7ae153b` --> `0dfb5dc`
- **Old Commit Hash**: `bb13bda`
- **New Commit Hash**: `0dfb5dc`
- **Timestamp (IST)**: `2026-12-30 15:43:35 IST`
- **Commit Message**: `Add water access information.`

### Progression Summary
Added `WaterAccessStatus` (`available`, `limited`, `unavailable`, `unknown`) and `waterFacility` fields across `DogPark`, `DogCafe`, and `DogTrail`.
Updated `ParkCard`, `ParkDetailScreen`, and `HomeScreen` cafe/trail cards to display clear drinking water availability icons and labels.
Verified with `flutter analyze` (no issues found) and `flutter test` (all tests passed).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [bb13bda] - 2026-12-30 15:41:00 IST

- **Progression**: `ebe2e47` --> `62cff2c` --> `bb13bda`
- **Old Commit Hash**: `ebe2e47`
- **New Commit Hash**: `bb13bda`
- **Timestamp (IST)**: `2026-12-30 15:41:00 IST`
- **Commit Message**: `Add fencing information.`

### Progression Summary
Added `FencingStatus` (`fenced`, `partiallyFenced`, `notFenced`, `unknown`) with explicit labels and descriptions in `dog_park.dart`.
Assigned `fencingStatus` to all parks, cafes, and trails in `ParkService`, defaulting unavailable info to `Unknown` instead of guessing.
Displayed fencing status badges and descriptions in `ParkCard` and `ParkDetailScreen`, and verified with `flutter analyze` and `flutter test` (all passing).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [ebe2e47] - 2026-12-30 15:36:35 IST

- **Progression**: `51dfd2d` --> `e9bc53d` --> `ebe2e47`
- **Old Commit Hash**: `51dfd2d`
- **New Commit Hash**: `ebe2e47`
- **Timestamp (IST)**: `2026-12-30 15:36:35 IST`
- **Commit Message**: `Add location details.`

### Progression Summary
Upgraded `ParkDetailScreen` into a comprehensive location details page with a swipeable photos carousel and indicator dots.
Added sections for address, distance, opening hours, available facilities, fenced area details, water access, and dog rules.
Added a bottom `Get Directions` action button displaying park coordinates, and verified with `flutter analyze` and `flutter test` (all passing).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [51dfd2d] - 2026-12-30 15:34:05 IST

- **Progression**: `208853f` --> `673f4e1` --> `51dfd2d`
- **Old Commit Hash**: `208853f`
- **New Commit Hash**: `51dfd2d`
- **Timestamp (IST)**: `2026-12-30 15:34:05 IST`
- **Commit Message**: `Add location filters.`

### Progression Summary
Extended `ParkService` with `maxDistanceKm` filtering for parks, cafes, and trails plus `offLeashOnly` filtering for trails.
Added a `Filters` button and modal bottom sheet in `HomeScreen` supporting categories (`Parks`, `Cafes`, `Trails`), amenities (`Fenced Areas`, `Water Access`, `Small Dogs`, `Open Now`), dog-friendly rules (`Off-leash Rules`), and max distance (`Any`, `1 km`, `2.5 km`, `5 km`).
Added `Apply Filters` and `Clear All` controls along with an inline `Clear Filters` chip and active filter count badge; verified with `flutter analyze` and `flutter test` (all passing).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [208853f] - 2026-12-30 15:32:00 IST

- **Progression**: `51bb1d1` --> `fcb1cb5` --> `208853f`
- **Old Commit Hash**: `51bb1d1`
- **New Commit Hash**: `208853f`
- **Timestamp (IST)**: `2026-12-30 15:32:00 IST`
- **Commit Message**: `Add search functionality.`

### Progression Summary
Extended `ParkService` to filter dog parks, recommended cafes, and popular trails by name, location/address, amenities, tags, and category (`park`, `cafe`, `trail`).
Updated `HomeScreen` to apply search across all three sections, display a combined result count summary, and show a clear empty-results state with a `Clear search` button.
Verified with `flutter analyze` (no issues found) and `flutter test` (all tests passed).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [51bb1d1] - 2026-12-30 15:30:20 IST

- **Progression**: `1480d97` --> `3366a88` --> `51bb1d1`
- **Old Commit Hash**: `1480d97`
- **New Commit Hash**: `51bb1d1`
- **Timestamp (IST)**: `2026-12-30 15:30:20 IST`
- **Commit Message**: `Add interactive map.`

### Progression Summary
Upgraded `ExploreMapScreen` into an interactive pan/zoom map using `InteractiveViewer` and a custom styled park map canvas.
Added category-colored location markers for dog parks, dog-friendly cafes, and trails with filter chips (`All`, `Parks`, `Cafes`, `Trails`) and a selectable bottom details sheet.
Added location permission state handling with retry banner and recenter button, and verified `flutter test` passes.

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [1480d97] - 2026-12-30 15:26:40 IST

- **Progression**: `476ed2b` --> `96c65df` --> `1480d97`
- **Old Commit Hash**: `476ed2b`
- **New Commit Hash**: `1480d97`
- **Timestamp (IST)**: `2026-12-30 15:26:40 IST`
- **Commit Message**: `Add bottom navigation.`

### Progression Summary
Added `ExploreMapScreen`, `ReportsScreen`, and `ProfileScreen` inside `Source-Code/lib/screens/`.
Updated `AppShell` to provide functional 5-tab bottom navigation (`Home`, `Explore Map`, `Favorites`, `Reports`, `Profile`) using `IndexedStack`.
Updated `widget_test.dart` to verify all five navigation tabs and confirmed `flutter analyze` and `flutter test` pass.

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [476ed2b] - 2026-12-30 15:24:30 IST

- **Progression**: `9a9c3ca` --> `4259f37` --> `476ed2b`
- **Old Commit Hash**: `9a9c3ca`
- **New Commit Hash**: `476ed2b`
- **Timestamp (IST)**: `2026-12-30 15:24:30 IST`
- **Commit Message**: `Build home screen.`

### Progression Summary
Built a responsive `DogParksNear` home screen with a branded forest-green header, search bar, and quick navigation tiles (`Parks`, `Cafes`, `Trails`, `Saved`).
Added sample `DogCafe` and `DogTrail` models/data in `ParkService` and displayed recommended cafes and popular trails alongside the filterable nearby dog parks list.
Wired quick navigation to scroll to sections or switch to the Saved tab, updated `widget_test.dart`, and verified with `flutter analyze` and `flutter test` (all passing).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [9a9c3ca] - 2026-12-30 15:11:20 IST

- **Progression**: `83b27ff` --> `a07545a` --> `9a9c3ca`
- **Old Commit Hash**: `83b27ff`
- **New Commit Hash**: `9a9c3ca`
- **Timestamp (IST)**: `2026-12-30 15:11:20 IST`
- **Commit Message**: `Add app icon and splash screen.`

### Progression Summary
Added dog and green park themed `app_icon.png` and `splash_logo.png` assets under `Source-Code/assets/`.
Generated resized Android launcher icons across all `mipmap-*` densities and configured the warm cream Android launch background.
Added the Flutter `SplashScreen` widget, wired it as the initial route in `main.dart`, and verified with `flutter analyze` and `flutter test` (all passing).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [83b27ff] - 2026-12-30 15:07:10 IST

- **Progression**: `dc02976` --> `620c28b` --> `83b27ff`
- **Old Commit Hash**: `dc02976`
- **New Commit Hash**: `83b27ff`
- **Timestamp (IST)**: `2026-12-30 15:07:10 IST`
- **Commit Message**: `Add application theme.`

### Progression Summary
Added the `DogParksNear` design system in `Source-Code/lib/theme/app_theme.dart` using green, white, and natural earthy colors.
Defined consistent color, spacing, radius, and typography tokens along with styled cards, buttons, inputs, chips, app bar, icons, and navigation bar themes.
Applied `AppTheme.lightTheme` in `Source-Code/lib/main.dart` and verified with `flutter analyze` and `flutter test` (all passing).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [dc02976] - 2026-12-30 15:05:30 IST

- **Progression**: `4138a5b` --> `8b5fb1e` --> `dc02976`
- **Old Commit Hash**: `4138a5b`
- **New Commit Hash**: `dc02976`
- **Timestamp (IST)**: `2026-12-30 15:05:30 IST`
- **Commit Message**: `Create application structure.`

### Progression Summary
Created the `DogParksNear` application architecture inside `Source-Code/` with `models/`, `services/`, `widgets/`, `screens/`, and `assets/` folders.
Added the `DogPark` model, in-memory `ParkService`, reusable `ParkCard` and `AmenityChip` widgets, and `AppShell`, `HomeScreen`, `ParkDetailScreen`, and `FavoritesScreen` screens.
Registered `assets/images/` and `assets/icons/` in `pubspec.yaml` and verified with `flutter analyze` and `flutter test` (all passing).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---

## [4138a5b] - 2026-12-30 15:03:00 IST

- **Progression**: `485c0e4` --> `4138a5b`
- **Old Commit Hash**: `485c0e4`
- **New Commit Hash**: `4138a5b`
- **Timestamp (IST)**: `2026-12-30 15:03:00 IST`
- **Commit Message**: `Setup DogParksNear project.`

### Progression Summary
Scaffolded the Flutter project for DogParksNear inside `Source-Code/` while preserving all existing `Common-Template` files and configurations.
Configured the Android `namespace`, `applicationId`, and `MainActivity.kt` package to `com.dogparksnear.app` and set the app display name to `DogParksNear`.
Verified the project with `flutter analyze` (no issues found) and `flutter test` (all tests passed).

### Keylogger Report
Log files are present in `setup/keylogger/Windows/logs/`.
Per repository rules, keylogger log contents were not read or displayed.
All changes in this commit were applied directly to `Source-Code/`.

---
