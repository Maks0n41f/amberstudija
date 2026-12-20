# Amber Studija — website redesign (concept)

A static, dependency-free redesign of amberstudija.lt. It's a pitch demo; nothing is deployed.

## Run it
```
node server.js        # → http://localhost:5173
```
Or upload the folder to any static host (Netlify, Vercel, cPanel). `server.js` is only needed for local preview and for re-rendering the ad.

## What's inside
| File | Purpose |
|---|---|
| `index.html` | Single-page site: hero, strip, intro, services, team, prices, online booking, questions, map, footer |
| `styles.css` | All styling, responsive (desktop / tablet / mobile with sticky "Book" bar) |
| `i18n.js` | **All text in LT / EN / RU**, plus services, prices and team data. Edit prices here. `TREATWELL_URL` is at the top |
| `app.js` | Language switcher (remembers choice, `?lang=en` URLs), price tabs, open-now line, team arrows, hair film (plays only while on screen) |
| `assets/img/` | Salon's own photos (from amberstudija.lt, Google Maps listing, Treatwell) |
| `assets/video/amber-studija-ad-instagram.mp4` | 20 s vertical (1080×1920) ad with original soundtrack, high quality: upload this to Instagram/Facebook/TikTok |
| `assets/video/amber-studija-ad.mp4` | Same ad, compressed (3.8 MB) for the website |
| `assets/video/ad-v2-music.wav` | The original soundtrack on its own |
| `ad/v2.html` | Ad source (scenes, text, soundtrack). Open via the local server, render video + audio, then mux with ffmpeg (see below) |
| `assets/img/svc-*.jpg` | Service-card photos from Unsplash (free Unsplash licence, commercial use allowed, no credit required). Swap for the salon's own work photos when available |
| `assets/video/hero/` | Hero film (12.5 s, no faces): wash → cut → blow-dry → curl → finished waves. The page uses the square copy `film-square.mp4` in the booking block. `hero.mp4` desktop 16:9, `hero-m.mp4` phones 9:16. Pexels clips 7575388, 6503142, 7575511, 7440181, 7440190 (free licence); sources in `raw/pexels/hero2/` |
| `assets/video/salon/` | Clips (the page uses only their poster frames) (8 s, muted, ~0.3–0.9 MB each) + poster frames. From Pexels (free Pexels licence, commercial use allowed, no credit required): pexels.com/video/10318433, 29256985, 3996901, 4783398, 4264883, 7575512. Originals in `raw/pexels/` |
| `assets/img/hero-blonde.webp`, `hero-blonde-s.webp` | Hero portrait: the photo the salon already used on its old site (`assets/img/model.jpg`), cut out. The old dark-haired portrait `hero-girl*.webp` is no longer used, so its footer credit was removed |
| `assets/fonts/` | The four fonts (Bodoni Moda, Oranienbaum, Manrope, Great Vibes; SIL Open Font License) served from the site itself, so no visitor data goes to Google. Latin, Lithuanian and Cyrillic letters only |
| `assets/img/hair-wine.webp` | Drawn hair texture behind the intro text, not a photo |
| `assets/img/*-s.webp` | Smaller copies used on the page |
| `raw/` | Original downloaded photos |

## Fixes compared with the old site
- Treatwell booking linked everywhere (header, hero, every service card, price list, footer block, mobile sticky bar)
- Prices updated to current Treatwell prices (the old site was years out of date)
- Mobile hero works; no heavy WordPress / slider plugins; no outdated WordPress 5.6
- Proper SEO: title/description with "Klaipėda", one H1, schema.org BeautySalon markup with rating & hours
- GDPR-friendly: no tracking cookies, the map is a local picture, the Google map loads only on click
- Team, 4.9★ / 782 reviews social proof, "open now" indicator
- © year updates automatically

## Re-rendering the ad
1. `node server.js`, open http://localhost:5173/ad/v2.html, click **Render audio** and **Render video**
2. Mux:
```
ffmpeg -i assets/video/ad-v2-video.mp4 -i assets/video/ad-v2-music.wav -map 0:v -map 1:a -c:v libx264 -crf 17 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k -shortest -movflags +faststart assets/video/amber-studija-ad-instagram.mp4
```

## WordPress theme

| Path | What it is |
|---|---|
| `wordpress/src/` | Theme source (PHP, `js/site.js`). Edit here |
| `wordpress/build.js` | `node wordpress/build.js` builds the theme from `src/`, `styles.css`, `i18n.js` and the images |
| `wordpress/amber-studija/` | Built theme. Do not edit, it is overwritten |
| `wordpress/amber-studija.zip` | Upload in WordPress: Appearance > Themes > Add New > Upload Theme |

Activation fills the lists once (masters, services, prices, questions). They are edited in the admin menu Amber Studija, together with the texts and contacts. Languages: `/` is LT, `/?lang=en`, `/?lang=ru`. Needs WordPress 6.3+ and PHP 7.4+.
