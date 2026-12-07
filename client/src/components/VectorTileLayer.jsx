import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { leafletLayer, paintRules, labelRules, PolygonSymbolizer } from 'protomaps-leaflet';
import { LIGHT, DARK } from '@protomaps/basemaps';

function buildCustomStyle(flavorName) {
  const isDark = flavorName === 'dark';
  const baseFlavor = isDark ? DARK : LIGHT;

  const customFlavor = {
    ...baseFlavor,
    ...(isDark
      ? {
          earth: '#0b1120',
          school: '#111827',
          buildings: '#334155',
          park_a: '#064e3b',
          park_b: '#065f46',
          roads_label_minor: '#e2e8f0',
          roads_label_minor_halo: '#0f172a',
          roads_label_major: '#ffffff',
          roads_label_major_halo: '#0f172a',
          subplace_label: '#e2e8f0',
          subplace_label_halo: '#0f172a',
        }
      : {
          school: '#f1f5f9',
          buildings: '#cbd5e1',
          park_a: '#bbf7d0',
          park_b: '#dcfce7',
          roads_label_minor: '#1e293b',
          roads_label_minor_halo: '#ffffff',
          roads_label_major: '#0f172a',
          roads_label_major_halo: '#ffffff',
          subplace_label: '#1e293b',
          subplace_label_halo: '#ffffff',
        }),
  };

  const basePaintRules = paintRules(customFlavor).map((rule) => {
    if (rule.dataLayer === 'buildings') {
      return {
        ...rule,
        symbolizer: new PolygonSymbolizer({
          fill: isDark ? '#334155' : '#cbd5e1',
          stroke: isDark ? '#64748b' : '#475569',
          width: 1.2,
          opacity: 1,
        }),
      };
    }
    return rule;
  });

  return {
    backgroundColor: customFlavor.background,
    paintRules: basePaintRules,
    labelRules: labelRules(customFlavor, 'en'),
  };
}

/**
 * Renders the local Protomaps (.pmtiles) vector layer onto Leaflet's 2D canvas tilePane
 * with enhanced building contrast and road/place labels.
 */
const VectorTileLayer = ({
  url = '/lnct-campus.pmtiles',
  flavor = 'light',
  maxDataZoom = 15,
  maxZoom = 22,
}) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const {
      backgroundColor,
      paintRules: customPaint,
      labelRules: customLabels,
    } = buildCustomStyle(flavor);

    const layer = leafletLayer({
      url,
      backgroundColor,
      paintRules: customPaint,
      labelRules: customLabels,
      maxDataZoom,
      maxZoom,
      attribution: '&copy; <a href="https://protomaps.com">Protomaps</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    });

    layer.addTo(map);
    return () => {
      map.removeLayer(layer);
    };
  }, [map, url, flavor, maxDataZoom, maxZoom]);

  return null;
};

export default VectorTileLayer;
