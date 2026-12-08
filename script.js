
// Product information used to populate the shopping cart.
const products = [
    {
        id: 1,
        name: "Laptop",
        price: 8999.99,
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500"
    },
    {
        id: 2,
        name: "Smartphone",
        price: 4999.99,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
    },
    {
        id: 3,
        name: "Headphones",
        price: 1999.99,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    }
];

// Restore saved cart data and username from localStorage.
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let userName = localStorage.getItem("userName") || "";

// Save the shopping cart as a JSON string in localStorage.
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

// Display all available products in the product catalogue.
function displayProducts() {
    const productsContainer = document.getElementById("products");
    productsContainer.innerHTML = "";

    products.forEach(product => {
        const productElement = document.createElement("div");
        productElement.classList.add("product");

        productElement.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>Price: R${product.price.toFixed(2)}</p>
            <button onclick="addToCart(${product.id})">
                Add to Cart
            </button>
        `;

        productsContainer.appendChild(productElement);
    });
}

// Add a product to the cart or increase its existing quantity.
function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) {
        return;
    }

    const cartItem = cart.find(item => item.id === productId);

    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    displayCart();
}

// Display cart items and calculate the total purchase amount.
function displayCart() {
    const cartContainer = document.getElementById("cart-items");
    cartContainer.innerHTML = "";

    if (cart.length === 0) {
        cartContainer.textContent = "Your cart is empty.";
        document.getElementById("total-price").textContent = "0.00";
        return;
    }

    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;

        const cartItemElement = document.createElement("div");
        cartItemElement.classList.add("cart-item");

        cartItemElement.innerHTML = `
            <p>${item.name} - R${item.price.toFixed(2)} x ${item.quantity}</p>
            <button onclick="removeFromCart(${item.id})">
                Remove
            </button>
        `;

        cartContainer.appendChild(cartItemElement);
    });

    document.getElementById("total-price").textContent =
        total.toFixed(2);
}

// Remove a selected product from the shopping cart.
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    displayCart();
}

// Empty the shopping cart and update localStorage.
function clearCart() {
    cart = [];
    saveCart();
    displayCart();
}

// Request the user's name and save it in localStorage and cookies.
function setUserName() {
    const enteredName = prompt("Please enter your name:");

    if (enteredName === null) {
        return;
    }

    userName = enteredName.trim();

    if (userName) {
        localStorage.setItem("userName", userName);

        setCookie("userName", encodeURIComponent(userName), 30);

        document.getElementById("welcome-message").textContent =
            "Welcome, " + userName + "!";
    }
}

// Store the selected font preference in sessionStorage.
function saveFontPreference() {
    const selectedFont = document.getElementById("font-family").value;

    sessionStorage.setItem("fontPreference", selectedFont);
}

// Restore the saved font preference and dropdown selection.
function loadFontPreference() {
    const savedFont = sessionStorage.getItem("fontPreference");
    const fontSelector = document.getElementById("font-family");

    if (savedFont) {
        document.body.style.fontFamily = savedFont;
        fontSelector.value = savedFont;
    }
}

// Create a cookie with a specified expiry period.
function setCookie(name, value, days) {
    const date = new Date();

    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));

    const expires = "expires=" + date.toUTCString();

    document.cookie = name + "=" + value + ";" +
        expires + ";path=/;SameSite=Lax";
}

// Retrieve a specific cookie by its name.
function getCookie(name) {
    const cookies = document.cookie.split(";");

    for (let cookie of cookies) {
        cookie = cookie.trim();

        if (cookie.startsWith(name + "=")) {
            return cookie.substring(name.length + 1);
        }
    }

    return "";
}

// Load the saved username from cookies when the application starts.
function loadUserPreference() {
    const savedUserName = getCookie("userName");

    if (savedUserName) {
        userName = decodeURIComponent(savedUserName);

        localStorage.setItem("userName", userName);

        document.getElementById("welcome-message").textContent =
            "Welcome back, " + userName + "!";
    }
}

// Display a greeting to returning users.
function greetUser() {
    const name = getCookie("userName");

    if (name) {
        alert("Welcome back, " + decodeURIComponent(name) + "!");
    }
}

// Reset saved display and user preferences.
function resetPreferences() {
    sessionStorage.removeItem("fontPreference");

    setCookie("userName", "", -1);

    localStorage.removeItem("userName");

    userName = "";

    document.body.style.fontFamily = "Arial";
    document.getElementById("font-family").value = "Arial";
    document.getElementById("welcome-message").textContent = "";

    alert("Preferences have been reset.");
}

// Initialise the shopping cart and connect application events.
function initializeApp() {
    displayProducts();
    loadUserPreference();
    loadFontPreference();
    greetUser();
    displayCart();

    document.getElementById("clear-cart")
        .addEventListener("click", clearCart);

    document.getElementById("set-name")
        .addEventListener("click", setUserName);

    document.getElementById("reset-preferences")
        .addEventListener("click", resetPreferences);

    document.getElementById("font-family")
        .addEventListener("change", function() {
            document.body.style.fontFamily = this.value;
            saveFontPreference();
        });
}

// Start the application after defining its functions.
initializeApp();

// Register the service worker for offline resource caching.
if ("serviceWorker" in navigator) {
    window.addEventListener("load", function() {
        navigator.serviceWorker.register("./service-worker.js")
            .then(function() {
                console.log("Service Worker registered successfully.");
            })
            .catch(function(error) {
                console.log("Service Worker registration failed:", error);
            });
    });

    // Update the page when the service worker takes control.
    navigator.serviceWorker.addEventListener("controllerchange", function() {
        document.getElementById("cache-message").textContent =
            "Cached resources are being used.";
    });

    // Check whether an active service worker already controls the page.
    navigator.serviceWorker.ready.then(function() {
        if (navigator.serviceWorker.controller) {
            document.getElementById("cache-message").textContent =
                "Cached resources are being used.";
        }
    });
}
