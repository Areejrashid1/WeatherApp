let cityInput = document.getElementById('city-Input');
let searchBtn = document.getElementById('searchBtn');
let api_key = 'c6ffe1ea1cc4f7a679a71cb613017975';
let currentweatherCard = document.querySelector('.weather-left .card');
let fiveDaysForecastcard = document.querySelector('.day-forecast');
let aqiCard = document.querySelector('.highlights .card');
let sunriseCard = document.querySelector('#sunrise');
let humidityval = document.getElementById('humdityval');
let pressureval = document.getElementById('pressureval');
let visibiltyval = document.getElementById('visibility');
let windspeedval = document.getElementById('windspeedval');
let feelsval = document.getElementById('feelsval');
let hourlycard = document.querySelector('.hourly-forecast');
let aqiList = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];

function getWeatherDetails(name, lat, lon, country, state) {
  let WEATHER_API_URL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api_key}`,
    FORECAST_API_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${api_key}`,
    AIR_POLLUTION_API_URL = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${api_key}`;

  let days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  let months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Air Pollution
  fetch(AIR_POLLUTION_API_URL)
    .then(res => res.json())
    .then(data => {
      let { co, no, no2, o3, so2, pm2_5, pm10, nh3 } = data.list[0].components;
      aqiCard.innerHTML = `
         <div class="card-head">
            <p>Air Quality Index</p>
            <p class="air-index aqi-${data.list[0].main.aqi}">
              ${aqiList[data.list[0].main.aqi - 1]}
            </p>
         </div>
         <div class="air-indices">
            <i class="fa-solid fa-wind"></i>
            <div class="item"><p>PM2.5</p><h2>${pm2_5}</h2></div>
            <div class="item"><p>PM10</p><h2>${pm10}</h2></div>
            <div class="item"><p>SO2</p><h2>${so2}</h2></div>
            <div class="item"><p>CO</p><h2>${co}</h2></div>
            <div class="item"><p>NO</p><h2>${no}</h2></div>
            <div class="item"><p>NO2</p><h2>${no2}</h2></div>
            <div class="item"><p>NH3</p><h2>${nh3}</h2></div>
            <div class="item"><p>O3</p><h2>${o3}</h2></div>
         </div>
       `;
    })
    .catch(() => {
      alert('Failed to fetch Air Quality Index');
    });

  // Current Weather
  fetch(WEATHER_API_URL)
    .then(res => res.json())
    .then(data => {
      let iconCode = data.weather[0].icon;
      setTheme(iconCode); // ✅ Apply day/night theme based on icon

      let { sunrise, sunset } = data.sys,
        { timezone, visibility } = data,
        { humidity, pressure, feels_like } = data.main,
        { speed } = data.wind;

      // ✅ Now safe to call setDayNightBackground
      setDayNightBackground(sunrise * 1000, sunset * 1000);

      let date = new Date();
      currentweatherCard.innerHTML = `
         <div class="current-weather">
            <div class="details">
              <p>Now</p>
              <h2>${(data.main.temp - 273.15).toFixed(2)}&deg; C</h2>
              <p>${data.weather[0].description}</p>
            </div>
            <div class="weather-icons">
              <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="">
            </div>
         </div>
         <hr>
         <div class="card-footer">
            <p><i class="fa-solid fa-calendar-days"></i> 
              ${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}
            </p>
            <p><i class="fa-solid fa-location-dot"></i> ${name}, ${country}</p>
         </div>
      `;

      let sRiseTime = moment.utc(sunrise, 'X').add(timezone, 'seconds').format('hh:mm A'),
        sSetTime = moment.utc(sunset, 'X').add(timezone, 'seconds').format('hh:mm A');

      sunriseCard.innerHTML = `
         <div class="card-head"><p>Sunrise & Sunset</p></div>
         <div class="sunrise-sunset">
            <div class="item">
              <div class="icon"><img src="sunrise.png" alt=""></div>
              <div><p>Sunrise</p><h2>${sRiseTime}</h2></div>
            </div>
            <div class="item">
              <div class="icon"><img src="sunset.png" alt=""></div>
              <div><p>Sunset</p><h2>${sSetTime}</h2></div>
            </div>
         </div>
      `;

      humidityval.innerHTML = `${humidity}%`;
      pressureval.innerHTML = `${pressure}hPa`;
      feelsval.innerHTML = `${(feels_like - 273.15).toFixed(2)}°C`;
      visibiltyval.innerHTML = `${(visibility / 1000).toFixed(2)} km`;
      windspeedval.innerHTML = `${speed} m/s`;
    })
    .catch(() => {
      alert('Failed to fetch current weather');
    });

  // Forecast
  fetch(FORECAST_API_URL)
    .then(res => res.json())
    .then(data => {
      let hourlyForecast = data.list;
      hourlycard.innerHTML = ``;
      for (let i = 0; i <= 7; i++) {
        let hrforecastDate = new Date(hourlyForecast[i].dt_txt);
        let hr = hrforecastDate.getHours();
        let a = 'PM';
        if (hr < 12) a = 'AM';
        if (hr == 0) hr = 12;
        if (hr > 12) hr = hr - 12;

        hourlycard.innerHTML += `
          <div class="card">
              <p>${hr} ${a}</p>
              <img src="https://openweathermap.org/img/wn/${hourlyForecast[i].weather[0].icon}.png" alt="">
              <p>${(hourlyForecast[i].main.temp - 273.15).toFixed(2)}&deg;C</p>
          </div>
        `;
      }

      let uniqueForecastDays = [];
      let fiveDaysForecast = data.list.filter(forecast => {
        let forecastDate = new Date(forecast.dt_txt).getDate();
        if (!uniqueForecastDays.includes(forecastDate)) {
          return uniqueForecastDays.push(forecastDate);
        }
      });

      fiveDaysForecastcard.innerHTML = ``;
      for (let i = 1; i < fiveDaysForecast.length; i++) {
        let date = new Date(fiveDaysForecast[i].dt_txt);
        fiveDaysForecastcard.innerHTML += `
          <div class="forecast-item">
              <div class="icon-wrapper">
                  <img src="https://openweathermap.org/img/wn/${fiveDaysForecast[i].weather[0].icon}.png" alt="">
                  <span>${(fiveDaysForecast[i].main.temp - 273.15).toFixed(2)}&deg;C</span>
              </div>
              <p>${date.getDate()} ${months[date.getMonth()]}</p>
              <p>${days[date.getDay()]}</p>
          </div>
        `;
      }
    })
    .catch(() => {
      alert('Failed to fetch weather forecast');
    });
}

// Get city coordinates
function getCityCoordinates() {
  let cityName = cityInput.value.trim();
  cityInput.value = '';
  if (!cityName) return;

  let GEOCODING_API_URL = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${api_key}`;

  fetch(GEOCODING_API_URL)
    .then(res => res.json())
    .then(data => {
      if (!data || data.length === 0) {
        alert(`No results found for ${cityName}`);
        return;
      }
      let { name, lat, lon, country, state } = data[0];
      getWeatherDetails(name, lat, lon, country, state);
    })
    .catch(() => {
      alert(`Failed to fetch coordinates of ${cityName}`);
    });
}

