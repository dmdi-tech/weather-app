// current elements
const locationInput = document.getElementById('location-input');
const searchButton = document.getElementById('search-button');
const cityElement = document.getElementById('city-name');
const temperatureElement = document.getElementById('temp');
const descriptionElement = document.getElementById('description');

// daily forecast card element
const dailyForecastElement = document.getElementById('daily-forecast');

// first, fetch weather data using searched location
async function fetchData(location) {
    try {
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=10&language=en&format=json`);

        // check if response is OK
        if(!response.ok) {
            throw new Error('Error: Response not OK.')
        }

        // parse data to json
        const data = await response.json();

        // if nothing is returned, throw error
        if (!data.results || data.results.length === 0) {
            alert('Error: Location not found.');
            return;
        }

        // save the first location
        const result = data.results[0];

        // return location info
        const location_info = {
            name: result.name,               // return name
            lat: result.latitude,            // return lat
            long: result.longitude,          // return long
            admin1: result.admin1,           // return state
            country: result.country,         // return country
        }

        console.log(location_info); // for logging

        return location_info;

    } catch (error) {
        console.error("Error: ", error);
    }
}

// then return wanted data
// for simple reasons, current temperature and 3 day forecast
async function getWeather(location) {
    try {
        // get coordinates 
        const city = await fetchData(location);
        
        // fetch data using searched location latitude and longitude
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.long}&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m&current=temperature_2m&timezone=America%2FNew_York&forecast_days=3`)

        // check if response is OK
        if(!response.ok) {
            throw new Error('Error: Response not OK.')
        }

        // parse data to json
        const data = await response.json();

        // log data
        console.log(data);

        const weather_data = {
            location: city,         // return city, what will be displayed in city-name
            current: data.current,  // returns current data
            daily: data.daily,      // and daily for 3 day forecast
        }

        console.log(weather_data);

        return weather_data;

    } catch (error) {
        console.error("Error: ", error);
    }
}

// add search button event listener
searchButton.addEventListener('click', async () => {
    const location = locationInput.value.trim();
    try {

        // make sure user enters location
        if (!location) {
            alert("Please enter location.")
            return;
        }

        // validate that only letters are entered
        const regex = /^[a-zA-Z\s]+$/;
        if (!regex.test(location)) {
            alert("Please enter characters only.")
            return;
        }

        // add loading message
        cityElement.innerHTML = 'Loading...';

        // get weather data
        const weatherData = await getWeather(location);

        // render the info
        renderLocationInfo(weatherData);
        renderThreeDayForecast(weatherData);

    } catch(error) {
        console.error("Error: ", error);
    }
});

// function for converting temp from celsius to fahrenheit
function celsiusToFahrenheit(celsius) {
    return (celsius * 9/5) + 32;
}
    
// update main section with searched city weather data
function renderLocationInfo(weatherData) {
    const currentWeatherData = weatherData.current;
    const locationData = weatherData.location;

    cityElement.innerHTML = `
        <h1 class="text-3xl" id="city-name">
            ${locationData.name}, ${locationData.admin1}, ${locationData.country}
        </h1>
    `

    temperatureElement.innerHTML = `
        <!-- display temp -->
        <h1 class="p-2 text-8xl" id="temp">
            ${Math.round(celsiusToFahrenheit(currentWeatherData.temperature_2m))}℉
        </h1>
    `
}

// display 3-day forecast
function renderThreeDayForecast(weatherData) {
    dailyForecastElement.innerHTML = "";

    for(let i = 0; i < 3; i++){
        // days are returned as 2025-08-07 so convert it todays of the week
        const day = new Date(weatherData.daily.time[i]).toLocaleDateString('en-US',{weekday: 'long'});
        
        const maxTemp = weatherData.daily.temperature_2m_max[i];
        const minTemp = weatherData.daily.temperature_2m_min[i];
        const weatherCode = weatherData.daily.weather_code[i];
        
        // returns weather conditions based on the weather codes provided by OpenMeteo
        const weatherCondition = getWeatherCodes(weatherCode); 
        
        const elem = document.createElement("div")

        elem.innerHTML =  `
            <div class="flex flex-col items-center bg-white p-5 rounded-xl shadow-xl">
                <h1 class="text-2xl" id="date">
                    ${day}
                </h1>

                <img class="" />
                <p>Condition: ${weatherCondition}</p>

                <h3>Min Temp: ${Math.round(celsiusToFahrenheit(maxTemp))}℉</h3>
                <h3>Max Temp: ${Math.round(celsiusToFahrenheit(minTemp))}℉</h3>
            </div>
        `
        dailyForecastElement.append(elem);
    }

    
}

//weather codes
function getWeatherCodes(code) {
    const weatherCodes = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        56: 'Light freezing drizzle',
        57: 'Dense freezing drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        66: 'Light freezing rain',
        67: 'Heavy freezing rain',
        71: 'Slight snow',
        73: 'Moderate snow',
        75: 'Heavy snow',
        77: 'Snow grains',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail'
    };

    return weatherCodes[code];
}