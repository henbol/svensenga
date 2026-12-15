// Interactive Neighborhood & Trail Map (Leaflet + OpenStreetMap) for svensenga.no

const NEIGHBORHOOD_POIS = [
  {
    name: "Svensenga & Korsvoll",
    category: "kollektiv",
    coords: [59.9652, 10.7498],
    desc: "Nabolaget vårt helt nord i Bydel Nordre Aker, med buss 25 ved Svensenga og buss 54/51 ved Korsvoll.",
    link: "nabolaget.html",
    linkText: "Les lokalguiden",
  },
  {
    name: "Brekkedammen & Stilla",
    category: "badeplass",
    coords: [59.9693, 10.7662],
    desc: "Oslos kanskje reneste ferskvannsbadeplass øverst i Akerselva, med store gressletter, sandvolleyball og kort gangavstand fra Svensenga.",
    link: "guider/badeplasser-akerselva.html",
    linkText: "Se badeguiden",
  },
  {
    name: "Frysja badeplass & gressletter",
    category: "badeplass",
    coords: [59.9655, 10.7702],
    desc: "Solrike plener ved elvebredden rett nedenfor Brekkedammen og Teknisk Museum. Lett tilgjengelig med buss 54.",
    link: "guider/badeplasser-akerselva.html",
    linkText: "Se badeguiden",
  },
  {
    name: "Brekke / Oset – Turstart Akerselva & Marka",
    category: "tur",
    coords: [59.9721, 10.7685],
    desc: "Utgangspunkt for Akerselva turvei B10 ned til Bjørvika, grusveien rundt Maridalsvannet og skiløyper inn i Nordmarka.",
    link: "guider/akerselva-til-sentrum.html",
    linkText: "Turguide langs Akerselva",
  },
  {
    name: "Hammeren i Maridalen",
    category: "tur",
    coords: [59.9978, 10.7618],
    desc: "Populært knutepunkt på sykkelturen rundt Maridalsvannet og inngangsport opp Skjærsjøelva mot Ullevålseter. Betjenes av buss 51.",
    link: "guider/maridalsvannet-rundt.html",
    linkText: "Maridalsvannet rundt",
  },
  {
    name: "Margaretakirken (Kirkeruinene)",
    category: "historie",
    coords: [59.9936, 10.7795],
    desc: "Middelalderkirke i stein fra ca. 1250 ved Kirkeby i Maridalen – ga navnet til hele dalen. Verdt et stopp på sykkel- eller fottur.",
    link: "guider/lokalhistorie-brekke-frysja.html",
    linkText: "Les lokalhistorien",
  },
  {
    name: "Norsk Teknisk Museum & Frysja kunstnersenter",
    category: "historie",
    coords: [59.9668, 10.7834],
    desc: "Teknisk Museum ligger ved Kjelsåsveien 143, og i de gamle fabrikkbygningene til Kjelsås Brug/Mustad holder Frysja kunstnersenter til.",
    link: "guider/lokalhistorie-brekke-frysja.html",
    linkText: "Historien om Frysja",
  },
  {
    name: "Kjelsås stasjon",
    category: "kollektiv",
    coords: [59.9636, 10.7852],
    desc: "Kollektivknutepunkt med Gjøvikbanen (R31), trikk 11 og 12 samt buss 54 – og startpunkt for stien opp til Grefsenkollen.",
    link: "kollektiv.html",
    linkText: "Se kollektivguiden",
  },
  {
    name: "Grefsenkollen utsiktspunkt (379 moh.)",
    category: "tur",
    coords: [59.9598, 10.8032],
    desc: "En av Oslos fineste utsikter over byen og fjorden i kveldssol, ca. 7 km tur/retur fra Svensenga via Kjelsås.",
    link: "guider/grefsenkollen-kjelsas.html",
    linkText: "Turguide til Grefsenkollen",
  },
  {
    name: "Korsvoll skole & Korsvollbanen",
    category: "skole",
    coords: [59.9585, 10.7455],
    desc: "Lokal barneskole (1.–7. trinn, åpnet 1963) og hjemmebanen til Korsvoll Idrettslag – et viktig samlingspunkt i nabolaget.",
    link: "nabolaget.html",
    linkText: "Om skole og idrett",
  },
  {
    name: "Lyn-hytta & lysløypa mot Ullevålseter",
    category: "tur",
    coords: [59.9854, 10.7285],
    desc: "Fra Korsvoll og Brekke når du raskt lysløypa og stiene inn mot Store Åklungen, Lyn-hytta og Ullevålseter.",
    link: "guider/nordmarka-ullevalseter.html",
    linkText: "Guide til Ullevålseter",
  },
];

const CATEGORY_COLORS = {
  badeplass: "#0369a1",
  tur: "#1b4d3e",
  kollektiv: "#e60000",
  historie: "#b45309",
  skole: "#475569",
};

document.addEventListener("DOMContentLoaded", () => {
  const mapEl = document.getElementById("neighborhood-map");
  if (!mapEl || typeof L === "undefined") return;

  const map = L.map("neighborhood-map", {
    scrollWheelZoom: false,
  }).setView([59.969, 10.764], 13);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>-bidragsytere',
    maxZoom: 18,
  }).addTo(map);

  const markerLayer = L.layerGroup().addTo(map);

  function renderMarkers(category) {
    markerLayer.clearLayers();
    NEIGHBORHOOD_POIS.filter(
      (p) => category === "alle" || p.category === category
    ).forEach((poi) => {
      const color = CATEGORY_COLORS[poi.category] || "#1b4d3e";
      const marker = L.circleMarker(poi.coords, {
        radius: 9,
        fillColor: color,
        color: "#ffffff",
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.92,
      });

      marker.bindPopup(`
        <div style="font-family:var(--font-sans);max-width:230px;line-height:1.45;">
          <strong style="font-size:0.95rem;color:#13221f;">${poi.name}</strong>
          <p style="margin:0.35rem 0 0.5rem;font-size:0.84rem;color:#374a45;">${poi.desc}</p>
          <a href="${poi.link}" style="font-size:0.84rem;font-weight:700;color:#1b4d3e;">${poi.linkText} &rarr;</a>
        </div>
      `);

      marker.addTo(markerLayer);
    });
  }

  renderMarkers("alle");

  document.querySelectorAll("[data-map-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-map-filter");
      document
        .querySelectorAll("[data-map-filter]")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderMarkers(cat);
    });
  });
});