// Search button
searchBtn.addEventListener('click', getCityCoordinates);

// Current location button
let currentLocationBtn = document.getElementById("currentLocation");
currentLocationBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(success, error);
  } else {
    alert("Geolocation is not supported by this browser.");
  }
});

function success(position) {
  let lat = position.coords.latitude;
  let lon = position.coords.longitude;

  let REVERSE_GEOCODING_URL = `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${api_key}`;
  fetch(REVERSE_GEOCODING_URL)
    .then(res => res.json())
    .then(data => {
      if (!data || data.length === 0) {
        alert("Could not determine your city from location.");
        return;
      }
      let { name, country, state } = data[0];
      getWeatherDetails(name, lat, lon, country, state);
    })
    .catch(() => {
      alert("Failed to fetch location details.");
    });
}

function error(err) {
  alert("Unable to retrieve location. Please allow location access.");
  console.error(err);
}

// Themes
function setTheme(iconCode) {
  let isDay = iconCode.includes("d");
  let body = document.body;

  if (isDay) {
    body.classList.add("day-theme");
    body.classList.remove("night-theme");
  } else {
    body.classList.add("night-theme");
    body.classList.remove("day-theme");
  }
}

function setDayNightBackground(sunrise, sunset) {
  const now = new Date();
  const currentTime = now.getTime();

  // Convert to ms
  sunrise *= 1000;
  sunset *= 1000;

  if (currentTime > sunrise && currentTime < sunset) {
    // 🌞 Day
    document.body.classList.add("day");
    document.body.classList.remove("night");
  } else {
    // 🌙 Night
    document.body.classList.add("night");
    document.body.classList.remove("day");
  }
}

// -----------------------
// script.js



