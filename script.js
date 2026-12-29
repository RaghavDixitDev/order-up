
// ======================================
// ORDER UP - KITCHEN MANAGEMENT SYSTEM
// ======================================


// ======================================
// GET HTML ELEMENTS
// ======================================

const addOrderBtn = document.getElementById("addOrderBtn");
const orderModal = document.getElementById("orderModal");
const closeModalBtn = document.getElementById("closeModal");
const cancelModalBtn = document.getElementById("cancelModal");
const orderForm = document.getElementById("orderForm");
const searchInput = document.getElementById("searchInput");

const orderTitle = document.getElementById("orderTitle");
const orderDeadline = document.getElementById("orderDeadline");
const orderPriority = document.getElementById("orderPriority");
const orderChef = document.getElementById("orderChef");
const modalTitle = document.getElementById("modalTitle");
const formError = document.getElementById("formError");

const todoList = document.getElementById("todoList");
const progressList = document.getElementById("progressList");
const servedList = document.getElementById("servedList");


// WEATHER ELEMENTS

const cityInput = document.getElementById("cityInput");
const weatherBtn = document.getElementById("weatherBtn");
const weatherResult = document.getElementById("weatherResult");
const retryWeather = document.getElementById("retryWeather");

let lastSearchedCity = "";


// ======================================
// DATE HELPERS
// ======================================

function getToday() {

    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function getDateAfter(days) {

    const date = new Date();
    date.setDate(date.getDate() + days);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function isValidDate(dateString) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const parts = dateString.split("-");

    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);

    const date = new Date(year, month - 1, day);

    return date.getFullYear() === year &&
           date.getMonth() === month - 1 &&
           date.getDate() === day;
}


// ======================================
// SAMPLE ORDERS
// ======================================

const sampleOrders = [

    {
        id: 1,
        title: "Prepare Event Menu",
        deadline: getDateAfter(2),
        priority: "High",
        chef: "Raghav",
        status: "todo"
    },

    {
        id: 2,
        title: "Arrange Ingredients",
        deadline: getDateAfter(3),
        priority: "Medium",
        chef: "Alex",
        status: "todo"
    },

    {
        id: 3,
        title: "Design Food Menu",
        deadline: getDateAfter(1),
        priority: "High",
        chef: "Sam",
        status: "progress"
    },

    {
        id: 4,
        title: "Check Food Supplies",
        deadline: getDateAfter(4),
        priority: "Low",
        chef: "Raghav",
        status: "progress"
    },

    {
        id: 5,
        title: "Finalize Event Theme",
        deadline: getDateAfter(-1),
        priority: "Medium",
        chef: "Alex",
        status: "served"
    }

];


// ======================================
// LOAD AND SAVE ORDERS
// ======================================

let orders = [];

try {

    const savedOrders = localStorage.getItem("orders");

    orders = savedOrders ? JSON.parse(savedOrders) : sampleOrders;

    if (!Array.isArray(orders)) {
        orders = sampleOrders;
    }

} catch (error) {

    orders = sampleOrders;

}

let editingOrderId = null;


function saveOrders() {

    try {
        localStorage.setItem("orders", JSON.stringify(orders));
    } catch (error) {
        alert("Unable to save orders in this browser.");
    }

}


// ======================================
// DISPLAY ORDERS
// ======================================

