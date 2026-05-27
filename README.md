# Food QR Scanner

Lightweight Next.js app for meal QR validation with Google Sheets and Google Apps Script.

## Flow

1. Each guest has a QR code containing their `GuestID`.
2. A volunteer opens the app, enters their name, selects the meal, and taps `Start Scan`.
3. The app sends `guestId`, `meal`, and `volunteer` to the Apps Script API.
4. Apps Script checks the `Guests` sheet.
5. If the selected meal is not collected yet, it marks it allowed and stores the scan time.
6. If already collected, it rejects the scan and shows the previous scan time like `At 2.30 PM, on 27.05`.

## Google Sheet Format

The guest sheet name must be:

```text
Guests
```

Header row example:

```text
GuestID | Name | Meal1 | Meal1_Time | Meal2 | Meal2_Time | Meal3 | Meal3_Time | Meal4 | Meal4_Time | Meal5 | Meal5_Time | Meal6 | Meal6_Time | Meal7 | Meal7_Time | Meal8 | Meal8_Time
```

The log sheet name must be:

```text
ScanLog
```

Recommended log headers:

```text
Timestamp | Date | Time | Guest ID | Guest Name | Meal | Volunteer | Status | Previous Scan
```

## Apps Script

1. Open Google Apps Script from the Google Sheet.
2. Paste the contents of `code.gs`.
3. Deploy as a web app.
4. Use access setting that allows the deployed app to receive requests.
5. After every `code.gs` change, redeploy the Apps Script web app.

## Next.js App

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

Build:

```bash
npm run build
```

The Apps Script URL is set in `pages/api/validate.ts`.

## Notes

- Volunteer name is saved in browser local storage.
- Camera starts only after pressing `Start Scan`.
- Press `Stop Scan` to fully stop the camera.
- The QR code value must match the `GuestID` cell exactly.
