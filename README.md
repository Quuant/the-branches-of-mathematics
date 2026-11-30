# The Branches of Mathematics

[Open the illustrated field guide](https://quuant.github.io/the-branches-of-mathematics/)

An illustrated field guide for independent learners of pure mathematics. Follow a prerequisite path through 35 subjects, open a folio to explore its animated illustration, and see what the subject lets you do. The tree describes one route through the material. Many mathematics courses take a different order.

## Open the guide

Open `index.html` in a browser. The guide works offline. Bookmarks and learning progress are saved in the browser you use to read it.

## Edit and build

- **Subject descriptions and prerequisites** live in `src/curriculum.json`. Each subject has a stable ID. A prerequisite refers to another subject by its ID and explains what it contributes.
- **The page layout** lives in `src/atlas.html`. The stylesheets in `src/styles/` control the foldout, facing pages, and reading room.
- **Illustrations and interactions** live in `src/scripts/`. The images and ornaments live in `src/art/`.

Run the build from the repository root with Python 3:

```sh
python build.py
```

The build embeds the curriculum, scripts, styles, and artwork in `index.html`. Open the rebuilt file to check your changes. Commit the edited sources and the generated `index.html` together so readers can open the latest edition straight from a checkout.

## Push to GitHub

Create an empty GitHub repository under your account. Copy its HTTPS or SSH URL, then run these commands from this folder, replacing `YOUR-REPOSITORY-URL` with that URL.

```sh
git remote add origin YOUR-REPOSITORY-URL
git push -u origin main
```
