# PharmaLinkr Mobile

Offline-first Flutter companion to the PharmaLinkr web app
(`f:/farma/PHARMACORE`). Re-uses the same REST API
(`https://api.pharmalinkr.com/api`), the same green/Montserrat brand, and the
same role/tenant model.

## Run

```bash
cd mobile
flutter pub get
flutter run            # connect a device or emulator first
```

To point at a different backend (e.g. local Django):

```bash
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8080/api
```

(then read it in `ApiClient` via `String.fromEnvironment('API_BASE_URL')` —
extend if you need it).

## Architecture

```
lib/
├── main.dart                       MultiProvider wiring + routes
└── src/
    ├── core/
    │   ├── theme/                  Colors + ThemeData (mirrors web tokens)
    │   ├── network/api_client.dart Dio + JWT + tenantId interceptor
    │   ├── storage/                Hive boxes + secure token store
    │   ├── connectivity/           Online/offline notifier
    │   └── sync/                   Queue + engine + models
    ├── data/
    │   ├── models/                 User / Medicine / Sale / Notification
    │   └── repositories/           Cache-first repos that talk to API + queue
    └── features/
        ├── auth/                   Splash + Login
        ├── dashboard/              Home shell + dashboard + bottom nav
        ├── inventory/              Filterable medicine list
        ├── sales/                  Sales list + new-sale POS
        ├── sync_status/            4-tab sync console (Overview/Pending/Failed/Synced)
        ├── notifications/          Inbox
        ├── profile/                Profile + sign-out
        └── common/                 Brand logo, banner, empty-state widgets
```

## Offline behaviour

- Every screen reads from Hive first → instant, no spinners.
- Mutations (sales, medicines, etc.) are persisted **and** enqueued in
  `SyncQueue` (a Hive-backed FIFO that survives restarts).
- `ConnectivityService` (via `connectivity_plus`) flips an `isOnline` flag.
- `SyncEngine` listens for "back online" events and drains the queue,
  retrying transient failures and surfacing terminal failures on the
  Sync Status screen.
- A slim banner at the top of every screen shows offline/syncing state and
  links straight to the Sync Status console.

## Sync Status console

`/sync` — four tabs:

| Tab      | Shows                                            |
|----------|--------------------------------------------------|
| Overview | Connection card, counts, "Sync now" button       |
| Pending  | Operations queued (offline) or in flight         |
| Failed   | Operations that returned a terminal error + Retry/Discard |
| Synced   | Recently completed history (clearable)           |
