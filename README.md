# Grayjay for Samsung Tizen TVs (unofficial thin client)

Not affiliated with FUTO. Grayjay and its icon belong to FUTO; this is a personal build for one TV.

A small Tizen web app that opens the web UI of a Grayjay server, in the same way jellyfin-tizen opens
Jellyfin. Plugins, sign-ins, YouTube stream handling and the media proxy all run on the server; the TV
only renders the UI and plays DASH through the browser.

Needs a Grayjay server built and deployed with [grayjay-server](https://github.com/slickwarren/grayjay-server),
which patches FUTO's Grayjay Desktop and runs it with `--server`. The patches add token pairing, fix the
WebSocket host, serve remote players through a fixed-port media proxy (11339), and make the UI work
with a TV remote (D-pad, Back, media keys, the on-screen keyboard and the player controls).

## Build and install

1. `cp server.env.example server.env` and fill in the server URL and its token
   (`docker exec grayjay cat /data/Grayjay/server_token`).
2. `./build.sh` signs with the active Tizen security profile and writes `Grayjay.wgt`.
3. `~/tizen-studio/tools/ide/bin/tizen install -n Grayjay.wgt -s <tv-ip>:26101`

`config.js` and `Grayjay.wgt` contain the token, so both are git-ignored. Anyone holding the token can
use the server, so treat the .wgt like a password and rebuild after rotating the token (delete
`server_token` on the server and restart it).

## On the TV

- Arrows and Enter move around the UI and select (the server runs with `--input-source=keyboard`).
- Back goes back (the server's patches map it to Escape). Use Home to leave the app.
- Play/Pause, Fast-forward and Rewind on the remote map to the player's Space, L and J keys.

## License

`icon.png` is Grayjay's icon, © FUTO Holdings, Inc., copied unchanged from upstream's
`Grayjay.Desktop.CEF/grayjay.png`. It is under the Source First License 1.1, and
[`GRAYJAY-LICENSE.md`](GRAYJAY-LICENSE.md) is a copy of those terms. The license asks that they travel
with any part of the software, so `build.sh` packs that file into `Grayjay.wgt` next to the icon.
