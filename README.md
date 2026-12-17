# StarMita

A simple, customizable browser start page. React + Vite.

- Wallpaper: built-in, uploaded, or from a URL
- Filters: blur, brightness, contrast, saturation, hue, grayscale, color overlay
- Search: Startpage (default), Google, DuckDuckGo, Bing, Brave, or a custom URL

Settings are stored in your browser only.

## Run locally

```sh
npm install
npm run dev
```

## Host on GitHub Pages

1. Create a repository on GitHub and push this folder to its `main` branch.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes the page on every push. It will be at `https://<username>.github.io/<repo>/`.

Then set that URL as your browser's homepage (or as the new tab page, using an extension such as New Tab Override on Firefox).
