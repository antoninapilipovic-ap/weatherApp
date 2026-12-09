const form = document.querySelector("#searchForm");
const cityInput = document.querySelector("#cityInput");
const searchButton = document.querySelector("#searchButton");
const weatherCard = document.querySelector("#weatherCard");
const statusMessage = document.querySelector("#statusMessage");
const todayLabel = document.querySelector("#todayLabel");

const weatherCodes = {
    0: ["Vedro", "☀️"],
    1: ["Pretežno vedro", "🌤️"],
    2: ["Delimično oblačno", "⛅"],
    3: ["Oblačno", "☁️"],
    45: ["Magla", "🌫️"],
    48: ["Magla sa injem", "🌫️"],
    51: ["Slaba rosulja", "🌦️"],
    53: ["Umerena rosulja", "🌦️"],
    55: ["Jaka rosulja", "🌧️"],
    56: ["Slaba ledena rosulja", "🌧️"],
    57: ["Jaka ledena rosulja", "🌧️"],
    61: ["Slaba kiša", "🌦️"],
    63: ["Umerena kiša", "🌧️"],
    65: ["Jaka kiša", "🌧️"],
    66: ["Slaba ledena kiša", "🌧️"],
    67: ["Jaka ledena kiša", "🌧️"],
    71: ["Slab sneg", "🌨️"],
    73: ["Umeren sneg", "🌨️"],
    75: ["Jak sneg", "❄️"],
    77: ["Snežne pahulje", "🌨️"],
    80: ["Kratkotrajni pljuskovi", "🌦️"],
    81: ["Umereni pljuskovi", "🌧️"],
    82: ["Jaki pljuskovi", "🌧️"],
    85: ["Snežni pljuskovi", "🌨️"],
    86: ["Jaki snežni pljuskovi", "❄️"],
    95: ["Grmljavina", "⛈️"],
    96: ["Grmljavina i grad", "⛈️"],
    99: ["Jaka grmljavina i grad", "⛈️"]
};

function setStatus(message = "", isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("error", isError);
}

async function getWeather(city) {
    searchButton.disabled = true;
    searchButton.innerHTML = 'Tražim <span aria-hidden="true">…</span>';
    setStatus("Učitavam vremensku prognozu…");

    try {
        const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
        geoUrl.search = new URLSearchParams({ name: city, count: "1", language: "sr", format: "json" });
        const geoResponse = await fetch(geoUrl);
        if (!geoResponse.ok) throw new Error("Trenutno ne mogu da pronađem grad. Pokušaj ponovo.");
        const geoData = await geoResponse.json();
        const place = geoData.results?.[0];
        if (!place) throw new Error(`Nisam pronašao grad „${city}“. Proveri naziv i pokušaj ponovo.`);

        const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
        weatherUrl.search = new URLSearchParams({
            latitude: place.latitude,
            longitude: place.longitude,
            current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
            timezone: "auto",
            temperature_unit: "celsius",
            wind_speed_unit: "kmh"
        });
        const weatherResponse = await fetch(weatherUrl);
        if (!weatherResponse.ok) throw new Error("Podaci o vremenu trenutno nisu dostupni. Pokušaj ponovo.");
        let weatherData = await weatherResponse.json();
        renderWeather(place, weatherData);
        setStatus("");
    } catch (error) {
        setStatus(error.message || "Došlo je do greške. Proveri internet vezu i pokušaj ponovo.", true);
    } finally {
        searchButton.disabled = false;
        searchButton.innerHTML = 'Pretraži <span aria-hidden="true">→</span>';
    }
}

function renderWeather(place, data) {
    const current = data.current;
    const [description, icon] = weatherCodes[current.weather_code] || ["Promenljivo", "🌤️"];
    document.querySelector("#cityName").textContent = place.name;
    document.querySelector("#countryName").textContent = place.country || place.admin1 || "";
    document.querySelector("#temperature").textContent = Math.round(current.temperature_2m);
    document.querySelector("#weatherDescription").textContent = description;
    document.querySelector("#weatherIcon").textContent = icon;
    document.querySelector("#humidity").textContent = current.relative_humidity_2m;
    document.querySelector("#windSpeed").textContent = Math.round(current.wind_speed_10m);
    document.querySelector("#updatedAt").textContent = `Ažurirano u ${new Intl.DateTimeFormat("sr-Latn-RS", { hour: "2-digit", minute: "2-digit", timeZone: data.timezone }).format(new Date())}`;
    weatherCard.hidden = false;
}

form.addEventListener("submit", event => {
    event.preventDefault();
    const city = cityInput.value.trim();
    if (city) getWeather(city);
});

todayLabel.textContent = new Intl.DateTimeFormat("sr-Latn-RS", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
getWeather(cityInput.value);
