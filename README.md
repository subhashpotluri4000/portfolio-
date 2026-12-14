# P.V.S Subhash · Portfolio

Personal portfolio with a cinema "Director's Cut" theme: an editing-room look, a projector light beam, 3D screens, film grain and an end-credits roll.

- Plain HTML and CSS, plus one small JavaScript bundle (about 30 KB zipped) built with the Motion animation library and a tiny WebGL light beam.
- Fast on phones: the light beam renders at reduced resolution and pauses when off screen; the custom cursor, tilt and magnetic effects run only with a mouse.
- Respects the "reduce motion" setting.
- Hosted on Vercel.

## Edit and rebuild
- Change the page in `index.html` and the look in `styles.css`.
- Interactive code lives in `src/main.js`. After changing it, run `npm install` once and then `npm run build` to update `main.js`.
- MOVA screenshots in `assets/` use sample data only. Never add Admin screens.
