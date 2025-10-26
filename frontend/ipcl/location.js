(function(){
  function ensureLeaflet() {
    if (!window.L) { console.error('Leaflet not loaded'); return false; }
    return true;
  }
  function renderMap(container, lat, lon, opts={}) {
    if (!ensureLeaflet() || !container) return;
    container.innerHTML = '<div class="ipcl-map"></div>';
    const mapEl = container.querySelector('.ipcl-map');
    const map = L.map(mapEl).setView([lat, lon], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19}).addTo(map);
    L.marker([lat, lon]).addTo(map).bindPopup(opts.label || 'Location').openPopup();
  }
  window.IpCLLocation = { renderMap };
})();
