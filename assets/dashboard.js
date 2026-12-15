// Live Weather (MET/Yr) & Transit (Entur/Ruter) Dashboard for svensenga.no

const WEATHER_LABELS = {
  clearsky: "Klarvær",
  fair: "Lettskyet",
  partlycloudy: "Delvis skyet",
  cloudy: "Skyet",
  fog: "Tåke",
  lightrain: "Lett regn",
  rain: "Regn",
  heavyrain: "Kraftig regn",
  lightrainshowers: "Lette regnbyger",
  rainshowers: "Regnbyger",
  heavyrainshowers: "Kraftige regnbyger",
  lightsleet: "Lett sludd",
  sleet: "Sludd",
  heavysleet: "Kraftig sludd",
  lightsleetshowers: "Lette sluddbyger",
  sleetshowers: "Sluddbyger",
  lightsnow: "Lett snø",
  snow: "Snø",
  heavysnow: "Kraftig snø",
  lightsnowshowers: "Lette snøbyger",
  snowshowers: "Snøbyger",
  heavysnowshowers: "Kraftige snøbyger",
};

function baseSymbol(code) {
  if (!code) return "cloudy";
  return code.replace(/_(day|night|polartwilight)$/, "");
}

function getWeatherLabel(code) {
  const base = baseSymbol(code);
  if (base.includes("thunder")) return "Tordenvær";
  return WEATHER_LABELS[base] || "Skiftende vær";
}

function getWeatherIconSvg(code, className = "weather-icon-sm") {
  const base = baseSymbol(code);
  const isNight = code && code.endsWith("_night");

  if (base === "clearsky") {
    if (isNight) {
      return `<svg class="${className}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M21.5 19.5A9 9 0 0 1 12.5 7a9 9 0 1 0 12.5 12.5 9.1 9.1 0 0 1-3.5 0z" fill="#475569"/></svg>`;
    }
    return `<svg class="${className}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="6" fill="#f59e0b"/><g stroke="#f59e0b" stroke-width="2" stroke-linecap="round"><line x1="16" y1="4" x2="16" y2="7"/><line x1="16" y1="25" x2="16" y2="28"/><line x1="4" y1="16" x2="7" y2="16"/><line x1="25" y1="16" x2="28" y2="16"/><line x1="7.5" y1="7.5" x2="9.7" y2="9.7"/><line x1="22.3" y1="22.3" x2="24.5" y2="24.5"/><line x1="24.5" y1="7.5" x2="22.3" y2="9.7"/><line x1="9.7" y1="22.3" x2="7.5" y2="24.5"/></g></svg>`;
  }

  if (base === "fair" || base === "partlycloudy") {
    return `<svg class="${className}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#f59e0b"/><path d="M11 24h13a4.5 4.5 0 0 0 .5-9A6 6 0 0 0 13 13.5 4.5 4.5 0 0 0 11 24z" fill="#94a3b8"/></svg>`;
  }

  if (base.includes("snow")) {
    return `<svg class="${className}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 20h15a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 13 10.5 4.5 4.5 0 0 0 9 20z" fill="#94a3b8"/><g fill="#0284c7"><circle cx="11.5" cy="24.5" r="1.5"/><circle cx="16.5" cy="26" r="1.5"/><circle cx="21.5" cy="24.5" r="1.5"/></g></svg>`;
  }

  if (base.includes("rain") || base.includes("sleet")) {
    return `<svg class="${className}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 19.5h15a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 13 10 4.5 4.5 0 0 0 9 19.5z" fill="#64748b"/><g stroke="#0284c7" stroke-width="2" stroke-linecap="round"><line x1="12" y1="22.5" x2="10.5" y2="27"/><line x1="17" y1="22.5" x2="15.5" y2="27"/><line x1="22" y1="22.5" x2="20.5" y2="27"/></g></svg>`;
  }

  if (base === "fog") {
    return `<svg class="${className}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><g stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"><line x1="6" y1="12" x2="26" y2="12"/><line x1="8" y1="17" x2="24" y2="17"/><line x1="6" y1="22" x2="26" y2="22"/></g></svg>`;
  }

  return `<svg class="${className}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 22h15a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 13 12.5 4.5 4.5 0 0 0 9 22z" fill="#94a3b8"/></svg>`;
}

