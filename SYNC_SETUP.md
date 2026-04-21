# Shared Sync Setup

This project now supports shared player data across browsers/devices using `sync-server.js`.

## 1) Start the sync server

From `mc-tiers-web`:

```powershell
node sync-server.js
```

or

```powershell
npm run start:sync
```

Default URL:

`http://localhost:3000`

## 2) Use the same API URL in every browser/device

Open the site, go to:

`Admin > Sync Settings`

Set `Shared API URL` and click `Save URL`.

Examples:

- Same computer (Chrome + Zen): `http://localhost:3000`
- Another device on same Wi-Fi: `http://<YOUR-PC-LAN-IP>:3000`

## 3) Optional write protection

Set env var before starting server:

```powershell
$env:ADMIN_TOKEN=\"your-secret\"; node sync-server.js
```

Then include header `x-admin-token` in your own API clients if needed.
