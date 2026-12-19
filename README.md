# Movie Explorer

A browser-based movie discovery app powered by The Movie Database (TMDB).

## Project structure

```text
movie-explorer/
├── .gitignore
├── index.html
├── login.html
├── login.js
├── favourites.html
├── watchlist.html
├── saved-movies.js
├── style.css
├── script.js
├── config.example.js
└── README.md
```

## Features

- Browse popular, top-rated, and upcoming movies.
- Explore Indian movies by industry or language.
- Search movies and filter by genre, rating, and sort order.
- Save favourites and add movies to a watchlist.
- View favourites and watchlist on separate pages.
- Load more results and view movie details.
- Sign in through a responsive browser-only demo login page.

## Run locally

Open the project with a local static web server, such as the VS Code Live Server extension, then open `index.html` in your browser. The app requires an internet connection to retrieve movie data from TMDB.

The login page accepts any valid email and a password of at least 6 characters. It is a frontend demo only: the session is stored in the browser and does not authenticate against a server.

Copy `config.example.js` to `config.js` and set your TMDB API key in `config.js`. The local `config.js` is ignored by Git and should not be committed. A key used in a browser app is visible to users; use a backend service rather than a client-side key for a public deployment.

## Deploy to GitHub Pages

The `main` branch includes a GitHub Actions workflow for deploying the static site. In the repository, open **Settings → Pages** and set the build and deployment source to **GitHub Actions**. The workflow will deploy on the next push to `main`.

The project site URL is <https://rajprasad21.github.io/movie-explorer/>. Movie data still requires a TMDB API key; the ignored local `config.js` is intentionally not published.
