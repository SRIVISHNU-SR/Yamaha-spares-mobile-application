# Yamaha Spares POS: getting it onto phones

## Android APK without installing anything (GitHub)
1. Create a **private** repository on github.com.
2. Upload the contents of this folder (including the hidden `.github` folder; GitHub Desktop does this reliably).
3. Open the **Actions** tab, wait for "Build mobile apps" to finish, and download **android-apk**.
4. Unzip it, copy `app-debug.apk` to the phone, open it and allow installation.

This is a debug APK for your own shop. Builds made on different machines are signed with different keys, so before
installing a newer one you may have to uninstall the old app. **Back up first** (Settings > Back up data).
For Play Store, create a signed bundle in Android Studio.

## Build on your own computer
Needs Node.js 24+, Android Studio, and for iPhone a Mac with Xcode 26+.

    npm ci
    npm run mobile:build
    npm run android     # then press Run
    npm run ios         # Mac only: set your Team under Signing, then press Run

## iPhone
The GitHub iOS build only runs in the iOS Simulator. A real iPhone needs Xcode signing with an Apple ID
(free: the app expires after 7 days; paid Apple Developer Program: TestFlight and App Store).
Before an App Store submission, add a privacy manifest (PrivacyInfo.xcprivacy) for the Filesystem and Preferences plugins.

## First run
- Default Owner PIN is 1234. Change it in Settings (gear icon).
- Set shop name and GSTIN in Settings.
- Settings > Erase all records removes the demo data before real use.
- Data stays on that one phone. There is no sync between phones; use Back up / Restore to move it.
- The PIN hides owner screens from staff; it is not strong security.
- Printing: "Print / Save" shares the bill as an image to a printer app, WhatsApp or Files.
  Direct Bluetooth thermal printing is not included.