function displayOrders() {

    todoList.innerHTML = "";
    progressList.innerHTML = "";
    servedList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    orders.forEach(function(order) {

        const matchesSearch =
            order.title.toLowerCase().includes(searchText) ||
            order.chef.toLowerCase().includes(searchText);

        if (!matchesSearch) {
            return;
        }

        const card = document.createElement("div");

        card.className = "order-card";
        card.draggable = true;
        card.dataset.id = order.id;

        const isOverdue =
            order.deadline < getToday() &&
            order.status !== "served";

        card.innerHTML = `

            <h3>${escapeHTML(order.title)}</h3>

            <p class="${isOverdue ? "overdue" : ""}">
                Deadline: ${escapeHTML(order.deadline)}
                ${isOverdue ? " (OVERDUE)" : ""}
            </p>

            <p>
                Priority:
                <span class="priority-${escapeHTML(order.priority.toLowerCase())}">
                    ${escapeHTML(order.priority)}
                </span>
            </p>

            <p>Chef: ${escapeHTML(order.chef)}</p>

            <div class="card-buttons">

                <button class="move-btn"
                    data-action="move"
                    data-id="${order.id}">
                    Move
                </button>

                <button
                    data-action="edit"
                    data-id="${order.id}">
                    Edit
                </button>

                <button
                    data-action="delete"
                    data-id="${order.id}">
                    Delete
                </button>

            </div>

            <select
                class="move-select"
                data-action="move-to"
                data-id="${order.id}"
                hidden
                aria-label="Choose order destination">

                <option value="">Move to...</option>

                <option value="todo" ${order.status === "todo" ? "disabled" : ""}>
                    To Do
                </option>

                <option value="progress" ${order.status === "progress" ? "disabled" : ""}>
                    In Progress
                </option>

                <option value="served" ${order.status === "served" ? "disabled" : ""}>
                    Served
                </option>

            </select>

        `;

        if (order.status === "todo") {
            todoList.appendChild(card);
        }

        else if (order.status === "progress") {
            progressList.appendChild(card);
        }

        else if (order.status === "served") {
            servedList.appendChild(card);
        }

    });

    updateStats();
    updateColumnCounts();
    updateChefStats();
    enableDragAndDrop();

}


// ======================================
// PREVENT HTML INJECTION
// ======================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const characters = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"

        };

        return characters[character];

    });

}


// ======================================
// UPDATE DASHBOARD STATISTICS
// ======================================

function updateStats() {

    const total = orders.length;

    const pending = orders.filter(function(order) {
        return order.status === "todo";
    }).length;

    const progress = orders.filter(function(order) {
        return order.status === "progress";
    }).length;

    const served = orders.filter(function(order) {
        return order.status === "served";
    }).length;

    document.getElementById("totalOrders").textContent = total;
    document.getElementById("pendingOrders").textContent = pending;
    document.getElementById("progressOrders").textContent = progress;
    document.getElementById("servedOrders").textContent = served;

}


// ======================================
// UPDATE COLUMN COUNTS
// ======================================

function updateColumnCounts() {

    document.getElementById("todoCount").textContent =
        orders.filter(order => order.status === "todo").length;

    document.getElementById("progressCount").textContent =
        orders.filter(order => order.status === "progress").length;

    document.getElementById("servedCount").textContent =
        orders.filter(order => order.status === "served").length;

}


// ======================================
// CHEF WORKLOAD
// ======================================

function updateChefStats() {

    const chefWorkload = document.getElementById("chefWorkload");

    chefWorkload.innerHTML = "";

    const chefs = {};

    orders.forEach(function(order) {

        if (!chefs[order.chef]) {
            chefs[order.chef] = 0;
        }

        chefs[order.chef]++;

    });

    Object.keys(chefs).sort().forEach(function(chef) {

        const chefCard = document.createElement("div");

        chefCard.className = "chef-card";

        chefCard.innerHTML = `
            <h3>👨‍🍳 ${escapeHTML(chef)}</h3>
            <p>${chefs[chef]} Orders Assigned</p>
        `;

        chefWorkload.appendChild(chefCard);

    });

}


// ======================================
// OPEN AND CLOSE ORDER FORM
// ======================================

function openModal(order = null) {

    orderForm.reset();
    formError.textContent = "";

    if (order) {

        editingOrderId = order.id;

        modalTitle.textContent = "Edit Order";

        orderTitle.value = order.title;
        orderDeadline.value = order.deadline;
        orderPriority.value = order.priority;
        orderChef.value = order.chef;

    }

    else {

        editingOrderId = null;

        modalTitle.textContent = "Add New Order";

        orderDeadline.value = getToday();

    }

    orderModal.classList.add("show");

}


function closeModal() {

    orderModal.classList.remove("show");

    orderForm.reset();

    formError.textContent = "";

    editingOrderId = null;

}


addOrderBtn.addEventListener("click", function() {
    openModal();
});

closeModalBtn.addEventListener("click", closeModal);

