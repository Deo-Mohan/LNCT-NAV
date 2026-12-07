# 📍 LNCT Smart Campus Navigator

[![Live Website](https://img.shields.io/badge/🌐_Live_Website-Visit_App-2563EB?style=for-the-badge)](https://lnct-navigator.netlify.app)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

> **Live App:** [https://lnct-navigator.netlify.app](https://lnct-navigator.netlify.app)

A high-fidelity, "Google-Maps-grade" Progressive Web App (PWA) specifically designed for the **Lakshmi Narain College of Technology (LNCT) Bhopal Campus**. This platform provides advanced real-time navigation, offline vector maps, 360° virtual tours, and smart search for students, faculty, and visitors.

---

## 📸 App Previews

| Desktop View | Mobile View |
| :---: | :---: |
| <img src="client/public/screenshot-desktop.png" alt="LNCT Smart Campus Navigator Desktop View" width="520" /> | <img src="client/public/screenshot-mobile.png" alt="LNCT Smart Campus Navigator Mobile View" width="220" /> |

---

## ✨ Key Features

- **🗺️ Offline Local Vector Map (`.pmtiles`)**: Powered by **Protomaps** (`protomaps-leaflet` + `lnct-campus.pmtiles`) with zero API keys, crisp stroked buildings, road labels, and full offline PWA precaching.
- **🧭 Smart GO & Auto-Failover Navigation**: Pre-route preview card (distance, walk time, steps, live SVG path preview, **Fastest Walk** vs **Step-Free**), quick campus spots, recent destinations, and automatic **Online ↔ Offline A\*** failover.
- **📡 Smooth GPS & Auto-Rerouting**: Exponential moving average (EMA) smoothing for GPS & compass heading, 15m campus walkway snapping, and automatic rerouting if you drift >20m off path.
- **🌐 360° Virtual Campus Tour**: Interactive 360° walkthrough (`tour.lnct.ac.in/LNCT/`) available on Home & Map with fullscreen mode, `Esc` shortcut, and a searchable building overlay with one-tap **Go** navigation.
- **🎨 4 Map Styles**: Switch between **Voyager (Light)**, **Vibrant (CyclOSM)**, **Satellite**, and **Dark** modes with optional campus boundary overlays.
- **🏢 Deep Search & Indoor Floors**: Search classrooms, labs, departments, hostels, and canteens, plus view indoor floor plans and campus events.
- **🔋 Battery-Aware & PWA Installable**: Automatically enables power-saving Dark Mode at ≤20% battery and caches API/map data for offline use.
- **📄 Complete Info & Support Pages**: Dedicated `/features`, `/privacy`, `/terms`, `/support`, and `/developer` pages.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19 + Vite |
| **Styling** | Tailwind CSS (v4) + Vanilla CSS |
| **State Management** | Zustand (with Persist Middleware) |
| **Database** | Supabase (PostgreSQL + PostGIS) |
| **Mapping** | Leaflet + React-Leaflet + Protomaps (`protomaps-leaflet` / `.pmtiles`) + Leaflet-Routing-Machine |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js** (v18.0 or higher)
- **Supabase Project** (URL and Anon Key)

### 2. Local Setup
```bash
# Clone the repository
git clone https://github.com/Deo-Mohan/LNCT-NAV.git
cd LNCT-NAV/client

# Install dependencies
npm install

# Configure Environment Variables
# Create a .env file in the client directory:
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Run in Development Mode
npm run dev
```

### 3. Database Initialization
To populate the map with the high-precision LNCT data:
1. Open your **Supabase SQL Editor**.
2. Run the query provided in [`sqlQuery.md`](./sqlQuery.md).
3. Follow the visual setup guide in [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md).

---

## 🏗️ Architecture & Navigation Flow

### System Architecture
```mermaid
flowchart LR
    U["Student / Visitor Browser or PWA"] --> R["React 19 + Vite App"]
    R --> SW["Workbox Service Worker Cache"]
    SW --> PM["Local lnct-campus.pmtiles (1.2 MB)"]
    SW --> API["StaleWhileRevalidate API Cache"]
    R --> MAP["Leaflet + protomaps-leaflet Canvas"]
    R --> SB["Supabase (Buildings, Paths, Events)"]
    R --> VT["360 Virtual Tour (tour.lnct.ac.in)"]
```

### Smart Online / Offline Navigation Pipeline
```mermaid
flowchart TD
    GPS["GPS watchPosition + Device Compass"] --> EMA["EMA Coordinate & Heading Smoothing"]
    EMA --> SNAP["Snap to Campus Walkway (<= 15m)"]
    SNAP --> MODE{"Online & Fast (< 3s)?"}
    MODE -- Yes --> ON["Online Routing Engine"]
    MODE -- No / Timeout --> OFF["Offline Campus A* Graph"]
    OFF --> DRIFT{"Off-Route > 20m for 3s?"}
    DRIFT -- Yes --> REROUTE["Auto-Reroute from Nearest Node"]
    DRIFT -- No --> GUIDE["Turn-by-Turn Guidance UI"]
```

The application utilizes a **Modern Decoupled Architecture**:
- **Direct-to-Database**: The frontend communicates directly with Supabase via the official JS client, removing the need for an intermediate server.
- **Offline-First Map Engine**: Base map vector tiles are served from a precached local `.pmtiles` archive (`client/public/lnct-campus.pmtiles`), while API responses use `StaleWhileRevalidate` caching.
- **Local Persistence**: User preferences (bookmarks, recent destinations, theme, last location) are persisted via Zustand's `localStorage` middleware.
- **Optimized Rendering**: Large map datasets are handled via `MarkerClusterGroup` and `preferCanvas: true` for smooth performance on mobile devices.

---

## 📦 Production & Deployment

To deploy for campus-wide testing:

1. **Build the project**:
   ```bash
   npm run build
   ```
2. **Deploy to Netlify/Vercel**:
   Upload the `client/dist` folder. Ensure **HTTPS** is enabled for GPS and PWA features.
3. **Configure Redirects**:
   A `_redirects` file is included in the `public` folder to ensure React Router works seamlessly on page refreshes.

---

## 📄 License & Credits

Built with ❤️ for **Lakshmi Narain College of Technology, Bhopal**.  
Designed for students, by Krishna Mohan Kumar Deo.

---
