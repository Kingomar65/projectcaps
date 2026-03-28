
fetch("https://api.open-meteo.com/v1/forecast?latitude=14.60&longitude=121.10&current_weather=true")
.then(res=>res.json())
.then(data=>{

let w=data.current_weather;

document.getElementById("weatherData").innerHTML =
`Temperature: ${w.temperature} °C<br>
Wind: ${w.windspeed} km/h`;

});
