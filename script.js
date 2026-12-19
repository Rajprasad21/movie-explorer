
// TMDB API configuration
const API_KEY = window.TMDB_API_KEY || "";
const API_KEY_REQUIRED_MESSAGE =
    "Set your TMDB API key in config.js to load movie data.";
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

// HTML elements
const movieContainer = document.getElementById("movieContainer");
const favouriteContainer = document.getElementById("favouriteContainer");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const sectionTitle = document.getElementById("sectionTitle");
const genreSelect = document.getElementById("genreSelect");
const industrySelect = document.getElementById("industrySelect");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const loginNavLink = document.getElementById("loginNavLink");

// Movie data
let movies = [];
let currentEndpoint = "/movie/popular";
let currentParams = {};
let currentPage = 0;
let totalPages = 1;
let latestMovieRequest = 0;

function getStoredUser() {
    return localStorage.getItem("movieExplorerUser") ||
        sessionStorage.getItem("movieExplorerUser");
}

function updateLoginNavigation() {
    if (!loginNavLink) {
        return;
    }

    if (getStoredUser()) {
        loginNavLink.textContent = "Sign out";
        loginNavLink.href = "#";
    } else {
        loginNavLink.textContent = "Login";
        loginNavLink.href = "login.html";
    }
}

if (loginNavLink) {
    loginNavLink.addEventListener("click", function(event) {
        if (!getStoredUser()) {
            return;
        }

        event.preventDefault();
        localStorage.removeItem("movieExplorerUser");
        sessionStorage.removeItem("movieExplorerUser");
        updateLoginNavigation();
        showToast("Signed out successfully!");
    });
}

// Load favourites from LocalStorage
let favourites = JSON.parse(localStorage.getItem("favourites")) || [];

// Convert TMDB movie data into our project format
function formatMovie(movie) {
    return {
        id: movie.id,
        title: movie.title,
        rating: movie.vote_average.toFixed(1),
        year: movie.release_date
            ? movie.release_date.substring(0, 4)
            : "N/A",
        image: movie.poster_path
            ? IMAGE_URL + movie.poster_path
            : "https://placehold.co/300x450?text=No+Poster"
    };
}

async function loadMovies(resetPage = false) {
    const requestId = ++latestMovieRequest;
    const page = resetPage ? 1 : currentPage + 1;

    if (resetPage) {
        currentPage = 0;
        totalPages = 1;
        movieContainer.innerHTML = "<p>Loading movies...</p>";
    }

    loadMoreBtn.disabled = true;

    if (!API_KEY) {
        movieContainer.innerHTML = `<p>${API_KEY_REQUIRED_MESSAGE}</p>`;
        loadMoreBtn.hidden = true;
        loadMoreBtn.disabled = false;
        return;
    }

    const params = new URLSearchParams({
        api_key: API_KEY,
        ...currentParams,
        page: String(page)
    });

    try {
        const response = await fetch(
            `${BASE_URL}${currentEndpoint}?${params.toString()}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch movies");
        }

        const data = await response.json();

        if (requestId !== latestMovieRequest) {
            return;
        }

        const newMovies = data.results.map(formatMovie);
        movies = resetPage ? newMovies : movies.concat(newMovies);
        currentPage = page;
        totalPages = Math.min(data.total_pages || 1, 500);
        displayMovies(movies);
        loadMoreBtn.hidden = currentPage >= totalPages;
    } catch (error) {
        if (requestId === latestMovieRequest) {
            movieContainer.innerHTML = `<p>Error: ${error.message}</p>`;
            console.error("TMDB Error:", error);
        }
    } finally {
        if (requestId === latestMovieRequest) {
            loadMoreBtn.disabled = false;
        }
    }
}

function fetchPopularMovies() {
    currentEndpoint = "/movie/popular";
    currentParams = {};
    sectionTitle.textContent = "Popular Movies";
    genreSelect.value = "";
    industrySelect.value = "";
    return loadMovies(true);
}

// Fetch movies for a selected category
function fetchMovieCategory(category) {
    const categoryTitles = {
        popular: "Popular Movies",
        top_rated: "Top Rated Movies",
        upcoming: "Upcoming Movies"
    };
    const title = categoryTitles[category];

    if (!title) {
        throw new Error(`Unknown movie category: ${category}`);
    }

    currentEndpoint = `/movie/${category}`;
    currentParams = {};
    sectionTitle.textContent = title;
    genreSelect.value = "";
    industrySelect.value = "";
    return loadMovies(true);
}

function fetchIndianIndustry(industry) {
    const industries = {
        all_languages: { title: "All Indian Languages" },
        all_industries: { title: "All Industries" },
        bollywood: { title: "Bollywood", language: "hi" },
        tollywood: { title: "Tollywood", language: "te" },
        kollywood: { title: "Kollywood", language: "ta" },
        mollywood: { title: "Mollywood", language: "ml" },
        sandalwood: { title: "Sandalwood", language: "kn" },
        ollywood: { title: "Ollywood", language: "or" },
        bhojiwood: { title: "Bhojiwood", language: "bho" },
        dhollywood: { title: "Dhollywood", language: "gu" },
        jollywood: { title: "Jollywood", language: "as" },
        chhollywood: { title: "Chhollywood", language: "hne" },
        coastalwood: { title: "Coastalwood", language: "tcy" }
    };
    const selectedIndustry = industries[industry];

    if (!selectedIndustry) {
        throw new Error(`Unknown Indian film industry: ${industry}`);
    }

    currentEndpoint = "/discover/movie";
    currentParams = {
        region: "IN",
        sort_by: "popularity.desc"
    };
    if (selectedIndustry.language) {
        currentParams.with_original_language = selectedIndustry.language;
    }
    sectionTitle.textContent = `${selectedIndustry.title} Movies`;
    genreSelect.value = "";
    return loadMovies(true);
}

function fetchMovieGenre(genreId) {
    if (!genreId) {
        return fetchPopularMovies();
    }

    currentEndpoint = "/discover/movie";
    currentParams = {
        with_genres: genreId,
        sort_by: "popularity.desc"
    };
    sectionTitle.textContent = "Movies by Genre";
    industrySelect.value = "";
    return loadMovies(true);
}

async function loadGenres() {
    if (!API_KEY) {
        genreSelect.disabled = true;
        return;
    }

    try {
        const response = await fetch(
            `${BASE_URL}/genre/movie/list?api_key=${API_KEY}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch movie genres");
        }

        const data = await response.json();
        data.genres.forEach(genre => {
            const option = document.createElement("option");
            option.value = genre.id;
            option.textContent = genre.name;
            genreSelect.appendChild(option);
        });
    } catch (error) {
        console.error("TMDB genre error:", error);
    }
}