cancelModalBtn.addEventListener("click", closeModal);


orderModal.addEventListener("click", function(event) {

    if (event.target === orderModal) {
        closeModal();
    }

});


// ======================================
// ADD AND EDIT ORDERS
// ======================================

orderForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = orderTitle.value.trim();
    const deadline = orderDeadline.value;
    const priority = orderPriority.value;
    const chef = orderChef.value.trim();

    if (!title || !deadline || !chef) {

        formError.textContent = "Please fill in all the fields.";

        return;

    }

    if (!isValidDate(deadline)) {

        formError.textContent = "Please enter a valid deadline.";

        return;

    }

    if (editingOrderId !== null) {

        const order = orders.find(function(item) {
            return item.id === editingOrderId;
        });

        if (order) {

            order.title = title;
            order.deadline = deadline;
            order.priority = priority;
            order.chef = chef;

        }

    }

    else {

        const newOrder = {

            id: Date.now(),
            title: title,
            deadline: deadline,
            priority: priority,
            chef: chef,
            status: "todo"

        };

        orders.push(newOrder);

    }

    saveOrders();

    displayOrders();

    closeModal();

});


// ======================================
// MOVE ORDER
// ======================================

function moveOrder(id, newStatus) {

    const order = orders.find(function(item) {
        return item.id == id;
    });

    const validStatuses = ["todo", "progress", "served"];

    if (!order || !validStatuses.includes(newStatus)) {
        return;
    }

    if (order.status === newStatus) {
        return;
    }

    order.status = newStatus;

    saveOrders();

    displayOrders();

}


// ======================================
// EDIT ORDER
// ======================================

function editOrder(id) {

    const order = orders.find(function(item) {
        return item.id == id;
    });

    if (order) {
        openModal(order);
    }

}


// ======================================
// DELETE ORDER
// ======================================

function deleteOrder(id) {

    const confirmed = confirm("Are you sure you want to delete this order?");

    if (!confirmed) {
        return;
    }

    orders = orders.filter(function(order) {
        return order.id != id;
    });

    saveOrders();

    displayOrders();

}


// ======================================
// ORDER BUTTON EVENTS
// ======================================

document.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "move") {

        const card = button.closest(".order-card");
        const select = card.querySelector(".move-select");

        select.hidden = !select.hidden;

        if (!select.hidden) {
            select.focus();
        }

    }

    if (action === "edit") {
        editOrder(id);
    }

    if (action === "delete") {
        deleteOrder(id);
    }

});


// ======================================
// SELECT NEW ORDER DESTINATION
// ======================================

document.addEventListener("change", function(event) {

    if (!event.target.matches(".move-select")) {
        return;
    }

    const select = event.target;

    const id = select.dataset.id;
    const newStatus = select.value;

    if (!newStatus) {
        return;
    }

    moveOrder(id, newStatus);

});


// ======================================
// SEARCH ORDERS
// ======================================

searchInput.addEventListener("input", function() {
    displayOrders();
});


// ======================================
// DRAG AND DROP
// ======================================

function enableDragAndDrop() {

    const cards = document.querySelectorAll(".order-card");
    const columns = document.querySelectorAll(".order-column");

    cards.forEach(function(card) {

        card.addEventListener("dragstart", function(event) {

            event.dataTransfer.setData("text/plain", card.dataset.id);

            card.classList.add("dragging");

        });

        card.addEventListener("dragend", function() {

            card.classList.remove("dragging");

        });

    });

    columns.forEach(function(column) {

        column.addEventListener("dragover", function(event) {

            event.preventDefault();

            column.classList.add("drag-over");

        });

        column.addEventListener("dragleave", function() {

            column.classList.remove("drag-over");

        });

        column.addEventListener("drop", function(event) {

            event.preventDefault();

            column.classList.remove("drag-over");

            const id = event.dataTransfer.getData("text/plain");

            const newStatus = column.dataset.status;

            moveOrder(id, newStatus);

        });

    });

}


// ======================================
// WEATHER API - OPEN METEO
// ======================================

