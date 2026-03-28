
var map = L.map('map').setView([14.60,121.10],13);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(map);

fetch("api/get_devices.php")
.then(res=>res.json())
.then(data=>{

document.getElementById("totalDevices").innerText=data.length;

data.forEach(device=>{

let color="green";

if(device.float_switch==1) color="red";
else if(device.water_detected==1) color="yellow";

let marker=L.circleMarker(
[device.latitude,device.longitude],
{color:color,radius:8}
).addTo(map);

marker.bindPopup(`
<b>${device.name}</b><br>
Drainage ID: ${device.drainage_id}<br>
Water: ${device.water_detected}<br>
Float: ${device.float_switch}<br>
Motor: ${device.motor_status}<br>
Battery: ${device.battery_level}%<br>
Updated: ${device.last_update}
`);

});

});
