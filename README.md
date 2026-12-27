# Akshat Jain, portfolio

A static site built with Vite and three.js. It has no server and no database.

    npm install
    npm run dev      # open the address it prints
    npm run build    # writes the finished site to dist/

## Where things are

- `index.html` and `loanpro/index.html` hold most of the text. The words inside the interactive scenes are at the top of each file in `src/home/` and `src/loanpro/`.
- `src/home/` has one file per project scene, plus `gallery.js` for the opening.
- `src/kit.js` is the shared 3D setup.
- `docs/` is private and is ignored by Git, so your résumés and photo are never uploaded.

## Before it goes public

The `noindex` line in `index.html` and `loanpro/index.html` asks search engines not to list the site. Remove it from both files once every sentence is approved.

If a paragraph still needs words, add `data-gap` to it. A production build on Vercel stops until the marker is gone. Preview builds still work.
# portfolio-web
