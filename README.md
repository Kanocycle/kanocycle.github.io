# Zijun Wang — personal website

Static HTML and CSS for the existing GitHub Pages repository. No build, third-party scripts, fonts, or media are required for the new pages.

- `index.html`: default academic homepage.
- `life.html`: personal page; enter using the moon in the top-right header.
- `styles.css`: shared responsive styles.
- `blogs/`: archived notes, currently not linked from the homepage.

Preview with `python -m http.server 8000`, then open http://localhost:8000.

Edit everyday text and links in `content.js`, appearance in `styles.css`, and page structure in the HTML files. See [EDITING.md](EDITING.md) for a Chinese editing guide and the moon-phase approximation details. The personal page is public; its noindex tag is only a request to search engines.

Legacy assets were removed from the working tree; Git history still retains them. This change does not rewrite history. Deploy the updated checkout through the existing GitHub Pages setup to update the public site.
