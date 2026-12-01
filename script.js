
// GLOBAL VARIABLES
// ----------------------------------------------------------------------------------------------------------------------------------

let currentProduct = null;                                                  // Self explanatory, starts null.
let allProducts = [];                                                       // Products retrieved from the API.
let cart = [];                                                              // Holds products customer has added to cart.



// HELPHER FUNCTIONS
// ----------------------------------------------------------------------------------------------------------------------------------

function $(select) { 
    return document.querySelector(select); 
}
function $$(select) { 
    return document.querySelectorAll(select); 
}
function $$$(select) {
    return document.createElement(select);
}



// TOAST FUNCTION
// ----------------------------------------------------------------------------------------------------------------------------------

function revealToast(message) {
  const t = $('#toast');                                                    // Once toast ID is grabbed, 
  t.textContent = message;                                                  // the appropriate message is entered
  t.classList.remove('hidden');                                             // and the message is revealed (made unhidden).
  setTimeout(function() {
        t.classList.add('hidden');
    }, 1200);
}



// MONEY FORMATTING
// ----------------------------------------------------------------------------------------------------------------------------------

function moneyFormat(n) {
  return '$' + Number(n).toFixed(2);                                        // Rounds number to 2 decimal places.
}




// HANDLING DATA
// ----------------------------------------------------------------------------------------------------------------------------------

async function loadProducts() {
    const cached = localStorage.getItem('products');

    if (cached) {                                                           // Check that products are already saved in localStorage.
        allProducts = JSON.parse(cached);                                   // Products from API parsed.
        console.log('Products loaded from localStorage');
    }

    else {
        try {
            const response = await  fetch(
                'https://dummyjson.com/products?limit=100');
            const data = await response.json();                             // Convert API response into JS data

            allProducts = data.products;                                    // Store retrieved products in global array
            localStorage.setItem('products', JSON.stringify(allProducts));  // Saves copy so products can be loaded faster

            console.log('Products fetched from API and saved');
        }

        catch (err) {
            console.error('Could not fetch products!', err);
            alert('Could not load products.');
        }
    }
}




// CART FUNCTIONS
// ----------------------------------------------------------------------------------------------------------------------------------


function updateCartCount() {                                                // Updates total number of items in  cart.
    let count = 0;

    for (let item of cart) {                                                // Goes through each item and adds its quantity.
        count += item.qty;
    }

    $('#cart-count').textContent = count;                                   // Display the total.
}


function loadCart() {            
    const savedData = localStorage.getItem('cart');                         // Retrieve previouse saved cart when website loads.
    if (savedData) {
        cart = JSON.parse(savedData);                                       // Convert saved data into a JavaScript array.
    }
    else {
        cart = [];                                                          // Otherwise start with empty cart.
    }
    updateCartCount();
}


function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));                       // Saves cart so products don't get lost if site gets refreshed.
  updateCartCount();
}


function addToCart(product, qty = 1) {                                      // "qty" is amount being added: automatically 1.
    const exists = cart.find(function(item) {                               // Check if product is already in the cart.
        return item.id === product.id;                                      // Find existing cart item with same ID (prevent repeats).
    });

    if (exists) {
        exists.qty += qty;
    } else {
        cart.push({ id: product.id, qty: qty, product: product });
    }
    saveCart();
    revealToast('Added to cart!');
}


function removeFromCart(id) {
    cart = cart.filter(function(item) { 
        return item.id !== id;                                              // Removes item whose ID matches the provided ID
    });

    saveCart();                                                             // Saves updated cart
    displayCart();                                                          // Refresh display
}






// VIEW FUNCTIONS
// ----------------------------------------------------------------------------------------------------------------------------------

function showView(name) {
    const views = $$('.view');                                              // Hides all views

    for (let i = 0; i < views.length; i++) {
        views[i].classList.add('hidden');
    }
    const view = document.getElementById(name + '-view');                   // Shows selected view.
    if (view) {
        view.classList.remove('hidden');
    }

    
    if (name === 'home') {                                                  // Refreshes content of selected view
        displayHome();
    }

    if (name === 'browse') {
        displayBrowse();
    }

    if (name === 'cart') {
        displayCart();
    }
}







