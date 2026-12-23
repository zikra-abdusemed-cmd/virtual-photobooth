# Little Booth

Little Booth is a temporary two-person photobooth. The camera call uses direct WebRTC between the two browsers; no video relay service is configured. PeerJS Cloud only helps the browsers exchange connection details. Camera feeds are encrypted in transit, and captures, strip decoration, and downloads are composed in the browsers. The app does not upload or save captured photos.

## Run locally

```sh
npm install
npm run dev
```

Camera access works on localhost. No provider API key or TURN account is required. The browsers use public STUN servers to discover direct network paths. Direct calls can fail on networks that require TURN relaying.

## Live connection notes

PeerJS Cloud exchanges connection details, while the camera media travels directly between peers when their networks permit it. Google and Cloudflare STUN servers help discover direct network paths; they do not relay the camera stream. No TURN fallback is configured, so some restrictive or carrier-grade NAT networks may not connect.