// Display movies
function displayMovies(movieList) {
    movieContainer.innerHTML = "";

    if (movieList.length === 0) {
        movieContainer.innerHTML = "<p>No movies found!</p>";
        return;
    }

    movieList.forEach(movie => {
        const isFavourite = favourites.some(
            fav => fav.id === movie.id
        );
        const isWatchlisted = watchlist.some(
            item => item.id === movie.id
        );

        const card = document.createElement("div");
        card.className = "movie-card";

        card.innerHTML = `
            <img src="${movie.image}" alt="${movie.title}">
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <p>⭐ ${movie.rating}/10</p>
                <p>${movie.year}</p>
                <button onclick="toggleFavourite(${movie.id})">
                    ${isFavourite ? "Remove Favourite" : "Add Favourite"}
                </button>
                <button class="watchlist-btn" onclick="toggleWatchlist(${movie.id})">
                    ${isWatchlisted ? "Remove from Watchlist" : "Add to Watchlist"}
                </button>
            </div>
        `;

        movieContainer.appendChild(card);
    });
}

// Search movies using TMDB API
async function searchMovies() {
    const searchText = searchInput.value.trim();

    if (searchText === "") {
        fetchPopularMovies();
        return;
    }

    currentEndpoint = "/search/movie";
    currentParams = { query: searchText };
    sectionTitle.textContent = "Search Results";
    return loadMovies(true);
}

// Add or remove favourites
function toggleFavourite(id) {
    const movie = movies.find(m => m.id === id);

    const exists = favourites.some(fav => fav.id === id);

    if (exists) {
        favourites = favourites.filter(fav => fav.id !== id);
    } else if (movie) {
        favourites.push(movie);
    }

    localStorage.setItem("favourites", JSON.stringify(favourites));

    displayMovies(movies);
    displayFavourites();
}

// Display favourite movies
function displayFavourites() {
    if (!favouriteContainer) {
        return;
    }

    favouriteContainer.innerHTML = "";

    if (favourites.length === 0) {
        favouriteContainer.innerHTML =
            "<p>No favourite movies yet!</p>";
        return;
    }

    favourites.forEach(movie => {
        const card = document.createElement("div");
        card.className = "movie-card";

        card.innerHTML = `
            <img src="${movie.image}" alt="${movie.title}">
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <p>⭐ ${movie.rating}/10</p>
                <p>${movie.year}</p>
                <button onclick="toggleFavourite(${movie.id})">
                    Remove Favourite
                </button>
            </div>
        `;

        favouriteContainer.appendChild(card);
    });
}

// Search button
searchBtn.addEventListener("click", searchMovies);

// Search using Enter key
searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchMovies();
    }
});

// Get modal elements
const movieModal = document.getElementById("movieModal");
const movieDetails = document.getElementById("movieDetails");
const closeModal = document.getElementById("closeModal");
const sortSelect = document.getElementById("sortSelect");
const ratingFilter = document.getElementById("ratingFilter");
const watchlistContainer =
    document.getElementById("watchlistContainer");

const toast = document.getElementById("toast");

let watchlist =
    JSON.parse(localStorage.getItem("watchlist")) || [];

