
const form = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");
const weatherCard = document.getElementById("weatherCard");
const themeBtn = document.getElementById("themeBtn");

const weatherCodes = {
    0: "Clear Sky ☀️",
    1: "Mainly Clear 🌤️",
    2: "Partly Cloudy ⛅",
    3: "Cloudy ☁️",
    45: "Fog 🌫️",
    48: "Fog 🌫️",
    51: "Light Drizzle 🌦️",
    53: "Drizzle 🌦️",
    55: "Heavy Drizzle 🌧️",
    61: "Rain 🌧️",
    63: "Moderate Rain 🌧️",
    65: "Heavy Rain 🌧️",
    80: "Rain Showers 🌦️",
    81: "Rain Showers 🌧️",
    82: "Heavy Rain Showers 🌧️",
    95: "Thunderstorm ⛈️"
};

// Get city coordinates
async function getCity(city) {
    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found!");
    }

    return data.results[0];
}

// Get weather information
async function getWeather(latitude, longitude) {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=5`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Weather data unavailable.");
    }

    return await response.json();
}

// Display 5-Day Forecast
function displayForecast(data) {
    const forecastContainer =
        document.getElementById("forecastContainer");

    forecastContainer.innerHTML = "";

    for (let i = 0; i < data.daily.time.length; i++) {
        const day = document.createElement("div");
        day.className = "forecast-day";

        const date = new Date(data.daily.time[i] + "T00:00:00");

        day.innerHTML = `
            <h3>${date.toLocaleDateString("en-US", {
                weekday: "short"
            })}</h3>
            <p>${weatherCodes[data.daily.weather_code[i]] || "Weather"}</p>
            <h3>${data.daily.temperature_2m_max[i]}°C</h3>
            <p>Min: ${data.daily.temperature_2m_min[i]}°C</p>
        `;

        forecastContainer.appendChild(day);
    }
}

// Search city
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        return;
    }

    message.textContent = "Loading weather data...";
    weatherCard.hidden = true;

    try {
        const location = await getCity(city);

        const data = await getWeather(
            location.latitude,
            location.longitude
        );

        const current = data.current;

        document.getElementById("cityName").textContent =
            `${location.name}, ${location.country}`;

        document.getElementById("temperature").textContent =
            `${current.temperature_2m} °C`;

        document.getElementById("condition").textContent =
            weatherCodes[current.weather_code] || "Weather information";

        document.getElementById("humidity").textContent =
            `${current.relative_humidity_2m}%`;

        document.getElementById("wind").textContent =
            `${current.wind_speed_10m} km/h`;

        document.getElementById("feelsLike").textContent =
            `${current.apparent_temperature} °C`;

        document.getElementById("sunrise").textContent =
            new Date(data.daily.sunrise[0]).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            });

        document.getElementById("sunset").textContent =
            new Date(data.daily.sunset[0]).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            });

        // Display 5-Day Forecast
        displayForecast(data);

        weatherCard.hidden = false;
        message.textContent = "";

    } catch (error) {
        message.textContent = error.message;
    }
});

// Dark Mode
themeBtn.addEventListener("click", function() {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        themeBtn.textContent = "☀️ Light Mode";
    } else {
        themeBtn.textContent = "🌙 Dark Mode";
    }
});
