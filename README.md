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
| `index.html` | Single-page site: hero, about, services, prices, video, team, salon gallery, reviews, contact, Treatwell footer |
| `styles.css` | All styling, responsive (desktop / tablet / mobile with sticky "Book" bar) |
| `i18n.js` | **All text in LT / EN / RU**, plus services, prices, team and reviews data. Edit prices here. `TREATWELL_URL` is at the top |
| `app.js` | Language switcher (remembers choice, `?lang=en` URLs), price tabs, open-now badge, click-to-load map, animations |
| `assets/img/` | Salon's own photos (from amberstudija.lt, Google Maps listing, Treatwell) |
| `assets/video/amber-studija-ad-instagram.mp4` | 20 s vertical (1080×1920) ad with original soundtrack, high quality: upload this to Instagram/Facebook/TikTok |
| `assets/video/amber-studija-ad.mp4` | Same ad, compressed (3.8 MB) for the website |
| `assets/video/ad-v2-music.wav` | The original soundtrack on its own |
| `ad/v2.html` | Ad source (scenes, text, soundtrack). Open via the local server, render video + audio, then mux with ffmpeg (see below) |
| `assets/img/svc-*.jpg` | Service-card photos from Unsplash (free Unsplash licence, commercial use allowed, no credit required). Swap for the salon's own work photos when available |
| `assets/video/hero/` | Hero film (12.5 s, no faces): wash → cut → blow-dry → curl → finished waves. Plays every time the site is opened and stops on the last frame (`hero-end.jpg` is shown instead for "reduce motion"). `hero.mp4` desktop 16:9, `hero-m.mp4` phones 9:16. Pexels clips 7575388, 6503142, 7575511, 7440181, 7440190 (free licence); sources in `raw/pexels/hero2/` |
| `assets/video/salon/` | "Salonas" section clips (8 s, muted, ~0.3–0.9 MB each) + poster frames. From Pexels (free Pexels licence, commercial use allowed, no credit required): pexels.com/video/10318433, 29256985, 3996901, 4783398, 4264883, 7575512. Originals in `raw/pexels/` |
| `raw/` | Original downloaded photos |

## Fixes compared with the old site
- Treatwell booking linked everywhere (header, hero, every service card, price list, footer block, mobile sticky bar)
- Prices updated to current Treatwell prices (the old site was years out of date)
- Mobile hero works; no heavy WordPress / slider plugins; no outdated WordPress 5.6
- Proper SEO: title/description with "Klaipėda", one H1, schema.org BeautySalon markup with rating & hours
- GDPR-friendly: no tracking cookies; Google Map loads only on click
- Team, real reviews, 4.9★ / 780 reviews social proof, "open now" indicator
- © year updates automatically

## Re-rendering the ad
1. `node server.js`, open http://localhost:5173/ad/v2.html, click **Render audio** and **Render video**
2. Mux:
```
ffmpeg -i assets/video/ad-v2-video.mp4 -i assets/video/ad-v2-music.wav -map 0:v -map 1:a -c:v libx264 -crf 17 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k -shortest -movflags +faststart assets/video/amber-studija-ad-instagram.mp4
```