// Fetch and display movie details
async function showMovieDetails(id) {
    movieModal.style.display = "flex";
    movieDetails.innerHTML = "<p>Loading movie details...</p>";

    if (!API_KEY) {
        movieDetails.innerHTML = `<p>${API_KEY_REQUIRED_MESSAGE}</p>`;
        return;
    }

    try {
        const response = await fetch(
            `${BASE_URL}/movie/${id}?api_key=${API_KEY}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch movie details");
        }

        const movie = await response.json();

        const poster = movie.poster_path
            ? IMAGE_URL + movie.poster_path
            : "https://placehold.co/300x450?text=No+Poster";

        const genres = movie.genres
            .map(genre => genre.name)
            .join(", ");

        movieDetails.innerHTML = `
            <div class="details-layout">
                <img src="${poster}" alt="${movie.title}">

                <div class="details-info">
                    <h2>${movie.title}</h2>

                    <p><strong>Overview:</strong>
                        ${movie.overview || "No overview available."}
                    </p>

                    <p><strong>Release Date:</strong>
                        ${movie.release_date || "N/A"}
                    </p>

                    <p><strong>Rating:</strong>
                        ⭐ ${movie.vote_average.toFixed(1)}/10
                    </p>

                    <p><strong>Runtime:</strong>
                        ${movie.runtime ? movie.runtime + " minutes" : "N/A"}
                    </p>

                    <p><strong>Genres:</strong>
                        ${genres || "N/A"}
                    </p>

                    <p><strong>Language:</strong>
                        ${movie.original_language.toUpperCase()}
                    </p>
                </div>
            </div>
        `;

    } catch (error) {
        movieDetails.innerHTML =
            "<p>Unable to load movie details. Please try again.</p>";

        console.error(error);
    }
}

// Close popup using X button
closeModal.addEventListener("click", function() {
    movieModal.style.display = "none";
});

// Close popup by clicking outside
movieModal.addEventListener("click", function(event) {
    if (event.target === movieModal) {
        movieModal.style.display = "none";
    }
});

// Close popup using Escape key
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        movieModal.style.display = "none";
    }
});
// Show notification
function showToast(message) {
    toast.textContent = message;
    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 2500);
}
// Toggle watchlist
function toggleWatchlist(id) {

    const movie = movies.find(m => m.id === id);

    const exists = watchlist.some(item => item.id === id);

    if (exists) {
        watchlist = watchlist.filter(item => item.id !== id);
        showToast("Movie removed from watchlist!");
    } else if (movie) {
        watchlist.push(movie);
        showToast("Movie added to watchlist!");
    }

    localStorage.setItem(
        "watchlist",
        JSON.stringify(watchlist)
    );

    displayMovies(movies);
    displayWatchlist();
}
// Display watchlist
function displayWatchlist() {
    if (!watchlistContainer) {
        return;
    }

    watchlistContainer.innerHTML = "";

    if (watchlist.length === 0) {
        watchlistContainer.innerHTML =
            "<p>Your watchlist is empty!</p>";
        return;
    }

    watchlist.forEach(movie => {

        const card = document.createElement("div");
        card.className = "movie-card";

        card.innerHTML = `
            <img src="${movie.image}" alt="${movie.title}">

            <div class="movie-info">
                <h3>${movie.title}</h3>
                <p>⭐ ${movie.rating}/10</p>
                <p>${movie.year}</p>

                <button onclick="showMovieDetails(${movie.id})">
                    View Details
                </button>

                <button class="watchlist-btn"
                    onclick="toggleWatchlist(${movie.id})">
                    Remove from Watchlist
                </button>
            </div>
        `;

        watchlistContainer.appendChild(card);
    });
}


async function testAPI() {
    if (!API_KEY) {
        return;
    }

    try {
        const response = await fetch(
            `${BASE_URL}/movie/popular?api_key=${API_KEY}`
        );

        const data = await response.json();

        console.log("Status:", response.status);
        console.log("API Response:", data);

        if (!response.ok) {
            console.log("API Error:", data.status_message);
        } else {
            console.log("TMDB API connected successfully!");
        }

    } catch (error) {
        console.error("Connection error:", error);
    }
}
// Apply sorting and rating filters
function applyAdvancedFilters() {

    const sortValue = sortSelect.value;
    const minimumRating = Number(ratingFilter.value);

    currentEndpoint = "/discover/movie";

    currentParams = {
        sort_by: sortValue,
        "vote_average.gte": minimumRating,
        "vote_count.gte": 50
    };

    sectionTitle.textContent = "Filtered Movies";

    loadMovies(true);
}

// Listen for filter changes
sortSelect.addEventListener("change", applyAdvancedFilters);
ratingFilter.addEventListener("change", applyAdvancedFilters);
genreSelect.addEventListener("change", () => {
    fetchMovieGenre(genreSelect.value);
});
industrySelect.addEventListener("change", () => {
    if (industrySelect.value) {
        fetchIndianIndustry(industrySelect.value);
    }
});
loadMoreBtn.addEventListener("click", () => loadMovies());
loadMoreBtn.hidden = true;

testAPI();
fetchPopularMovies();
loadGenres();
updateLoginNavigation();