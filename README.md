# Accubirdie

Golf weather for Pitt Meadows, Burnaby Mountain and South Vancouver (Marine Drive and Point Grey).

- `index.html` is the whole page: planner, what to wear, radar and wind.
- `scene.js` draws the 3D golf green in the header, using the weather at the chosen tee time.

It is a plain static site with no build step. Weather loads in the visitor's browser from MET Norway (Yr), Open-Meteo, Environment and Climate Change Canada, LibreWXR and RainViewer (backup).
