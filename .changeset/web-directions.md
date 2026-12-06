---
'@gugell/navigation-apps': minor
---

`directionsWebUrl` is the link for a web page: it points at the coordinates when there is a point
(never the name, which Google searches for), else the address, and sets the travel mode only when
one is given, so the maps app keeps the visitor's own choice. The navigation pack's browser row and
fallback use it too. `getWebFallbackUrl` (Yayando's frozen launcher fallback) is unchanged.
