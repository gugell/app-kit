---
'@gugell/nitro-app': patch
---

0.3.0 shipped without its built `dist`, so the `nitro-app` command was missing. Every package with a
build now builds in the release step and before it is packed.