function windCompass(deg) {
  if (typeof deg !== "number") return "";
  const dirs = ["N", "NØ", "Ø", "SØ", "S", "SV", "V", "NV"];
  return dirs[Math.round(((deg % 360) / 45)) % 8];
}

function feelsLikeTemp(tempC, windMs) {
  const windKmh = windMs * 3.6;
  if (tempC <= 10 && windKmh >= 4.8) {
    const wc =
      13.12 +
      0.6215 * tempC -
      11.37 * Math.pow(windKmh, 0.16) +
      0.3965 * tempC * Math.pow(windKmh, 0.16);
    return Math.round(wc);
  }
  return Math.round(tempC);
}

function formatTemp(val) {
  const r = Math.round(val);
  return r > 0 ? `+${r}°` : `${r}°`;
}

// ============================================================================
// 1. YR / MET WEATHER
// ============================================================================

let weatherView = "hourly";
let cachedTimeseries = [];

async function fetchWeatherForecast() {
  const nowEl = document.getElementById("weather-now");
  const container = document.getElementById("yr-forecast");
  if (!container) return;

  const url =
    "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=59.965&lon=10.750";

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Kunne ikke hente værdata");
    const data = await response.json();
    cachedTimeseries = data?.properties?.timeseries || [];
    if (!cachedTimeseries.length) throw new Error("Tomt værdatasett");

    if (nowEl) {
      const current = cachedTimeseries[0];
      const details = current.data.instant.details;
      const sym =
        current.data.next_1_hours?.summary?.symbol_code ||
        current.data.next_6_hours?.summary?.symbol_code ||
        "cloudy";
      const precip1h = current.data.next_1_hours?.details?.precipitation_amount ?? 0;
      const feels = feelsLikeTemp(details.air_temperature, details.wind_speed);
      const compass = windCompass(details.wind_from_direction);

      nowEl.innerHTML = `
        <div class="weather-now-main">
          ${getWeatherIconSvg(sym, "weather-icon")}
          <div>
            <div class="weather-now-temp">${formatTemp(details.air_temperature)}</div>
            <div style="font-size:0.84rem;color:var(--ink-muted);font-weight:600;">${getWeatherLabel(sym)}</div>
          </div>
        </div>
        <div class="weather-stats">
          <div class="weather-stat">Føles som <strong>${formatTemp(feels)}</strong></div>
          <div class="weather-stat">Vind <strong>${details.wind_speed.toFixed(1)} m/s ${compass}</strong></div>
          <div class="weather-stat">Nedbør neste time <strong>${precip1h} mm</strong></div>
          <div class="weather-stat">Luftfuktighet <strong>${Math.round(details.relative_humidity)}%</strong></div>
        </div>
      `;
    }

    renderWeatherView();
  } catch (err) {
    console.error("Feil ved henting av Yr-varsel:", err);
    container.innerHTML =
      '<p class="loading-text">Kunne ikke laste værvarsel akkurat nå. Prøv igjen om et øyeblikk.</p>';
  }
}

