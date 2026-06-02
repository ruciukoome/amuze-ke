# Fix QR Scanner UX

## Problem

`QRScannerDialog` uses `Html5QrcodeScanner`, which renders its own "Request Camera Permission → choose file / drop image / scan via camera" UI. After picking "Scan via camera," it re-prompts for permission instead of opening the camera, because the `getUserMedia` call happens after several async UI steps and loses the user-gesture context (a known browser security behavior).

## Goal

One tap on "Scan QR" opens the back camera directly. Remember the staff member's chosen input mode (camera vs upload) and the selected camera so subsequent scans skip every chooser. Provide a small "Change camera / Upload image instead" link for the edge cases.

## Changes

### 1. Rewrite `src/components/attendance/QRScannerDialog.tsx`

- Drop `Html5QrcodeScanner` (which owns the chooser UI). Use the lower-level `Html5Qrcode` class directly so we control rendering.
- On dialog open:
  1. Read `localStorage` keys `qrScan.mode` (`'camera' | 'upload'`) and `qrScan.cameraId`.
  2. If mode is `camera` (default): proactively check `navigator.permissions.query({ name: 'camera' })`. If `granted`, immediately call `Html5Qrcode.start(savedCameraId ?? { facingMode: { ideal: 'environment' } }, …)`. If `prompt`, the same call will trigger the native browser prompt once — no intermediate UI.
  3. If mode is `upload`: render only the file input.
- Persist the working camera id after a successful start so subsequent opens skip enumeration.
- Show a compact footer with: "Using camera ▾" dropdown (lists available cameras from `Html5Qrcode.getCameras()`) and an "Upload image instead" link. Selecting either updates `localStorage` and restarts the scanner in the new mode.
- Handle errors with friendly messages: `NotAllowedError` → "Camera blocked. Enable it in your browser settings."; `NotFoundError` → "No camera found — upload an image instead." (auto-switches to upload mode); `NotReadableError` → "Camera is in use by another app."
- On unmount / close / successful scan: `html5Qrcode.stop().then(() => html5Qrcode.clear())`. Guard against double-stop.
- Keep the existing `onScanSuccess(decodedText)` contract so `DailyOperationsView` and `AttendanceMarkingTab` need no changes.

### 2. Preserve user-gesture chain at call sites

Audit `DailyOperationsView.tsx` and `AttendanceMarkingTab.tsx` to confirm the "Scan QR" button's `onClick` opens the dialog synchronously (no `await` before `setOpen(true)`). If any awaits exist before opening, hoist them so the dialog opens immediately and any data fetch happens in parallel. This keeps the eventual `getUserMedia` call attributable to the original gesture on browsers that enforce it.

### 3. localStorage keys

- `qrScan.mode`: `'camera' | 'upload'` (default `'camera'`)
- `qrScan.cameraId`: string device id of last working camera
- Reset `cameraId` automatically if `Html5Qrcode.start` fails with `NotFoundError` for that id.

## Out of scope

No design/color changes. No backend changes. `RegistrationScan.tsx` (the page the QR resolves to) and `attendanceService` are untouched.

## Technical notes

- `Html5Qrcode` (not `Html5QrcodeScanner`) is already in the installed `html5-qrcode` package — no new dependency.
- Use `{ facingMode: { ideal: 'environment' } }` as the default constraint so mobile defaults to the rear camera.
- Render the live video into a `<div id="qr-reader-live" />` sized via Tailwind; html5-qrcode injects its own `<video>` inside.
