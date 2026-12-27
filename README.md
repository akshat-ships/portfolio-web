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

1. Fill every dashed box, then delete its `data-gap` paragraph marker. A production build on Vercel stops while any remain. Preview builds still work.
2. Once every sentence is approved, remove the `noindex` line from `index.html` and `loanpro/index.html`, so search engines can list the site.
# portfolio-web