// CARD CREATION
// ----------------------------------------------------------------------------------------------------------------------------------
function createCard(product) {
    const card = $$$('div');                                                // Creates product card
    card.className = 'card';

    const img = $$$('img');                                                 // Creates product image
    img.src = product.thumbnail;
    img.alt = product.title;
    img.addEventListener('click', function() {
        openProduct(product.id);
    });

    const body = $$$('div');                                                // Creates card's content area
    body.className = 'card-body';

    const title = $$$('h3');                                                // Creates product title
    title.textContent = product.title;
    title.addEventListener('click', function() {
        openProduct(product.id);
    });

    const price = $$$('p');                                                 // Creates product price
    price.className = 'price';
    price.textContent = moneyFormat(product.price);

    const btn = $$$('button');                                              // Creates Add to Cart button
    btn.className = 'btn';
    btn.textContent = 'Add to Cart';
    btn.addEventListener('click', function() {
        addToCart(product, 1);
    });

    body.appendChild(title);
    body.appendChild(price);
    body.appendChild(btn);

    card.appendChild(img);
    card.appendChild(body);

    return card;
}


// DISPLAY VIEWS: (HOME, BROWSE, SINGLE PRODUCT, CART)
// ----------------------------------------------------------------------------------------------------------------------------------
function displayHome() {
    const list = $('#featured-list');
    list.innerHTML = '';

    for (let i = 0; i < 14 && i < allProducts.length; i++) {                 // Displays first 14 products as "featured products".
        list.appendChild(createCard(allProducts[i]));
    }
}
function displayBrowse() {
    const list = $('#browse-list');
    list.innerHTML = '';
    
    for (let i = 0; i < allProducts.length; i++) {                          // Displays all available products.
        list.appendChild(createCard(allProducts[i]));
    }
}

// OPEN PRODUCT
// ----------------------------------------------------------------------------------------------------------------------------------
function openProduct(id) {
    currentProduct = null;                                                  // Finds product with  matching ID.

    for (let i = 0; i < allProducts.length; i++) {
        if (allProducts[i].id === id) {
            currentProduct = allProducts[i];
            break;
        }
    }
    
    if (!currentProduct) {                                                  // Stops if product could not be found.
        return;
    }
    
    if (currentProduct.images && currentProduct.images.length > 0) {        // Displays  product image
        $('#p-image').src = currentProduct.images[0];
    }
    else {
        $('#p-image').src = currentProduct.thumbnail;
    }
    
    $('#p-title').textContent = currentProduct.title;                       // Displays product information.
    $('#p-price').textContent = moneyFormat(currentProduct.price);
    $('#p-rating').textContent = 'Rating: ' + currentProduct.rating;
    $('#p-description').textContent = currentProduct.description;
    
    if (currentProduct.availabilityStatus) {                                // Displays stock availability.
        $('#p-stock').textContent = currentProduct.availabilityStatus;
    }
    else if (currentProduct.stock > 0) {
        $('#p-stock').textContent = 'In Stock';
    }
    else {
        $('#p-stock').textContent = 'Out of Stock';
    }
    
    $('#p-qty').value = 1;                                                  // Resets quantity to 1.
    showView('product');                                                    // Display the product page.
}


// UPDATE CART
// ----------------------------------------------------------------------------------------------------------------------------------
function updateCartSummary(subtotal) {

    const method = $('#shipping-method').value;
    const destination = $('#shipping-destination').value;

    let shipping = 0;
    let tax = 0;

    
    if (subtotal > 500) {                                                   // Free shipping for orders over $500.
        shipping = 0;
    }
    else {
        
        if (method === 'standard') {                                        // Calculates shipping based on method and destination.
            if (destination === 'canada') shipping = 10;
            else if (destination === 'us') shipping = 15;
            else shipping = 20;
        }
        else if (method === 'express') {
            if (destination === 'canada') shipping = 25;
            else if (destination === 'us') shipping = 25;
            else shipping = 30;
        }
        else if (method === 'priority') {
            if (destination === 'canada') shipping = 35;
            else if (destination === 'us') shipping = 50;
            else shipping = 50;
        }
    }

    
    if (destination === 'canada') {                                         // Applies 5% tax to Canadian orders only.
        tax = subtotal * 0.05;
    }
    const total = subtotal + shipping + tax;
    
    $('#cart-subtotal').textContent = moneyFormat(subtotal);                // Updates order summary.
    $('#shipping-cost').textContent = moneyFormat(shipping);
    $('#cart-tax').textContent = moneyFormat(tax);
    
    $('#cart-total').textContent = moneyFormat(total);
}