function renderWeatherView() {
  const container = document.getElementById("yr-forecast");
  if (!container || !cachedTimeseries.length) return;

  if (weatherView === "hourly") {
    const items = cachedTimeseries.slice(0, 24);
    container.className = "forecast-strip";
    container.innerHTML = items
      .map((item) => {
        const d = new Date(item.time);
        const hour = d.toLocaleTimeString("no-NO", { hour: "2-digit" });
        const temp = item.data.instant.details.air_temperature;
        const wind = Math.round(item.data.instant.details.wind_speed);
        const precip = item.data.next_1_hours?.details?.precipitation_amount ?? 0;
        const sym =
          item.data.next_1_hours?.summary?.symbol_code ||
          item.data.next_6_hours?.summary?.symbol_code ||
          "cloudy";

        return `
          <div class="forecast-item">
            <span class="forecast-time">kl ${hour}</span>
            ${getWeatherIconSvg(sym, "weather-icon-sm")}
            <span class="forecast-temp">${formatTemp(temp)}</span>
            <span class="forecast-precip">${precip > 0 ? precip + " mm" : "–"}</span>
            <span class="forecast-wind">${wind} m/s</span>
          </div>
        `;
      })
      .join("");
  } else {
    // Group into next 7 calendar days
    const byDay = new Map();
    cachedTimeseries.forEach((item) => {
      const d = new Date(item.time);
      const key = d.toISOString().slice(0, 10);
      if (!byDay.has(key)) {
        byDay.set(key, {
          date: d,
          min: Infinity,
          max: -Infinity,
          precip: 0,
          sym: null,
          maxWind: 0,
        });
      }
      const entry = byDay.get(key);
      const t = item.data.instant.details.air_temperature;
      const w = item.data.instant.details.wind_speed;
      if (t < entry.min) entry.min = t;
      if (t > entry.max) entry.max = t;
      if (w > entry.maxWind) entry.maxWind = w;

      const p1 = item.data.next_1_hours?.details?.precipitation_amount;
      const p6 = item.data.next_6_hours?.details?.precipitation_amount;
      if (typeof p1 === "number") entry.precip += p1;
      else if (typeof p6 === "number" && d.getUTCHours() % 6 === 0) entry.precip += p6;

      const hour = d.getHours();
      const s =
        item.data.next_6_hours?.summary?.symbol_code ||
        item.data.next_1_hours?.summary?.symbol_code;
      if (s && (!entry.sym || (hour >= 11 && hour <= 15))) {
        entry.sym = s;
      }
    });

    const days = Array.from(byDay.values()).slice(0, 7);
    container.className = "daily-list";
    container.innerHTML = days
      .map((day, idx) => {
        const label =
          idx === 0
            ? "I dag"
            : idx === 1
            ? "I morgen"
            : day.date.toLocaleDateString("no-NO", {
                weekday: "long",
                day: "numeric",
                month: "short",
              });
        const precipRounded = Math.round(day.precip * 10) / 10;
        return `
          <div class="daily-row">
            <span class="daily-day">${label}</span>
            ${getWeatherIconSvg(day.sym || "cloudy", "weather-icon-sm")}
            <span class="daily-precip">${precipRounded > 0 ? precipRounded + " mm" : "Opphold"} · ${Math.round(day.maxWind)} m/s</span>
            <span class="daily-temps">${formatTemp(day.max)} <span>/ ${formatTemp(day.min)}</span></span>
          </div>
        `;
      })
      .join("");
  }
}

// ============================================================================
// 2. ENTUR / RUTER LIVE TRANSIT
// ============================================================================

const STOP_PRESETS = {
  home: [
    {
      name: "Korsvoll",
      subtitle: "Maridalsveien · Linje 54, 51, 11N, 12N",
      acceptedLines: ["51", "54", "11N", "12N"],
      limit: 6,
    },
    {
      name: "Svensenga",
      subtitle: "Svensenga · Linje 25, 11N, 12N",
      acceptedLines: ["25", "11N", "12N"],
      limit: 6,
    },
  ],
  brekke: [
    {
      name: "Brekkekrysset",
      subtitle: "Maridalsveien / Brekke · Linje 54 & 51",
      acceptedLines: ["54", "51", "11N", "12N"],
      limit: 8,
    },
  ],
  frysja: [
    {
      name: "Frysja",
      subtitle: "Frysjaveien · Linje 54",
      acceptedLines: ["54"],
      limit: 8,
    },
  ],
  kjelsas: [
    {
      name: "Kjelsås stasjon",
      subtitle: "Buss 54, Trikk 11/12 & Gjøvikbanen R31",
      acceptedLines: ["54", "11", "12", "R31", "RE30", "11N", "12N"],
      limit: 10,
    },
  ],
};

let activeStopPreset = "home";
const stopIdCache = {};

