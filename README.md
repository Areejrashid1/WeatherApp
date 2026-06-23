# Weather & Air Quality Dashboard

A comprehensive, responsive web dashboard providing real-time weather observations, global 5-day weather forecasts, atmospheric metrics, and an integrated Air Quality Index (AQI) monitor. The application leverages OpenWeatherMap APIs and standard browser Geolocation tools to deliver precise metrics based on user search or physical location.

---

## 🚀 Features

* **Tri-API Fetch Coordination:** Concurrently hits three separate endpoint tracks (Current Weather, 5-Day Forecast, and Air Pollution).
* **Geolocation Support:** Features reverse-geocoding to detect and fetch the user's local city metrics automatically via browser hardware context.
* **Asynchronous Micro-UI Updates:** Seamlessly replaces layout structural placeholders with clean, structured template literals upon network resolution.
* **Timezone-Corrected Visuals:** Utilizes `moment.js` to mathematically offset Unix timestamps against API timezone strings for accurate sunrise and sunset times.

---

## 🧠 Deep-Dive JavaScript Logic (Study Notes)

This codebase is an advanced study guide for asynchronous API execution, functional composition, data mapping, and hardware integration.

### 1. Sequential Fetch Orchestration

```javascript
function getWeatherDetails(name, lat, lon, country, state) {
  let WEATHER_API_URL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api_key}`,
      FORECAST_API_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${api_key}`,
      AIR_POLLUTION_API_URL = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${api_key}`;

```

* **The Architecture:** The system decouples *finding location coordinates* from *fetching weather details*. Once coordinates (`lat`, `lon`) are secured via the Geocoding API, this function acts as the supervisor that triggers three parallel asynchronous network queries via the Promises-based `fetch()` API.

### 2. Destructuring and Data Mapping (AQI)

```javascript
let { co, no, no2, o3, so2, pm2_5, pm10, nh3 } = data.list[0].components;

```

* **Object Destructuring:** Instead of typing `data.list[0].components.co` repeatedly, ES6 destructuring extracts deep properties cleanly into local variables.
* **Index Mapping:** The array `aqiList = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor']` acts as a lookup dictionary. The API returns an index number ($1$ to $5$) via `data.list[0].main.aqi`. The script adjusts this values to match zero-indexed arrays:
```javascript
aqiList[data.list[0].main.aqi - 1]

```



### 3. Absolute Timezone Adjustments

```javascript
let sRiseTime = moment.utc(sunrise, 'X').add(timezone, 'seconds').format('hh:mm A');

```

* **The Trap:** If an API returns a Unix sunrise timestamp like `1718103600`, processing it natively via `new Date()` shows the time relative to *your browser's* timezone, not the city's timezone.
* **The Solution:** 1. `moment.utc(sunrise, 'X')` parses the timestamp precisely in universal absolute time (UTC) using the Unix format ('X').
2. `.add(timezone, 'seconds')` shifts the timeline horizontally by the exact positive or negative seconds offset returned by OpenWeatherMap for that specific city.
3. `.format('hh:mm A')` renders a readable string without browser regional interference.

### 4. Kelvin to Celsius Conversion

```javascript
(data.main.temp - 273.15).toFixed(2)

```

* **Thermodynamic Conversion:** By default, OpenWeatherMap returns temperature in Kelvin ($K$). To transform this value into standard Celsius ($^\circ\text{C}$), the mathematical formula applied is:

$$^\circ\text{C} = K - 273.15$$

* **`.toFixed(2)`**: Limits trailing floating-point decimals to exactly two structural digits, preventing UI line breaking from extended float variables.

### 5. Algorithmic Data Filtering (5-Day Forecast)

```javascript
let uniqueForecastDays = [];
let fiveDaysForecast = data.list.filter(forecast => {
  let forecastDate = new Date(forecast.dt_txt).getDate();
  if (!uniqueForecastDays.includes(forecastDate)) {
    return uniqueForecastDays.push(forecastDate);
  }
});

```

* **The Problem:** The `/forecast` endpoint sends a dense array of data points recorded every 3 hours ($8 \text{ packets per day} \times 5 \text{ days} = 40 \text{ items}$). Displaying all 40 elements breaks a standard 5-day UI layout.
* **The Filtering Logic:** The `.filter()` method processes all 40 elements sequentially. The script tracks day values (e.g., the $23\text{rd}$). If a date is not yet inside `uniqueForecastDays`, it registers it via `.push()` and evaluates to a truthy value, capturing only the *first sequential entry* for each distinct day.

---

### 6. Geolocation Integration & Error Catching

```javascript
navigator.geolocation.getCurrentPosition(success, error);

```

* **Hardware Interfacing:** Queries the browser's native location tracking module.
* **Callback Split Architecture:** This pattern requires two terminal execution routes:
* `success(position)`: Triggered if permission is cleared. Extracts layout positions (`coords.latitude`/`coords.longitude`), passes them into a Reverse Geocoding path, and calls the master rendering loops.
* `error(err)`: Handles fallback flows if users deny system access or if hardware GPS coordinates error out.



---

## ⚙️ Architectural Quirks & Code Review Notes

While reading through these scripts for structural review, take note of the following runtime behaviors:

> 🛠️ **Review Note (Redundant Theme Blocks):**
> The codebase contains two distinct structural approaches to style modifications:
> 1. `setTheme(iconCode)` which searches for day/night indicators (`"d"` vs `"n"`) embedded inside the API's icon code strings to toggle layout classes.
> 2. `setDayNightBackground(sunrise, sunset)` which checks system times against converted timestamp boundaries.
> 
> 
> *Note:* Inside `setDayNightBackground`, the variables `sunrise *= 1000` and `sunset *= 1000` are calculated *after* the parameters are passed into the function already pre-multiplied inside the primary fetch call (`sunrise * 1000`). This causes a timing calculation overflow error ($10^6$ multiplier discrepancy). For clean execution, strip out the inline multiplication inside the `fetch` block or remove the assignment strings inside the lower definition utility.

---

## 📝 Key Interview Concepts Covered

* **Promises and Chaining:** Handling async network boundaries predictably via sequential `.then()` controls.
* **Template Literals:** Using backticks (`) to construct dynamic layout cards directly in memory before shifting them into active DOM contexts.
* **Array Optimization Patterns:** Using native array parsing techniques like `.filter()` and tracking structures (`includes`) to strip out raw timeline arrays into curated layouts.
