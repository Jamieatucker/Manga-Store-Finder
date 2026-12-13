# Install Manga Store Finder on Mobile

Manga Store Finder is a Progressive Web App (PWA). You can add it to your home screen and open it like a regular app. You need a modern browser and a network connection the first time you visit the site (later visits can use the cached app shell).

## Before you start

1. Open the live Manga Store Finder URL in your phone’s browser:  
   `https://jamieatucker.github.io/Manga-Store-Finder/index.html`  
   (Safari on iPhone, Chrome on Android). Do **not** open `https://jamieatucker.github.io/` — that path is a 404.
2. Wait until the page loads fully (map and search form visible).
3. Use **HTTPS** (required for install prompts on most devices). Local `localhost` works for development only.

---

## iPhone / iPad (Safari)

Chrome and Firefox on iOS use the same system WebKit engine; **Add to Home Screen** is most reliable in Safari.

1. Open Manga Store Finder in **Safari**.
2. Tap the **Share** button (square with an upward arrow).
3. Scroll the share sheet and tap **Add to Home Screen**.
4. Confirm the name (Manga Store Finder) and tap **Add**.
5. Find the new icon on your Home Screen and open it. It launches in a standalone window without the Safari toolbar.

**Tips**

- If you do not see “Add to Home Screen,” swipe the share sheet horizontally or tap **Edit Actions** to enable it.
- Updating the app: reopen `.../Manga-Store-Finder/index.html` in Safari after a deploy, then **delete the old Home Screen icon and add it again**. iOS freezes the Web Clip URL at install time; an old icon can keep opening the Pages root 404 forever.

---

## Android (Chrome)

1. Open Manga Store Finder in **Chrome**.
2. Tap the **⋮** menu (top right).
3. Tap **Install app** or **Add to Home screen** / **Install page as app** (wording varies by Chrome version).
4. Confirm **Install**.
5. Open the app from your Home Screen or app drawer. It runs in standalone mode.

**Alternate path**

- Chrome may show an **Install** banner or icon in the address bar. Tap it and confirm.

**Tips**

- If Install is missing, the site may not meet PWA criteria yet (HTTPS, valid `manifest.json`, service worker). Use a production/GitHub Pages URL rather than a raw `file://` link.
- To uninstall: long-press the icon → **Uninstall** / **Remove**, or clear the site in Chrome site settings.

---

## Other Android browsers

- **Samsung Internet:** Menu → **Add page to** → **Home screen**.
- **Firefox for Android:** Menu → **Install** (when offered) or **Add to Home screen**.

---

## What “installed” means

- The app icon uses the Manga Store Finder logo.
- The shell (HTML/CSS/JS icons) can load offline via the service worker; **live store search** still needs network access to OpenStreetMap services unless results are already cached on your device.
- Notifications and background sync are not part of this app.

---

## Troubleshooting

| Issue | What to try |
|-------|-------------|
| No Install / Add to Home Screen option | Use Safari (iOS) or Chrome (Android); confirm HTTPS; hard-refresh the page. |
| Icon missing or old | Delete the Home Screen shortcut and add it again after a fresh visit. |
| 404 after opening from Home Screen | Delete the icon, open `https://jamieatucker.github.io/Manga-Store-Finder/index.html` in Safari (confirm the map loads), then Add to Home Screen again. |
| Map blank after install | Allow network access; check that OSM tiles are not blocked by a VPN/content filter. |
| Search fails offline | Expected for new searches; cached city/ZIP results may still appear if you searched them recently. |