// DISPLAY CART
// ----------------------------------------------------------------------------------------------------------------------------------
function displayCart() {
    if (cart.length === 0) {                                                // Checks if cart is empty.
        $('#cart-empty').classList.remove('hidden');
        $('#cart-filled').classList.add('hidden');

        $('#cart-items').innerHTML = '';
        $('#cart-subtotal').textContent = '$0.00';
        $('#shipping-cost').textContent = '$0.00';
        $('#cart-tax').textContent = '$0.00';
        $('#cart-total').textContent = '$0.00';
        return;
    }
    

    $('#cart-empty').classList.add('hidden');                               // Shows cart ("un-hides").
    $('#cart-filled').classList.remove('hidden');

    const container = $('#cart-items');
    container.innerHTML = '';                                               // Clears container before displaying cart again.

    let total = 0;
    for (let i = 0; i < cart.length; i++) {                                 // Goes through each item in cart.
        const item = cart[i];
        const subtotal = item.product.price * item.qty;

        total = total + subtotal;
        
        const row = $$$('div');                                             // Creates the cart row
        row.className = 'cart-row';

        row.innerHTML = `
            <img src="${item.product.thumbnail}" alt="">
            <div class="info">
                <strong>${item.product.title}</strong><br>
                ${moneyFormat(item.product.price)} x ${item.qty} 
                = ${moneyFormat(subtotal)}
            </div>
        `;

       
        const btn = $$$('button');                                          // Creates a Remove button
        btn.className = 'btn';
        btn.textContent = 'Remove';

        btn.addEventListener('click', function() {
            removeFromCart(item.id);
        });

        row.appendChild(btn);
        container.appendChild(row);
    }

    
    updateCartSummary(total);                                               // Displays the final cart total.
}









// EVENTS 
// ----------------------------------------------------------------------------------------------------------------------------------
function eventSetup() {
    const links = $$('[data-view]');                                        // Navigation between website views using data-view.

    for (let i = 0; i < links.length; i++) {
        links[i].addEventListener('click', function() {
            showView(links[i].dataset.view);
        });
    }
    
    $('#about-btn').addEventListener('click', function() {                  // Button to open the About Us section.
        $('#about-dialog').style.display = 'block';
    });
    $('#close-about').addEventListener('click', function() {                // Closes About Us section.
        $('#about-dialog').style.display = 'none';
    });
    
    $('#add-cart-btn').addEventListener('click', function() {             // Button to add a product from its details page.
        const qty = Number($('#p-qty').value);
        if (currentProduct) {
            if (qty < 1 || isNaN(qty) || !Number.isInteger(qty)) {
                addToCart(currentProduct, 1);
            }
            else {
                addToCart(currentProduct, qty);
            }
        }
    });


    
    $('#shipping-method').addEventListener('change', function() {           // Recalculates prices when shipping method changes.
        displayCart();
    });

    
    $('#shipping-destination').addEventListener('change', function() {      // Recalculates prices when destination changes.
        displayCart();
    });

  
    $('#checkout-btn').addEventListener('click', function() {               // Checkout button
        if (cart.length === 0) {
            return;
        }

        revealToast('Thank you for your order!');
        cart = [];

        saveCart();
        showView('home');
    });
}











// Start Page
// ----------------------------------------------------------------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', async function() {
    await loadProducts();                                                   // Load product information

    loadCart();                                                             // Loads previously saved carts.

    eventSetup();                                                           // Sets up website's event listeners.

    showView('home');                                                       // Starts by displaying Home page.
});