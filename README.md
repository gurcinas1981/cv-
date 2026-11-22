# Tomas Gurcinas | Professional Work Portfolio project page

Stoneleigh Farm is Project 01. The page is a buildless static template with a shared stylesheet and renderer.

1. Copy `dist/projects/stoneleigh-farm/` to a new folder under `dist/projects/`.
2. Update the title, description metadata, and project number in the new folder's `index.html` for the initial page load.
3. Update the project description, role and timeline in the page HTML. Set the project title, number and hero media in that folder’s `project.js`.
4. Add project media to the new folder and reference it using relative URLs. Link the main portfolio’s project card to the new folder.

The optional hero image doubles as the video poster. Set `hero.loop` to `true` for a muted, looping background video with a pause control. The poster is shown before playback and when autoplay is disabled by the visitor’s motion preference. Set `hero.video` for a browser-playable file and `hero.captions` for a WebVTT file when the video has speech or relevant audio. Gallery images open in a keyboard-accessible dialog. Drawings link directly to their supplied files.

| List | Fields |
| --- | --- |
| `milestones` | `title`, optional `dateLabel`, `date` (ISO), `detail` |
| `visuals` | `image`, optional `alt`, `caption`, `video`, `captions` |
| `drawings` | `title`, `file` |

Empty lists display clear placeholders. Both the hero credit and the illustrated cover can be replaced when actual project media is added.

## Deploy the full portfolio

Serve `dist/` as a static site. The homepage, project routes, images, drawings, fonts and interactive viewers are included. There is no build step or external runtime dependency. For a local preview, use `python3 -m http.server 4173 --directory dist`.

## Shared design system

- Space Grotesk headlines, DM Sans body text and JetBrains Mono technical metadata. The homepage’s Hermes House narrative keeps its Baskerville-style serif treatment. The three webfonts are self-hosted, with licence text in `dist/assets/fonts/`.
- Alabaster `#F8F8F6`, charcoal `#141414`, slate `#666666`, warm bronze `#765C43` and 1px 8%-ink hairlines.
- Type scales from 2.7 to 7.4rem for project titles, 1.85 to 4rem for section titles, 1.3 to 2rem for card titles and 1 to 1.125rem for body copy. Main reading columns are capped at 65ch with 1.6 line height.
- Shared layout and motion live in `dist/assets/studio.css` and `dist/assets/studio.js`. Animation defaults to `cubic-bezier(.16, 1, .3, 1)`; the 1.03× card zoom takes 700ms, reveals 690ms and filter movement 480ms. Reduced-motion settings disable decorative movement.
- Shared image and CAD zoom live in `dist/assets/portfolio-viewers.js` and `dist/assets/drawing-viewer.js`. Visitors can inspect boards by click, pinch, or zoom controls and still open the supplied PDFs.

## Prepare images and documents

The transport formats are WebP for images, H.264 MP4 for films and retained vector PDFs for drawings. Imaging and PDF tools run locally and are separate from the site.

```sh
python3 -m pip install Pillow 'PyMuPDF>=1.24'
python3 scripts/optimize-assets.py --help
python3 scripts/optimize-pdf.py --help
```

Keep full-resolution originals for the lightbox and PDF actions. Use responsive variants on cards and inline previews. If the site is deployed on a different domain, update canonical URLs, social images, structured data, robots.txt and sitemap.xml together.

The hosted portfolio is owner-only. Public search indexing and unauthenticated social previews require a public deployment.
