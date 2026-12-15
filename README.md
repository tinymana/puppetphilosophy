# PPN: Puppet Philosophy Network

Three puppets argue philosophy in a library after closing time. This repo holds the website and the live 3D stage.

## Put the site online

1. On GitHub, open **Settings > Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**, and save.
3. After a minute or two the site is at https://tinymana.github.io/puppetphilosophy/

For a custom domain, add it on the same page, then set `og:image` in `index.html` to the full web address of `media/share.jpg` so link previews show the cast.

## What's here

| Path | What it is |
| --- | --- |
| `index.html`, `style.css`, `site.js` | The website. Plain files, no build step. |
| `questions.js` | The ten questions and their dialogue. Add an entry and the page picks it up. |
| `media/` | Videos, portraits and logo |
| `stage/cold-open/` | The opening scene, drawn live in 3D |
| `stage/cast/` | The silent cast scene, drawn live in 3D |
| `stage/assets/` | Packed puppets, library set, sound and timing |
| `stage/src/` | Readable source for the stage. `stage/app.js` is built from it. |

## The cast

- **Otis**: charming British opportunist
- **Bea**: former stage manager, deadpan
- **Winnie Tally**: consequentialist with an adding machine

## Run it on your computer

The stage has to be served, not opened as a file:

```
python3 -m http.server 8000
```

Then open http://localhost:8000/ or http://localhost:8000/stage/cold-open/