async function getStopPlaceId(stopName) {
  if (stopIdCache[stopName]) return stopIdCache[stopName];
  try {
    const res = await fetch(
      `https://api.entur.io/geocoder/v1/autocomplete?text=${encodeURIComponent(
        stopName
      )}&boundary.county_ids=03&layers=venue`,
      { headers: { "ET-Client-Name": "svensenga_no-neighborhood_dashboard" } }
    );
    const data = await res.json();
    const match =
      data.features?.find(
        (f) => f.properties.name.toLowerCase() === stopName.toLowerCase()
      ) ||
      data.features?.find((f) =>
        f.properties.label.toLowerCase().includes(stopName.toLowerCase())
      );
    if (match?.properties?.id) {
      stopIdCache[stopName] = match.properties.id;
      return match.properties.id;
    }
    return null;
  } catch (err) {
    console.error("Feil ved geocoding av " + stopName, err);
    return null;
  }
}

async function fetchDepartures(stopId) {
  if (!stopId) return { calls: [], alerts: [] };
  const query = `
    query {
      stopPlace(id: "${stopId}") {
        name
        estimatedCalls(numberOfDepartures: 25) {
          expectedDepartureTime
          realtime
          cancellation
          destinationDisplay {
            frontText
          }
          serviceJourney {
            journeyPattern {
              line {
                publicCode
                transportMode
              }
            }
          }
          situations {
            summary {
              value
              language
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch("https://api.entur.io/journey-planner/v3/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ET-Client-Name": "svensenga_no-neighborhood_dashboard",
      },
      body: JSON.stringify({ query }),
    });
    const data = await response.json();
    const calls = data?.data?.stopPlace?.estimatedCalls || [];
    const alertsSet = new Set();
    calls.forEach((c) => {
      (c.situations || []).forEach((s) => {
        const noSummary =
          s.summary?.find((x) => x.language === "no" || x.language === "nb") ||
          s.summary?.[0];
        if (noSummary?.value) alertsSet.add(noSummary.value);
      });
    });
    return { calls, alerts: Array.from(alertsSet).slice(0, 2) };
  } catch (err) {
    console.error(`Feil ved henting av avganger for ${stopId}:`, err);
    return { calls: [], alerts: [] };
  }
}

function formatDepartureTime(isoString) {
  const departure = new Date(isoString);
  const now = new Date();
  const diffMin = Math.round((departure - now) / 60000);
  if (diffMin <= 0) return "Nå";
  if (diffMin < 15) return `${diffMin} min`;
  return departure.toLocaleTimeString("no-NO", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function badgeClass(mode) {
  if (mode === "tram") return "line-badge tram";
  if (mode === "rail") return "line-badge rail";
  return "line-badge";
}

async function updateTransitBoard() {
  const grid = document.getElementById("transit-grid");
  const updatedEl = document.getElementById("transit-updated");
  const alertsEl = document.getElementById("transit-alerts");
  if (!grid) return;

  const stops = STOP_PRESETS[activeStopPreset] || STOP_PRESETS.home;
  grid.className = stops.length > 1 ? "stop-grid two-col" : "stop-grid";

  const results = await Promise.all(
    stops.map(async (stop) => {
      const stopId = await getStopPlaceId(stop.name);
      if (!stopId) return { stop, calls: [], alerts: [], error: true };
      const { calls, alerts } = await fetchDepartures(stopId);
      const filtered = calls
        .filter((call) => {
          const code = call.serviceJourney?.journeyPattern?.line?.publicCode;
          return code && stop.acceptedLines.includes(code.trim());
        })
        .slice(0, stop.limit);
      return { stop, calls: filtered, alerts, error: false };
    })
  );

  const allAlerts = new Set();

  grid.innerHTML = results
    .map(({ stop, calls, alerts, error }) => {
      alerts.forEach((a) => allAlerts.add(a));
      let rowsHtml = "";
      if (error) {
        rowsHtml = `<p class="loading-text">Fant ikke holdeplass ${stop.name} akkurat nå.</p>`;
      } else if (!calls.length) {
        rowsHtml = `<p class="loading-text">Ingen kommende avganger funnet på valgte linjer.</p>`;
      } else {
        rowsHtml = calls
          .map((call) => {
            const lineObj = call.serviceJourney.journeyPattern.line;
            const code = lineObj.publicCode;
            const mode = lineObj.transportMode;
            const dest = call.destinationDisplay?.frontText || "Ukjent";
            const timeText = call.cancellation
              ? "Innstilt"
              : formatDepartureTime(call.expectedDepartureTime);
            const rtClass = call.realtime && !call.cancellation ? "realtime" : "";
            return `
              <div class="departure-row">
                <div class="departure-left">
                  <span class="${badgeClass(mode)}">${code}</span>
                  <span class="destination" title="${dest}">${dest}</span>
                </div>
                <span class="time-badge ${rtClass}">${timeText}</span>
              </div>
            `;
          })
          .join("");
      }

      return `
        <div class="stop-panel">
          <div class="stop-panel-head">
            <span class="stop-title">${stop.name}</span>
            <span class="stop-subtitle">${stop.subtitle}</span>
          </div>
          ${rowsHtml}
        </div>
      `;
    })
    .join("");

  if (alertsEl) {
    const alertList = Array.from(allAlerts);
    if (alertList.length) {
      alertsEl.innerHTML = `<div class="alert-banner"><strong>Trafikkmelding:</strong> ${alertList.join(" · ")}</div>`;
      alertsEl.classList.remove("hidden");
    } else {
      alertsEl.classList.add("hidden");
    }
  }

  if (updatedEl) {
    const nowStr = new Date().toLocaleTimeString("no-NO", {
      hour: "2-digit",
      minute: "2-digit",
    });
    updatedEl.textContent = `Oppdatert kl. ${nowStr}`;
  }
}

// ============================================================================
// 3. SAVED PREFERENCES (localStorage)
// ============================================================================
// Only stores the visitor's chosen weather view and stop preset on their own
// device. No personal data, never sent anywhere.

const PREF_KEYS = {
  weatherView: "svensenga:weatherView",
  stopPreset: "svensenga:stopPreset",
};
const VALID_WEATHER_VIEWS = ["hourly", "daily"];

function readPref(key, isValid) {
  try {
    const value = window.localStorage.getItem(key);
    return value !== null && isValid(value) ? value : null;
  } catch (err) {
    return null; // Storage blocked (private mode, disabled cookies, etc.)
  }
}

function writePref(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (err) {
    // Ignore: preferences are a convenience, not a requirement.
  }
}

function setActiveButton(selector, attr, value) {
  document.querySelectorAll(selector).forEach((b) => {
    const isActive = b.getAttribute(attr) === value;
    b.classList.toggle("active", isActive);
    if (b.getAttribute("role") === "tab") {
      b.setAttribute("aria-selected", String(isActive));
    } else {
      b.setAttribute("aria-pressed", String(isActive));
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Restore saved preferences before the first render/fetch
  const savedView = readPref(PREF_KEYS.weatherView, (v) =>
    VALID_WEATHER_VIEWS.includes(v)
  );
  if (savedView) weatherView = savedView;

  const savedPreset = readPref(PREF_KEYS.stopPreset, (v) =>
    Object.prototype.hasOwnProperty.call(STOP_PRESETS, v)
  );
  if (savedPreset) activeStopPreset = savedPreset;

  setActiveButton("[data-weather-tab]", "data-weather-tab", weatherView);
  setActiveButton("[data-stop-preset]", "data-stop-preset", activeStopPreset);

  // Weather tabs
  document.querySelectorAll("[data-weather-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      weatherView = btn.getAttribute("data-weather-tab");
      setActiveButton("[data-weather-tab]", "data-weather-tab", weatherView);
      writePref(PREF_KEYS.weatherView, weatherView);
      renderWeatherView();
    });
  });

  // Transit stop selector tabs
  document.querySelectorAll("[data-stop-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeStopPreset = btn.getAttribute("data-stop-preset");
      setActiveButton("[data-stop-preset]", "data-stop-preset", activeStopPreset);
      writePref(PREF_KEYS.stopPreset, activeStopPreset);
      updateTransitBoard();
    });
  });

  // Manual refresh
  const refreshBtn = document.getElementById("refresh-transit");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => updateTransitBoard());
  }

  // Initial fetch & intervals
  fetchWeatherForecast();
  updateTransitBoard();
  setInterval(updateTransitBoard, 30000);
  setInterval(fetchWeatherForecast, 1800000);
});
