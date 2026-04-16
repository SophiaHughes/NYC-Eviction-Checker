mapboxgl.accessToken = 'pk.eyJ1Ijoic2h1Z2hlczU4IiwiYSI6ImNtbmkydmI1MzA4enQydnBwMGlidmptNHMifQ.J1_ZteU9FrLvVB46Rpgigw';

const map = new mapboxgl.Map({
    container: 'map-container',
    style: 'mapbox://styles/mapbox/streets-v11',
    center: [-74.006, 40.7128],
    zoom: 12
});

const geocoder = new MapboxGeocoder({
    accessToken: mapboxgl.accessToken,
    mapboxgl: mapboxgl,
    marker: true,
    countries: 'us',
    bbox: [-74.25909, 40.477399, -73.700272, 40.917577]
});
map.addControl(geocoder);

geocoder.on('result', function(e) {
    const [lng, lat] = e.result.center;
    const infoDisplay = document.getElementById('infobox');
    
    // Get the address and convert to uppercase
    const streetSearch = e.result.text.toUpperCase();
    
    if (infoDisplay) infoDisplay.innerHTML = "Querying NYC Database...";

    // Simplified URL construction
    const baseUrl = "https://data.cityofnewyork.us/resource/6z8x-wfk4.json";
    // We use a simple 'partial match' on the address column
    const query = `?$where=eviction_address LIKE '%25${streetSearch}%25'`;
    const finalUrl = baseUrl + query;

    console.log("Fetching URL:", finalUrl);

    fetch(finalUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('HTTP error! status: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            console.log("Success! Data:", data);
            
            if (data && data.length > 0) {
                const count = data.length;
                const record = data[0];
                
                infoDisplay.innerHTML = `<strong>MATCH FOUND</strong><p>${count} record(s) found for ${streetSearch}.</p>`;

                new mapboxgl.Popup()
                    .setLngLat([lng, lat])
                    .setHTML(`<b>${count} Record(s) Found</b><br>${record.eviction_address}`)
                    .addTo(map);
            } else {
                infoDisplay.innerHTML = "<strong>NO RECORDS</strong><p>No evictions found for this street name.</p>";
            }
        })
        .catch(err => {
            console.error("Fetch failed:", err);
            if (infoDisplay) infoDisplay.innerHTML = "Connection Failed. Check Console (F12) for details.";
        });
});