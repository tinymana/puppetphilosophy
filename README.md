# PPN: Puppet Philosophy Network

Three puppets argue philosophy in a library after closing time. This repo holds the website and the live 3D stage.

## Put the site online

1. On GitHub, open **Settings > Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**, and save.
3. After a minute or two the site is at https://tinymana.github.io/puppetphilosophy/

For a custom domain, add it on the same page, then change the `og:image` address in `index.html` to match so link previews still show the cast.

## What's here

| Path | What it is |
| --- | --- |
| `index.html`, `style.css`, `site.js` | The website. Plain files, no build step. |
| `questions.js` | The ten questions and their dialogue. Add an entry and the page picks it up. |
| `media/` | Videos, portraits and logo |
| `stage/cold-open/` | The opening scene, drawn live in 3D |
| `stage/act-one/` | Act one, The ukulele, live in 3D |
| `stage/act-two/` | Act two, The medicine, live in 3D |
| `stage/act-three/` | Act three, The gift, and the closing case, live in 3D |
| `stage/cast/` | The silent cast scene, drawn live in 3D |
| `stream/` | Plays every scene in order, nonstop, with no clicks. For OBS. Add new scenes to `SCENES` |
| `stage/assets/` | Packed puppets, library set, sound and timing |
| `stage/src/` | Readable source for the stage. `stage/app.js` is built from it. |

## The cast

- **Otis**: charming British opportunist
- **Bea**: former stage manager, deadpan
- **Winnie Tally**: consequentialist with an adding machine

## Save an episode as a video

Open a stage page in Chrome on a computer and press **Save video**. It plays the scene once and downloads a 1080p file with captions and sound. Keep the tab in front until it finishes.

## Run it on your computer

The stage has to be served, not opened as a file:

```
python3 -m http.server 8000
```

Then open http://localhost:8000/ or http://localhost:8000/stage/cold-open/