async function getWeather(city) {

    if (city.trim() === "") {

        weatherResult.textContent = "Please enter a city name.";

        retryWeather.style.display = "none";

        return;

    }

    lastSearchedCity = city.trim();

    weatherResult.textContent = "Loading weather information...";

    retryWeather.style.display = "none";

    weatherBtn.disabled = true;

    try {

        const locationURL =
            "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(city) +
            "&count=1&language=en&format=json";

        const locationResponse = await fetch(locationURL);

        if (!locationResponse.ok) {
            throw new Error("Unable to find the location.");
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }

        const location = locationData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;
        const cityName = location.name;
        const country = location.country;


        const weatherURL =
            "https://api.open-meteo.com/v1/forecast?" +
            "latitude=" + latitude +
            "&longitude=" + longitude +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum" +
            "&forecast_days=3" +
            "&timezone=auto";

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather information.");
        }

        const weatherData = await weatherResponse.json();

        displayWeather(cityName, country, weatherData);

    }

    catch (error) {

        weatherResult.textContent = error.message;

        retryWeather.style.display = "inline-block";

    }

    finally {

        weatherBtn.disabled = false;

    }

}


// ======================================
// DISPLAY WEATHER INFORMATION
// ======================================

function displayWeather(city, country, data) {

    const daily = data.daily;

    weatherResult.innerHTML = "";

    const heading = document.createElement("h3");

    heading.textContent = "Weather Forecast - " + city + ", " + country;

    weatherResult.appendChild(heading);

    for (let i = 0; i < daily.time.length; i++) {

        const date = daily.time[i];

        const maxTemp = daily.temperature_2m_max[i];
        const minTemp = daily.temperature_2m_min[i];

        const rainChance = daily.precipitation_probability_max[i];

        const rainAmount = daily.precipitation_sum[i];

        const weatherCode = daily.weather_code[i];

        const dayCard = document.createElement("div");

        dayCard.className = "weather-day";

        const dayName = new Date(date + "T12:00:00")
            .toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "short"
            });

        const weatherDescription = getWeatherDescription(weatherCode);

        dayCard.innerHTML = `
            <h4>${dayName}</h4>
            <p>${weatherDescription}</p>
            <p>Temperature: ${minTemp}°C - ${maxTemp}°C</p>
            <p>Rain probability: ${rainChance ?? "N/A"}%</p>
            <p>Expected rainfall: ${rainAmount} mm</p>
        `;

        if (rainChance !== null && rainChance >= 50) {

            const warning = document.createElement("p");

            warning.className = "rain-warning";

            warning.textContent = "⚠️ Rain may affect outdoor events!";

            dayCard.appendChild(warning);

        }

        weatherResult.appendChild(dayCard);

    }

}


// ======================================
// WEATHER CODE DESCRIPTIONS
// ======================================

function getWeatherDescription(code) {

    if (code === 0) {
        return "☀️ Clear sky";
    }

    if (code === 1 || code === 2) {
        return "🌤️ Mainly clear or partly cloudy";
    }

    if (code === 3) {
        return "☁️ Overcast";
    }

    if (code >= 45 && code <= 48) {
        return "🌫️ Fog";
    }

    if (code >= 51 && code <= 57) {
        return "🌦️ Drizzle";
    }

    if (code >= 61 && code <= 67) {
        return "🌧️ Rain";
    }

    if (code >= 71 && code <= 77) {
        return "❄️ Snow";
    }

    if (code >= 80 && code <= 82) {
        return "🌧️ Rain showers";
    }

    if (code >= 85 && code <= 86) {
        return "🌨️ Snow showers";
    }

    if (code >= 95) {
        return "⛈️ Thunderstorm";
    }

    return "Weather conditions unavailable";

}


// ======================================
// WEATHER BUTTON EVENTS
// ======================================

weatherBtn.addEventListener("click", function() {

    getWeather(cityInput.value);

});


cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather(cityInput.value);
    }

});


// ======================================
// RETRY WEATHER REQUEST
// ======================================

retryWeather.addEventListener("click", function() {

    if (lastSearchedCity !== "") {
        getWeather(lastSearchedCity);
    }

});


// ======================================
// START THE APPLICATION
// ======================================

displayOrders();
