# JarviStark website and browser planner

[Website](https://theponytailguy.github.io/Jarvistark/) · [Planner](https://theponytailguy.github.io/Jarvistark/demo/) · [Sitemap](https://theponytailguy.github.io/Jarvistark/sitemap.xml)

The website provides a browser demo, setup instructions and a searchable catalog. The demo uses local browser storage, sample projects and deterministic planning rules. The installed plugin uses a coding host to implement tasks and run commands.

## Develop and preview

From the repository root, use Node.js 22 or newer with the pinned pnpm version.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm --filter @jarvistark/web dev
```

For the production layout, run the build and open the preview server at `/Jarvistark/`.

```sh
corepack pnpm build:demo
corepack pnpm --filter @jarvistark/web exec vite preview --base /Jarvistark/
```

## Maintain the public pages

- Edit titles, descriptions and host-specific instructions in [site.ts](src/site.ts). The plugin manifest supplies the version for downloads. Publish matching release assets before updating the live site.
- [Catalog.tsx](src/Catalog.tsx) reads the same roles and skills as the CLI. To add a page, register its path in [site.ts](src/site.ts) and render it in [routes.tsx](src/routes.tsx).
- [build-site.mjs](build-site.mjs) renders static HTML, sets canonical URLs and social metadata, writes the sitemap and validates internal navigation. The build fails on missing anchors, duplicate titles or descriptions and missing preview assets.
- [preview.jpg](public/preview.jpg) is the 1280 × 640 share image and repository banner. It uses the same raven illustration as the landing page.
- Production defaults to `https://theponytailguy.github.io/Jarvistark/`. To build for another deployment, set `JARVISTARK_SITE_URL` to its full HTTPS address including the trailing slash.

## Publish updates

GitHub Pages serves the root of the [gh-pages branch](https://github.com/theponytailguy/Jarvistark/tree/gh-pages). The main branch stores editable source. Its CI checks the site build. To update the live deployment, publish the **contents** of `apps/web/dist/` from a tested build at the root of `gh-pages`, including `.nojekyll`. Keep the source checkout separate from the publication branch. Check the [Pages deployment](https://github.com/theponytailguy/Jarvistark/actions?query=branch%3Agh-pages) and open a nested setup guide directly to verify asset paths.
