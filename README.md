# Opening Act

A musician life and career simulator that runs in the browser. Start as a nobody in Marlow Bay, write songs that play back with a synthesised band, record and release them, and play live shows as a four-lane rhythm game. Around the music there are fans, news, friends, dating, day jobs, money, property and your own label, plus streaming playlists, songs for films and adverts, merch and award nights.

**Play:** https://eltschu.github.io/melodih/

It is plain HTML, CSS and JavaScript with no build step. To run it locally:

```
python3 -m http.server 8000
```

then open http://localhost:8000.

- `js/data.js`, `js/data2.js`: the content
- `js/sim.js`, `js/world.js`, `js/life.js`, `js/biz.js`: the simulation, with no page code in it (`biz.js` holds streaming services, screen and brand deals, merch and award season)
- `js/music.js`: song generation, song reading and the Web Audio band
- `js/art.js`, `js/people.js`, `js/venues.js`, `js/places.js`, `js/design.js`: every picture, drawn as SVG
- `js/gig.js`: the live show
- `js/ui.js`, `js/views.js`, `js/lifeviews.js`, `js/bizviews.js`, `js/studio.js`, `js/app.js`: the pages
- `js/shell.js`, `sw.js`, `manifest.webmanifest`: fullscreen, install and offline play

Careers save in the player's own browser. The streaming services, brands, films and awards are invented. Real artists named in the game are not involved and have not endorsed it.

Fonts: Shrikhand and Instrument Sans, under the SIL Open Font License (see `fonts/`).
