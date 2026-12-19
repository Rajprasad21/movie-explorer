const savedMoviesContainer =
    document.getElementById("savedMoviesContainer");
const savedMoviesEmpty =
    document.getElementById("savedMoviesEmpty");
const toast = document.getElementById("toast");
const loginNavLink = document.getElementById("loginNavLink");
const pageType = document.body.dataset.savedPage;

const storageKey = pageType === "favourites"
    ? "favourites"
    : "watchlist";

function getSavedMovies() {
    try {
        const savedMovies = JSON.parse(localStorage.getItem(storageKey));
        return Array.isArray(savedMovies) ? savedMovies : [];
    } catch (error) {
        console.error(`Unable to read ${storageKey}:`, error);
        return [];
    }
}

function showToast(message) {
    toast.textContent = message;
    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 2500);
}

function removeMovie(id) {
    const savedMovies = getSavedMovies()
        .filter(movie => movie.id !== id);

    localStorage.setItem(storageKey, JSON.stringify(savedMovies));
    displaySavedMovies();

    const itemName = pageType === "favourites"
        ? "favourite"
        : "watchlist";
    showToast(`Movie removed from ${itemName}!`);
}

function displaySavedMovies() {
    const savedMovies = getSavedMovies();
    savedMoviesContainer.innerHTML = "";

    savedMoviesEmpty.hidden = savedMovies.length > 0;

    savedMovies.forEach(movie => {
        const card = document.createElement("article");
        card.className = "movie-card";

        const buttonText = pageType === "favourites"
            ? "Remove Favourite"
            : "Remove from Watchlist";

        card.innerHTML = `
            <img src="${movie.image}" alt="${movie.title}">
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <p>⭐ ${movie.rating}/10</p>
                <p>${movie.year}</p>
                <button type="button" data-movie-id="${movie.id}">
                    ${buttonText}
                </button>
            </div>
        `;

        savedMoviesContainer.appendChild(card);
    });
}

savedMoviesContainer.addEventListener("click", function(event) {
    const removeButton = event.target.closest("[data-movie-id]");

    if (removeButton) {
        removeMovie(Number(removeButton.dataset.movieId));
    }
});

function getStoredUser() {
    return localStorage.getItem("movieExplorerUser") ||
        sessionStorage.getItem("movieExplorerUser");
}

function updateLoginNavigation() {
    if (getStoredUser()) {
        loginNavLink.textContent = "Sign out";
        loginNavLink.href = "#";
    } else {
        loginNavLink.textContent = "Login";
        loginNavLink.href = "login.html";
    }
}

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

displaySavedMovies();
updateLoginNavigation();
