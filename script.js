const API_KEY = "190ef4abfa5c0ab633c55599e62ddba6";

function setBackground(condition) {
  const body = document.body;
  if (condition.includes("Clear")) {
    body.style.backgroundImage = "url('images/sunny.jpg')";
  } else if (condition.includes("Rain")) {
    body.style.backgroundImage = "url('images/rainy.jpg')";
  } else if (condition.includes("Snow")) {
    body.style.backgroundImage = "url('images/snow.jpg')";
  } else if (condition.includes("Cloud")) {
    body.style.backgroundImage = "url('images/cloudy.jpg')";
  } else if (condition.includes("Thunderstorm")) {
    body.style.backgroundImage = "url('images/storm.jpg')";
  } else {
    body.style.backgroundImage = "linear-gradient(to right, #74ebd5, #acb6e5)";
  }
}

function getWeather() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) {
    showError("Please enter a city name.");
    return;
  }
  fetchWeatherData(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
  getForecast(city);
}

function fetchWeatherData(url) {
  const weatherBox = document.getElementById("weatherBox");
  const error = document.getElementById("error");

  fetch(url)
    .then(response => response.json())
    .then(data => {
      if (data.cod !== 200) {
        showError("City not found. Please try again.");
        return;
      }
      const tempF = celsiusToFahrenheit(data.main.temp);
        document.getElementById("temp").textContent = `Temp: ${data.main.temp}°C / ${tempF.toFixed(1)}°F`;


      document.getElementById("cityName").textContent = `${data.name}, ${data.sys.country}`;
      document.getElementById("temp").textContent = `Temp: ${data.main.temp}°C`;
      document.getElementById("desc").textContent = `Weather: ${data.weather[0].description}`;
      document.getElementById("humidity").textContent = `Humidity: ${data.main.humidity}%`;
      document.getElementById("wind").textContent = `Wind Speed: ${data.wind.speed} m/s`;

      const iconCode = data.weather[0].icon;
      document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

      weatherBox.style.display = "block";
      error.textContent = "";

      setBackground(data.weather[0].main);
    })
    .catch(() => {
      showError("Unable to fetch weather data.");
    });
}

function celsiusToFahrenheit(celsius) {
  return (celsius * 9 / 5) + 32;
}

function getForecast(city) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;
  fetch(url)
    .then(response => response.json())
    .then(data => {
      const forecastContainer = document.getElementById("forecast");
      const forecastTitle = document.getElementById("forecastTitle");
      forecastContainer.innerHTML = "";

      if (data.cod !== "200") {
        forecastTitle.style.display = "none";
        return;
      }

      const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

      daily.forEach(day => {
        const div = document.createElement("div");
        div.classList.add("forecast-day");
        div.innerHTML = `
          <h4>${new Date(day.dt_txt).toDateString()}</h4>
          <img src="<https://openweathermap.org/img/wn/${day.weather>[0].icon}.png" alt="icon"/>
          <p>${day.main.temp} °C</p>
          <p>${day.weather[0].description}</p>
        `;
        forecastContainer.appendChild(div);
      });

      forecastTitle.style.display = "block";
    })
    .catch(() => {
      console.error("Error fetching forecast");
    });
}

function showError(msg) {
  document.getElementById("error").textContent = msg;
  document.getElementById("weatherBox").style.display = "none";
  document.getElementById("forecastTitle").style.display = "none";
  document.getElementById("forecast").innerHTML = "";
}

function getWeatherByLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(position => {
      const { latitude, longitude } = position.coords;
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
      fetchWeatherData(url);

      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
      fetch(forecastUrl)
        .then(res => res.json())
        .then(data => {
          const forecastContainer = document.getElementById("forecast");
          const forecastTitle = document.getElementById("forecastTitle");
          forecastContainer.innerHTML = "";

          const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));
          daily.forEach(day => {
            const div = document.createElement("div");
            div.classList.add("forecast-day");
            div.innerHTML = `
              <h4>${new Date(day.dt_txt).toDateString()}</h4>
              <img src="<https://openweathermap.org/img/wn/${day.weather>[0].icon}.png" alt="icon"/>
              <p>${day.main.temp} °C</p>
              <p>${day.weather[0].description}</p>
            `;
            forecastContainer.appendChild(div);
          });

          forecastTitle.style.display = "block";
        });
    });
  } else {
    showError("Geolocation not supported by this browser.");
  }
}

const toggle = document.getElementById("darkModeToggle");
toggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark"));
});

if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark");
}
