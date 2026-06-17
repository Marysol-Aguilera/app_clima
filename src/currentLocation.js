import React from "react";
import apiKeys from "./apiKeys";
import Clock from "react-live-clock";
import Forcast from "./forcast";
import loader from "./images/WeatherIcons.gif";
import ReactAnimatedWeather from "react-animated-weather";
const dateBuilder = (d) => {
  let months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  let days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  let day = days[d.getDay()];
  let date = d.getDate();
  let month = months[d.getMonth()];
  let year = d.getFullYear();

  return `${day}, ${date} ${month} ${year}`;
};
const defaults = {
  color: "white",
  size: 112,
  animate: true,
};
class Weather extends React.Component {
  state = {
    lat: undefined,
    lon: undefined,
    errorMessage: undefined,
    temperatureC: undefined,
    temperatureF: undefined,
    city: undefined,
    country: undefined,
    humidity: undefined,
    description: undefined,
    icon: "CLEAR_DAY",
    sunrise: undefined,
    sunset: undefined,
    errorMsg: undefined,
  };

componentDidMount() {
    console.info("[Weather Component] El componente se ha montado. Solicitando geolocalización...");

    if (navigator.geolocation) {
      this.getPosition()
        .then((position) => {
          console.info(`[Weather Geolocation] Coordenadas obtenidas: Lat ${position.coords.latitude}, Lon ${position.coords.longitude}`);
          this.getWeather(position.coords.latitude, position.coords.longitude);
        })
        .catch((err) => {
          // console.error para registrar que el usuario denegó el permiso o falló el GPS
          console.error("[Weather Geolocation] Permiso denegado o error de ubicación:", err);
          
          this.getWeather(28.67, 77.22);
          alert(
            "You have disabled location service. Allow 'This APP' to access your location. Your current location will be used for calculating Real time weather."
          );
        });
    } else {
      console.error("[Weather Geolocation] La geolocalización no está disponible en este navegador.");
      alert("Geolocation not available");
    }

    this.timerID = setInterval(
      () => {
        console.info("[Weather Timer] Actualizando clima automáticamente de forma periódica (cada 10 min)...");
        this.getWeather(this.state.lat, this.state.lon);
      },
      600000
    );
  }

  componentWillUnmount() {
    console.info("[Weather Component] Desmontando componente. Limpiando el temporizador...");
    clearInterval(this.timerID);
  }

  // tick = () => {
  //   this.getPosition()
  //   .then((position) => {
  //     this.getWeather(position.coords.latitude, position.coords.longitude)
  //   })
  //   .catch((err) => {
  //     this.setState({ errorMessage: err.message });
  //   });
  // }

  getPosition = (options) => {
    return new Promise(function (resolve, reject) {
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
  };
getWeather = async (lat, lon) => {
    try {
      console.info(`[Weather API] Llamando a la API para coordenadas: Lat ${lat}, Lon ${lon}`);
      
      const api_call = await fetch(
        `${apiKeys.base}weather?lat=${lat}&lon=${lon}&units=metric&APPID=${apiKeys.key}`
      );
      const data = await api_call.json();
      
      // console.log para inspeccionar la estructura de los datos recibidos
      console.log("[Weather API] Datos de ubicación actual recibidos:", data);

      this.setState({
        lat: lat,
        lon: lon,
        city: data.name,
        temperatureC: Math.round(data.main.temp),
        temperatureF: Math.round(data.main.temp * 1.8 + 32),
        humidity: data.main.humidity,
        main: data.weather[0].main,
        country: data.sys.country,
      });

      console.log(`[Weather State] Icono seleccionado basado en clima actual: ${this.state.main}`);

      switch (this.state.main) {
        case "Haze": this.setState({ icon: "CLEAR_DAY" }); break;
        case "Clouds": this.setState({ icon: "CLOUDY" }); break;
        case "Rain": this.setState({ icon: "RAIN" }); break;
        case "Snow": this.setState({ icon: "SNOW" }); break;
        case "Dust": this.setState({ icon: "WIND" }); break;
        case "Drizzle": this.setState({ icon: "SLEET" }); break;
        case "Fog": this.setState({ icon: "FOG" }); break;
        case "Smoke": this.setState({ icon: "FOG" }); break;
        case "Tornado": this.setState({ icon: "WIND" }); break;
        default: this.setState({ icon: "CLEAR_DAY" });
      }
    } catch (apiError) {
      // console.error en caso de que falle el fetch por red o JSON corrupto
      console.error("[Weather API] Error crítico en la llamada de red de getWeather:", apiError);
    }
  };

  render() {
    if (this.state.temperatureC) {
      return (
        <React.Fragment>
          <div className="city">
            <div className="title">
              <h2>{this.state.city}</h2>
              <h3>{this.state.country}</h3>
            </div>
            <div className="mb-icon">
              {" "}
              <ReactAnimatedWeather
                icon={this.state.icon}
                color={defaults.color}
                size={defaults.size}
                animate={defaults.animate}
              />
              <p>{this.state.main}</p>
            </div>
            <div className="date-time">
              <div className="dmy">
                <div id="txt"></div>
                <div className="current-time">
                  <Clock format="HH:mm:ss" interval={1000} ticking={true} />
                </div>
                <div className="current-date">{dateBuilder(new Date())}</div>
              </div>
              <div className="temperature">
                <p>
                  {this.state.temperatureC}°<span>C</span>
                </p>
                {/* <span className="slash">/</span>
                {this.state.temperatureF} &deg;F */}
              </div>
            </div>
          </div>
          <Forcast icon={this.state.icon} weather={this.state.main} />
        </React.Fragment>
      );
    } else {
      return (
        <React.Fragment>
          <img src={loader} alt="Loading..." style={{ width: "50%", WebkitUserDrag: "none" }} />
          <h3 style={{ color: "white", fontSize: "22px", fontWeight: "600" }}>
            Detecting your location
          </h3>
          <h3 style={{ color: "white", marginTop: "10px" }}>
            Your current location wil be displayed on the App <br></br> & used
            for calculating Real time weather.
          </h3>
        </React.Fragment>
      );
    }
  }
}

export default Weather;
