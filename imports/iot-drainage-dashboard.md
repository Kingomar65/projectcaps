Design a complete **IoT Smart Drainage Monitoring Web Application UI** that will be implemented as a real website hosted on InfinityFree hosting using PHP and MySQL.

The system monitors drainage infrastructure using an ESP32-based IoT device with the following components:

• Water detection sensor
• Float switch flood sensor
• Robotic wheel cleaning mechanism (motor)
• GSM module for SMS alerts
• Battery-powered device installed in drainage

The website must be designed as a **real implementable system**, not a prototype.

IMPORTANT IMPLEMENTATION CONSTRAINTS

• The website will be hosted on InfinityFree hosting.
• The backend will use PHP.
• The database will use MySQL.
• No localStorage or browser-based storage should be used.
• All data must come from and be stored in the MySQL database.
• The ESP32 will send data to the server via HTTP requests to store logs in the database.

The UI should resemble a **professional IoT monitoring dashboard used by government or smart city infrastructure systems**.

Use a **modern dashboard design with a clean layout, light theme, blue/gray color palette, and card-based UI components**.

The system must include **two access levels**:

1. Public Monitoring Dashboard (no login required)
2. Admin Dashboard (login required)

---

PUBLIC VIEW (NO LOGIN REQUIRED)

This page is accessible to the public and provides real-time drainage monitoring.

Header:

• System Title: "IoT Smart Drainage Monitoring System"
• Barangay / City logo
• Admin Login button

Main Content Sections:

1. LIVE DRAINAGE MAP

Use Leaflet.js interactive map.

Display drainage locations as markers on the map.

Marker colors represent system status:

Green = Normal
Yellow = Water detected
Red = Flood alert (float switch activated)

Clicking a marker shows a popup containing:

Drainage ID
Location name
Water sensor status
Float switch status
Motor status (Running / Idle)
Battery level percentage
Last updated timestamp

The public cannot edit anything on the map.

---

2. WEATHER INFORMATION PANEL

Weather data integrated using Open-Meteo API.

Display:

Current temperature
Rain probability
Rain forecast
Wind speed

This helps predict flooding risks.

---

3. SYSTEM OVERVIEW CARDS

Display dashboard statistics pulled from the database:

Total drainage devices
Active systems
Flood alerts today
Maintenance alerts
Low battery devices

---

4. RECENT ALERT FEED

A scrolling feed showing recent system alerts stored in the database.

Example entries:

[2:30 PM] Flood alert detected at Drainage 3
[2:20 PM] Water detected at Drainage 1
[1:55 PM] Robotic cleaning mechanism activated

This is a read-only feed.

---

ADMIN LOGIN

The public page must contain an **Admin Login button**.

Clicking the button opens a login page.

---

ADMIN LOGIN PAGE

Simple authentication interface.

Fields:

Username / Email
Password

Buttons:

Login
Back to Public Dashboard

Authentication is handled by PHP and MySQL (no localStorage).

---

ADMIN DASHBOARD

After login, administrators can manage drainage locations and view system data.

Layout:

Sidebar navigation menu with icons:

Dashboard
Map Management
Drainage Status
Alerts & Logs
Battery Monitoring
Maintenance Alerts

---

MAP MANAGEMENT PAGE

This is the most important admin feature.

Interactive Leaflet map where admins can manage drainage locations.

Admin capabilities:

Add new drainage location pins
Edit drainage location information
Move pins on the map
Delete drainage locations

Include a button:

"Add Drainage Location"

When clicked, show a form with the following fields:

Drainage ID
Location Name
Latitude
Longitude
Description

All data is stored in the MySQL database.

---

DRAINAGE STATUS PAGE

Table view of all connected drainage systems.

Columns:

Drainage ID
Location Name
Water Sensor Status
Float Switch Status
Motor Status
Battery Level
System Status
Last Updated

Status colors:

Green = Normal
Yellow = Warning
Red = Critical

All data comes from the MySQL database.

---

BATTERY MONITORING PANEL

Display battery levels of each IoT drainage device.

Battery indicators:

Green = 70–100%
Yellow = 30–69%
Red = Below 30%

Low battery should trigger a maintenance alert.

Example message:

"Drainage 2 battery level critical – maintenance required."

---

AUTOMATIC MAINTENANCE ALERT PAGE

Display systems requiring maintenance.

Triggers include:

Low battery
Motor malfunction
Sensor offline
Device not responding

Table columns:

Drainage ID
Issue detected
Severity level
Date detected
Status (Pending / Fixed)

---

ALERT LOG HISTORY

Complete history of all system events stored in the database.

Examples:

[2:30 PM] Float switch triggered at Drainage 3
[2:20 PM] Water detected at Drainage 1
[2:18 PM] Robotic cleaner activated
[1:55 PM] SMS alert sent to officials

Filters:

Flood alerts
Water detection
Maintenance alerts
System activity

---

DATABASE CONSIDERATION

The UI design should assume the system has a MySQL database with tables such as:

Admins
Drainage_Locations
Device_Status
Alert_Logs
Maintenance_Alerts
Battery_Status

All dashboard data, alerts, and device status must be dynamically loaded from the database.

---

MOBILE RESPONSIVE DESIGN

Include responsive layouts for tablets and smartphones.

Features:

Collapsible sidebar
Responsive map view
Compact alert notifications
Mobile-friendly tables

---

DESIGN GOAL

Create a professional **IoT infrastructure monitoring dashboard** suitable for a smart drainage flood detection system used by local government officials.

Focus on:

Real-time monitoring
Clear system status indicators
Easy map-based drainage management
Clean and professional UI suitable for public infrastructure systems.

