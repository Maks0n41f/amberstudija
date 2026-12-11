# Amber Studija — website redesign (concept)

A static, dependency-free redesign of amberstudija.lt. Live preview: https://maks0n41f.github.io/amberstudija/

## Run it
```
node server.js        # → http://localhost:5173
```
Or upload the folder to any static host (Netlify, Vercel, cPanel). `server.js` is only needed for local preview and for re-rendering the ad.

## What's inside
| File | Purpose |
|---|---|
| `index.html` | One page, one section per screen: hero (still frame, film on click), six services, the salon, about, team, prices, contact and hours, booking footer |
| `page.css` | The page's own styles (logo, language switch, photo crops, tablet and phone tuning) |
| `assets/system.css`, `assets/system.js`, `assets/motion/`, `assets/layout/`, `assets/ui/`, `assets/moments/`, `assets/icons/` | The design system: grid, type, buttons, nav and phone bar, hover motion, the hero film player, and the two scroll moments (the salon photo "develops", the about text highlights word by word) |
| `i18n.js` | **All text in LT / EN / RU**, plus services, prices (24 with Treatwell deep links), and team. Edit prices here. `TREATWELL_URL` is at the top |
| `app.js` | Writes the services, prices and team from `i18n.js`; language switch (remembered, `?lang=en` links); portrait film on phones; "open now" line in the page language |
| `assets/img/` | Salon's own photos; `-360/-640/-720` files are smaller copies for phones and fast loading |
| `assets/img/svc-*.jpg` | Service photos from Unsplash (stand-ins: swap for the salon's own work photos when available) |
| `assets/video/hero/` | Hero film (12.5 s, no faces): wash → cut → blow-dry → curl → waves. `hero.mp4` 16:9, `hero-m.mp4` 9:16 for phones; `hero-end.jpg` / `hero-m-end.jpg` are the still frames. Pexels clips 7575388, 6503142, 7575511, 7440181, 7440190 |
| `assets/video/amber-studija-ad*.mp4` | 20 s ad for Instagram/Facebook (not on the page) |
| `share.jpg` | Link preview image |
## Fixes compared with the old site
- Treatwell booking linked everywhere (header, hero, every service card, price list, footer block, mobile sticky bar)
- Prices updated to current Treatwell prices (the old site was years out of date)
- Mobile hero works; no heavy WordPress / slider plugins; no outdated WordPress 5.6
- Proper SEO: title/description with "Klaipėda", one H1, schema.org BeautySalon markup with rating & hours
- GDPR-friendly: no tracking cookies; Google Map loads only on click
- Team, 4.9★ / 780 reviews on Treatwell, "open now" line in LT / EN / RU
- © year updates automatically

## Re-rendering the ad
1. `node server.js`, open http://localhost:5173/ad/v2.html, click **Render audio** and **Render video**
2. Mux:
```
ffmpeg -i assets/video/ad-v2-video.mp4 -i assets/video/ad-v2-music.wav -map 0:v -map 1:a -c:v libx264 -crf 17 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k -shortest -movflags +faststart assets/video/amber-studija-ad-instagram.mp4
```
