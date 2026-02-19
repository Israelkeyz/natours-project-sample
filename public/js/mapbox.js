/* eslint-disable */

export const displayMap = (locations) => {
  mapboxgl.accessToken =
    'pk.eyJ1IjoiaXNyYWVsYXR1bWVuMSIsImEiOiJjbWw4N2hjazIwNDBzM2dxc2J4cG5pbml2In0.Ve_gOo72wxHWR7cpSidnOg';
  var map = new mapboxgl.Map({
    container: 'map',
    // style: 'mapbox://styles/mapbox/standard', // Use the standard style for the map
    style: 'mapbox://styles/israelatumen1/cml9ih0lv005n01s9beoydo8y',
    scrollZoom: false,
    // projection: 'globe', // display the map as a globe
    // zoom: 1, // initial zoom level, 0 is the world view, higher values zoom in
    center: [-118.113491, 34.111745], // center the map on this longitude and latitude
  });

  // map.addControl(new mapboxgl.NavigationControl());
  // map.scrollZoom.disable();

  // map.on('style.load', () => {
  //   map.setFog({}); // Set the default atmosphere style
  // });

  // export const displayMap = (locations) => {
  //   mapboxgl.accessToken =
  //     'pk.eyJ1Ijoiam9uYXNzY2htZWR0bWFubiIsImEiOiJjam54ZmM5N3gwNjAzM3dtZDNxYTVlMnd2In0.ytpI7V7w7cyT1Kq5rT9Z1A';

  //   var map = new mapboxgl.Map({
  //     container: 'map',
  //     style: 'mapbox://styles/jonasschmedtmann/cjvi9q8jd04mi1cpgmg7ev3dy',
  //     scrollZoom: false,
  //     // center: [-118.113491, 34.111745],
  //     // zoom: 10,
  //     // interactive: false
  //   });

  const bounds = new mapboxgl.LngLatBounds();

  locations.forEach((loc) => {
    // Create marker
    const el = document.createElement('div');
    el.className = 'marker';

    // Add marker
    new mapboxgl.Marker({
      element: el,
      anchor: 'bottom',
    })
      .setLngLat(loc.coordinates)
      .addTo(map);

    // Add popup
    new mapboxgl.Popup({
      offset: 30,
    })
      .setLngLat(loc.coordinates)
      .setHTML(`<p>Day ${loc.day}: ${loc.description}</p>`)
      .addTo(map);

    // Extend map bounds to include current location
    bounds.extend(loc.coordinates);
  });

  map.fitBounds(bounds, {
    padding: {
      top: 200,
      bottom: 150,
      left: 100,
      right: 100,
    },
  });
};
