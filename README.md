# Movie Explorer

A browser-based movie discovery app powered by The Movie Database (TMDB).

## Project structure

```text
movie-explorer/
├── .gitignore
├── index.html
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
- Load more results and view movie details.

## Run locally

Open the project with a local static web server, such as the VS Code Live Server extension, then open `index.html` in your browser. The app requires an internet connection to retrieve movie data from TMDB.

Copy `config.example.js` to `config.js` and set your TMDB API key in `config.js`. The local `config.js` is ignored by Git and should not be committed. A key used in a browser app is visible to users; use a backend service rather than a client-side key for a public deployment.
