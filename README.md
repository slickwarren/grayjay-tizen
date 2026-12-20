# Grayjay for Samsung Tizen TVs (unofficial thin client)

Not affiliated with FUTO. Grayjay and its icon belong to FUTO. Please don't report problems with this app to them.

A small Tizen web app that opens the web UI of a Grayjay server, in the same way jellyfin-tizen opens
Jellyfin. Plugins, sign-ins, YouTube stream handling and the media proxy all run on the server; the TV
only renders the UI and plays DASH through the browser.

Needs a Grayjay server built and deployed with [grayjay-server](https://github.com/slickwarren/grayjay-server),
which patches FUTO's Grayjay Desktop and runs it with `--server`. The patches add token pairing, fix the
WebSocket host, serve remote players through a fixed-port media proxy (11339), and make the UI work
with a TV remote (D-pad, Back, media keys, the on-screen keyboard and the player controls).

Tested on one TV, a Samsung QN65S90D (2024, Tizen 8.0), in daily use since December 2026. Other Samsung
Tizen TVs should work the same way, but nobody has tried them yet. It's a personal project shared as is:
issues are welcome, but there's no promise of fixes.

## What you need

- A Grayjay server built and running with [grayjay-server](https://github.com/slickwarren/grayjay-server),
  and its token.
- A computer on the same network as the TV, with Node.js and Tizen Studio.
- A Samsung account, to create the certificate the TV requires.

## Set up the TV and your computer (once)

These are Samsung's usual steps for installing your own app on a TV. Samsung's pages linked below have the
details and screenshots.

1. **Tizen Studio:** install it, then in its Package Manager open the **Extension SDK** tab and install
   **TV Extensions** and **Samsung Certificate Extension**
   ([Installing TV SDK](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/installing-tv-sdk.html)).
2. **Developer Mode on the TV:** open **Apps**, then **App Settings**, and enter `12345` with the remote. Turn
   **Developer mode** on, enter your computer's IP address, choose OK, and restart the TV
   ([TV Device](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html)).
3. **Connect to the TV:** `~/tizen-studio/tools/sdb connect <tv-ip>`. `sdb devices` then lists it.
4. **Certificate:** open Certificate Manager (`~/tizen-studio/tools/certificate-manager/certificate-manager`)
   and create a **Samsung** certificate profile, signing in with your Samsung account. When it asks for the
   distributor certificate, add the connected TV's device ID (DUID) with the **+** next to it
   ([Creating Certificates](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html)).
   Keep that profile active: `build.sh` signs with it.
   Keep the author certificate file (`author.p12`) and its password safe. The distributor certificate
   expires; renewing it with the same author certificate lets the app update in place, while a new author
   certificate means uninstalling the app from the TV first.
5. **Allow installs from that certificate:** `~/tizen-studio/tools/ide/bin/tizen install-permit -t <device>`,
   with the device name from `sdb devices`.

## Build and install

1. `cp server.env.example server.env` and fill in the server URL and its token
   (`docker exec grayjay cat /data/Grayjay/server_token`).
2. `./build.sh` signs with the active Tizen security profile and writes `Grayjay.wgt`.
3. `~/tizen-studio/tools/ide/bin/tizen install -n Grayjay.wgt -s <tv-ip>:26101`

If the install fails with "Certificate in signature was expired", renew the distributor certificate in
Certificate Manager (keep the same author certificate), then build and install again.

`config.js` and `Grayjay.wgt` contain the token, so both are git-ignored. Anyone holding the token can
use the server, so treat the .wgt like a password and rebuild after rotating the token (delete
`server_token` on the server and restart it).

## On the TV

- Each time it starts, Grayjay shows tips for the remote: how to get the mini player back to full screen,
  the keys during a video, syncing with your phone, and captions. Tick **Don't show these tips when Grayjay
  starts** to stop them. **Settings**, then **TV Tips**, shows them again. They need a server built with
  grayjay-server's patch 0013.
- Arrows and Enter move around the UI and select (the server runs with `--input-source=keyboard`).
- Back goes back (the server's patches map it to Escape). Use Home to leave the app.
- Play/Pause, Fast-forward and Rewind on the remote map to the player's Space, L and J keys.
- To have captions on for every video, turn on **Captions by Default** under **Settings**, then **Player**.
  **Caption Size**, just below it, makes them larger (on a big TV, try 200% first).
  They need a server built with grayjay-server's patches 0009 and 0010.

## License

`icon.png` is Grayjay's icon, © FUTO Holdings, Inc., copied unchanged from upstream's
`Grayjay.Desktop.CEF/grayjay.png`. It is under the Source First License 1.1, and
[`GRAYJAY-LICENSE.md`](GRAYJAY-LICENSE.md) is a copy of those terms. The license asks that they travel
with any part of the software, so `build.sh` packs that file into `Grayjay.wgt` next to the icon.
