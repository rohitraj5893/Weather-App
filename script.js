const userTab = document.querySelector('[data-userWeather]');
const searchTab = document.querySelector('[data-searchWeather]');
const userContainer = document.querySelector(".weather-container");

const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector(".form-container");
const userInfoContainer = document.querySelector(".user-info-container");
const loadingScreen = document.querySelector(".loader-container");
const errorContainer = document.querySelector('.error404');
const errorMsg = document.querySelector('[data-error]');


let currTab = userTab;
let API_KEY = 'd1845658f92b31c64bd94f06f7188c9c';
currTab.classList.add('current-tab');
getfromSessionStorage();



userTab.addEventListener('click', () => {
    switchTab(userTab);
});
searchTab.addEventListener('click', () => {
    switchTab(searchTab);
});


function switchTab(newTab) {
    if (newTab != currTab) {
        currTab.classList.remove('current-tab')
        currTab = newTab;
        currTab.classList.add('current-tab');
        // kya search waala tab invisible he, to use visible kar do
        if (!searchForm.classList.contains('active')) {
            grantAccessContainer.classList.remove('active');
            userInfoContainer.classList.remove('active');
            errorContainer.classList.remove('active');
            searchForm.classList.add('active');

        }
        // main pahale search bale tab par tha , ab mujhe yourWeather waale tab ko visible karna  h
        else {
            searchForm.classList.remove('active');
            errorContainer.classList.remove('active');
            grantAccessContainer.classList.add('active');
            userInfoContainer.classList.remove('active');
            // ab me yourWeather waale tab par aa gya hu, to mujhe weather bhi show karna h
            getfromSessionStorage();
        }
        
    }

    
}



// check if coordinate is already present in session storage
function getfromSessionStorage() {
    const localCoordinate = sessionStorage.getItem('user-coordinates');
    if (!localCoordinate) {
        grantAccessContainer.classList.add('active');
    
    }
    else {
        const coordinate = JSON.parse(localCoordinate);
        fetchWeatherInfo(coordinate);
    }
}


// fetch data from API usin latitude and longitude
async function fetchWeatherInfo(coordinate) {
    let { lati, long } = coordinate;
    grantAccessContainer.classList.remove('active');
    loadingScreen.classList.add('active');

    try {
        // API CALL
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lati}&lon=${long}&appid=${API_KEY}`);
        let data = await response.json();
        loadingScreen.classList.remove('active');
        if(data?.cod == 400){
          userInfoContainer.classList.remove('active');
          errorMsg.innerText = data?.message;
          errorContainer.classList.add('active');
          console.log('Error - 400');
          return;
        }
        userInfoContainer.classList.add('active');
        renderWeatherInfo(data);
        

    }
    catch (err) {
        console.log('Invalid Coordinates!');
    }

}


//show weather information on UI
function renderWeatherInfo(data) {
    // fetch all neccesary element
    const cityName = document.querySelector('[data-cityName]');
    const countryIcon = document.querySelector('[data-countryIcon]')
    const cityDesc = document.querySelector('[data-weatherDesc]');
    const weatherIcon = document.querySelector('[data-weatherIcon]');
    const temp = document.querySelector('[data-temp]');
    const windSpeed = document.querySelector('[data-windSpeed]');
    const humidity = document.querySelector('[data-humidity]');
    const clouds = document.querySelector('[data-clouds]');


    cityName.innerText = data?.name;
    countryIcon.src = `https://flagcdn.com/40x30/${data?.sys?.country?.toLowerCase()}.png`;
    cityDesc.innerText = data?.weather?.[0]?.description;
    weatherIcon.src = `http://openweathermap.org/img/wn/${data?.weather?.[0]?.icon}.png`;
    temp.innerText = data?.main?.temp + "°C";
    windSpeed.innerText = data?.wind?.speed + "m/s";
    humidity.innerText = data?.main?.humidity +"%";
    clouds.innerText = data?.clouds?.all + "%";
}

// Find the Coordinates of current Location
const grantAccessButton = document.querySelector('[data-grantAccess]');
grantAccessButton.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(showPosition);
    }
    else {
        console.log('Current Brower not supported Geolocation!');
    }
});
function showPosition(Position) {
    const userCoordinate = {
        lat: Position.coords.latitude,
        lon: Position.coords.longitude
    }
    // store the coordiante into the sessionStorage
    sessionStorage.setItem('user-coordinates', JSON.stringify(userCoordinate));
    fetchWeatherInfo(userCoordinate);

}

// search weather via a city name
const inputCity = document.querySelector('[data-searchInput]');

searchForm.addEventListener('submit',(e) => {
    e.preventDefault();
    const City = inputCity.value;
    showWeatherInfo(City);

});

async function showWeatherInfo(City){
    
    loadingScreen.classList.add('active');
    userInfoContainer.classList.remove('active');
    grantAccessContainer.classList.remove('active');
    try{
    let response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${City}&appid=${API_KEY}`);
    let data = await response.json();
    loadingScreen.classList.remove('active');
      if(data?.cod == 404){
          userInfoContainer.classList.remove('active');
          errorMsg.innerText = data?.message;
          errorContainer.classList.add('active');
          console.log('Erro-404');
          return;
        }
    userInfoContainer.classList.add('active');
    renderWeatherInfo(data);
    }
    catch(err){
       
        console.log("City Not Found!");
    }
   
}



