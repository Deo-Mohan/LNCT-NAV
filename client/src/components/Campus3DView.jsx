import React, { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Protocol } from 'pmtiles';
import { Plus, Minus, Compass } from 'lucide-react';

let pmtilesProtocolRegistered = false;

function ensurePmtilesProtocol() {
  if (pmtilesProtocolRegistered) return;
  const protocol = new Protocol();
  maplibregl.addProtocol('pmtiles', protocol.tile);
  pmtilesProtocolRegistered = true;
}

/**
 * Generates a procedural dark-navy architectural facade texture with glowing windows
 * for MapLibre fill-extrusion building walls.
 */
const LIGHT_BUILDING_PALETTES = [
  { wall: '#3b82f6', band: '#2563eb', roof: '#1d4ed8' }, // Royal Blue
  { wall: '#f59e0b', band: '#d97706', roof: '#b45309' }, // Warm Amber
  { wall: '#10b981', band: '#059669', roof: '#047857' }, // Emerald Teal
  { wall: '#e07a5f', band: '#c85a3f', roof: '#9a3412' }, // Terracotta
  { wall: '#8b5cf6', band: '#7c3aed', roof: '#5b21b6' }, // Violet
  { wall: '#ec4899', band: '#db2777', roof: '#9d174d' }, // Rose
];

const DARK_BUILDING_PALETTES = [
  { wall: '#0f172a', band: '#1e293b', roof: '#1e3a8a' }, // Deep Navy
  { wall: '#172554', band: '#1e3a8a', roof: '#1d4ed8' }, // Midnight Blue
  { wall: '#134e4a', band: '#115e59', roof: '#0f766e' }, // Deep Teal
  { wall: '#312e81', band: '#3730a3', roof: '#4338ca' }, // Indigo
  { wall: '#1e293b', band: '#334155', roof: '#0369a1' }, // Slate Cyan
  { wall: '#3b0764', band: '#581c87', roof: '#6b21a8' }, // Deep Plum
];

function createLitWindowTexture(palette, isDark = true) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Building facade base
  ctx.fillStyle = palette.wall;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal floor bands
  ctx.fillStyle = palette.band;
  for (let y = 0; y < size; y += 32) {
    ctx.fillRect(0, y, size, 2);
  }

  // Sparse, smaller architectural windows
  for (let row = 10; row < size; row += 32) {
    for (let col = 10; col < size; col += 24) {
      const hash = (row * 11 + col * 17) % 10;
      if (isDark) {
        if (hash < 4) {
          ctx.fillStyle = hash === 0 ? '#bae6fd' : '#fde68a';
          ctx.fillRect(col, row, 7, 10);
        } else if (hash < 7) {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(col, row, 7, 10);
        }
      } else {
        if (hash < 5) {
          ctx.fillStyle = hash === 0 ? '#e0f2fe' : '#f8fafc';
          ctx.fillRect(col, row, 7, 10);
        } else if (hash < 8) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
          ctx.fillRect(col, row, 7, 10);
        }
      }
    }
  }

  return ctx.getImageData(0, 0, size, size);
}

/**
 * Creates a small circular GeoJSON polygon around [lng, lat] for 3D trees.
 */
function createCirclePolygon(lng, lat, radiusMeters, steps = 10) {
  const coords = [];
  const dLat = radiusMeters / 111320;
  const dLng = radiusMeters / (111320 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * 2 * Math.PI;
    coords.push([lng + Math.cos(angle) * dLng, lat + Math.sin(angle) * dLat]);
  }
  return [coords];
}

function getCategoryColorIndex(building) {
  const text = `${building?.type || ''} ${building?.name || ''}`.toLowerCase();
  if (text.includes('canteen') || text.includes('cafeteria') || text.includes('mess') || text.includes('food')) return 1;
  if (text.includes('hostel') || text.includes('quarter') || text.includes('residential')) return 2;
  if (text.includes('library') || text.includes('auditorium')) return 3;
  if (text.includes('main building') || text.includes('admin') || text.includes('office')) return 4;
  if (text.includes('medical') || text.includes('temple') || text.includes('clinic')) return 5;
  return 0; // Academic / Blocks / Labs / Workshops
}

function getTimeOfDayLight(isDark) {
  if (isDark) {
    return { anchor: 'viewport', color: '#bae6fd', intensity: 0.4, position: [1.5, 180, 45] };
  }
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) {
    // Morning warm sun from east
    return { anchor: 'viewport', color: '#fef3c7', intensity: 0.58, position: [1.5, 90, 50] };
  }
  if (hour >= 12 && hour < 17) {
    // Crisp afternoon daylight
    return { anchor: 'viewport', color: '#ffffff', intensity: 0.55, position: [1.2, 200, 35] };
  }
  // Golden hour / dusk
  return { anchor: 'viewport', color: '#fed7aa', intensity: 0.48, position: [1.5, 260, 55] };
}

function getPolygonDimensionsMeters(ring) {
  if (!Array.isArray(ring) || ring.length < 3) return { width: 12, depth: 12 };
  let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
  for (const [lng, lat] of ring) {
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  const midLat = (minLat + maxLat) / 2;
  const width = (maxLng - minLng) * 111320 * Math.cos((midLat * Math.PI) / 180);
  const depth = (maxLat - minLat) * 111320;
  return { width, depth };
}

function createRotatedRectPolygon(centerLng, centerLat, wMeters, hMeters, offsetX, offsetY, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  const cosLat = Math.cos((centerLat * Math.PI) / 180);
  const hw = wMeters / 2;
  const hh = hMeters / 2;
  const corners = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
    [-hw, -hh],
  ];
  return [
    corners.map(([lx, ly]) => {
      const gx = offsetX + lx * cosA - ly * sinA;
      const gy = offsetY + lx * sinA + ly * cosA;
      return [centerLng + gx / (111320 * cosLat), centerLat + gy / 111320];
    }),
  ];
}

function buildHostelHExtrusions(centerLng, centerLat, roofTop, ring, angleDeg) {
  const { width, depth } = getPolygonDimensionsMeters(ring);
  const size = Math.max(3.2, Math.min(7.5, Math.min(width, depth) * 0.42));
  const stroke = size * 0.22;
  const rad = (angleDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  const barOffset = (size - stroke) / 2;

  const bars = [
    // Left vertical bar of H
    { ox: -barOffset * cosA, oy: -barOffset * sinA, w: stroke, h: size },
    // Right vertical bar of H
    { ox: barOffset * cosA, oy: barOffset * sinA, w: stroke, h: size },
    // Center horizontal crossbar of H
    { ox: 0, oy: 0, w: size - stroke * 0.5, h: stroke },
  ];

  return bars.map((bar) => ({
    type: 'Feature',
    properties: {
      base: roofTop,
      height: roofTop + 0.14,
    },
    geometry: {
      type: 'Polygon',
      coordinates: createRotatedRectPolygon(centerLng, centerLat, bar.w, bar.h, bar.ox, bar.oy, angleDeg),
    },
  }));
}

function getLongestEdgeAngleDeg(ring) {
  if (!Array.isArray(ring) || ring.length < 2) return 0;
  let maxLenSq = 0;
  let bestAngle = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const dx = ring[i + 1][0] - ring[i][0];
    const dy = ring[i + 1][1] - ring[i][1];
    const lenSq = dx * dx + dy * dy;
    if (lenSq > maxLenSq) {
      maxLenSq = lenSq;
      // MapLibre icon-rotate is clockwise degrees from north/up; screen Y is inverted vs lat
      bestAngle = (Math.atan2(-dy, dx) * 180) / Math.PI;
    }
  }
  // Keep text upright (avoid upside-down text)
  if (bestAngle > 90) bestAngle -= 180;
  if (bestAngle < -90) bestAngle += 180;
  return bestAngle;
}

function getRingCentroid(ring) {
  if (!Array.isArray(ring) || ring.length === 0) return null;
  let sumLng = 0;
  let sumLat = 0;
  for (let i = 0; i < ring.length; i++) {
    sumLng += ring[i][0];
    sumLat += ring[i][1];
  }
  return [sumLng / ring.length, sumLat / ring.length];
}

function buildCustomBuildingsGeoJSON(buildings = []) {
  const buildingFeatures = [];
  const groundFeatures = [];
  const spireFeatures = [];
  const hostelLabelFeatures = [];

  const flatTypes = ['ground', 'sports', 'garden', 'park', 'gate', 'parking', 'entrance'];

  (buildings || []).forEach((b) => {
    if (!Array.isArray(b?.polygonCoords) || b.polygonCoords.length < 3) return;
    const first = b.polygonCoords[0];
    if (!Array.isArray(first) || first.length < 2) return;

    const ring = b.polygonCoords.map(([lat, lng]) => [lng, lat]);
    const last = ring[ring.length - 1];
    if (last[0] !== ring[0][0] || last[1] !== ring[0][1]) {
      ring.push([ring[0][0], ring[0][1]]);
    }

    const lowerType = (b.type || '').toLowerCase();
    const lowerName = (b.name || '').toLowerCase();
    const isFlatGround =
      flatTypes.some((t) => lowerType.includes(t)) ||
      lowerName.includes('ground') ||
      lowerName.includes('garden') ||
      lowerName.includes('park');

    if (isFlatGround) {
      groundFeatures.push({
        type: 'Feature',
        properties: { name: b.name, id: b.id },
        geometry: { type: 'Polygon', coordinates: [ring] },
      });
    } else {
      const isTemple = lowerName.includes('temple') || lowerName.includes('mandir') || lowerType.includes('temple');
      const isHostel = lowerName.includes('hostel') || lowerType.includes('hostel');
      const floors = Number(b.floors) || (lowerName.includes('main') ? 4 : isTemple ? 2 : 3);
      const height = Math.max(10, Math.min(28, floors * 4.5));
      buildingFeatures.push({
        type: 'Feature',
        properties: {
          id: b.id,
          name: b.name,
          height,
          _colorIdx: getCategoryColorIndex(b),
        },
        geometry: { type: 'Polygon', coordinates: [ring] },
      });

      if (isHostel) {
        const center = getRingCentroid(ring) || (Array.isArray(b.coords) ? [b.coords[1], b.coords[0]] : null);
        if (center) {
          const angle = getLongestEdgeAngleDeg(ring);
          hostelLabelFeatures.push(...buildHostelHExtrusions(center[0], center[1], height + 0.6, ring, angle));
        }
      }

      // Add a tapered 3D temple spire (shikhara cone) on top of the temple roof
      if (isTemple) {
        const center = getRingCentroid(ring) || (Array.isArray(b.coords) ? [b.coords[1], b.coords[0]] : null);
        if (center) {
          const roofTop = height + 0.6;
          const coneSteps = [
            { radius: 3.0, bOff: 0.0, hOff: 1.5, color: '#d97706' },
            { radius: 2.3, bOff: 1.5, hOff: 3.0, color: '#f59e0b' },
            { radius: 1.7, bOff: 3.0, hOff: 4.5, color: '#fbbf24' },
            { radius: 1.1, bOff: 4.5, hOff: 6.0, color: '#fcd34d' },
            { radius: 0.55, bOff: 6.0, hOff: 7.4, color: '#fde68a' },
            { radius: 0.22, bOff: 7.4, hOff: 8.8, color: '#fef08a' },
          ];
          coneSteps.forEach((step) => {
            spireFeatures.push({
              type: 'Feature',
              properties: {
                base: roofTop + step.bOff,
                height: roofTop + step.hOff,
                color: step.color,
              },
              geometry: {
                type: 'Polygon',
                coordinates: createCirclePolygon(center[0], center[1], step.radius, 12),
              },
            });
          });
        }
      }
    }
  });

  return {
    buildingsGeoJSON: { type: 'FeatureCollection', features: buildingFeatures },
    groundsGeoJSON: { type: 'FeatureCollection', features: groundFeatures },
    spiresGeoJSON: { type: 'FeatureCollection', features: spireFeatures },
    hostelLabelsGeoJSON: { type: 'FeatureCollection', features: hostelLabelFeatures },
  };
}

// Lightweight curated campus tree spots (gardens, grounds, and perimeter)
const TREE_SPOTS = [
  [77.5218, 23.2508], [77.5221, 23.2504], [77.5224, 23.2515], [77.5233, 23.2498],
  [77.5241, 23.2499], [77.5245, 23.2509], [77.5254, 23.2511], [77.5237, 23.2518],
  [77.5251, 23.2522], [77.5262, 23.2504], [77.5271, 23.2502], [77.5275, 23.2506],
  [77.5264, 23.2514], [77.5274, 23.2513], [77.5282, 23.2498], [77.5268, 23.2495],
  [77.5231, 23.2525], [77.5236, 23.2526], [77.5244, 23.2527], [77.5252, 23.2526],
];

function buildTreesGeoJSON(isDark = true) {
  const trunks = [];
  const canopies = [];

  const greens = isDark
    ? ['#064e3b', '#047857']
    : ['#15803d', '#22c55e'];

  TREE_SPOTS.forEach(([lng, lat], idx) => {
    const scale = 0.85 + (idx % 3) * 0.14;

    trunks.push({
      type: 'Feature',
      properties: { height: 2.8 * scale },
      geometry: {
        type: 'Polygon',
        coordinates: createCirclePolygon(lng, lat, 0.5 * scale, 6),
      },
    });

    // Low-poly 2-tier crown (8 sides) for ~10x lighter GPU rendering
    canopies.push(
      {
        type: 'Feature',
        properties: { base: 2.5 * scale, height: 5.0 * scale, color: greens[0] },
        geometry: {
          type: 'Polygon',
          coordinates: createCirclePolygon(lng, lat, 2.7 * scale, 8),
        },
      },
      {
        type: 'Feature',
        properties: { base: 4.8 * scale, height: 6.8 * scale, color: greens[1] },
        geometry: {
          type: 'Polygon',
          coordinates: createCirclePolygon(lng, lat, 1.6 * scale, 8),
        },
      }
    );
  });

  return {
    trunks: { type: 'FeatureCollection', features: trunks },
    canopies: { type: 'FeatureCollection', features: canopies },
  };
}

const Campus3DView = ({
  buildings = [],
  paths = [],
  events = [],
  boundary = [],
  showBoundary = true,
  center = [23.25128375, 77.52472457],
  onSelectBuilding,
  selectedBuilding,
  isDark = true,
  mapLayer = 'street',
}) => {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const buildingsRef = useRef(buildings);
  const selectedRef = useRef(selectedBuilding);
  const onSelectRef = useRef(onSelectBuilding);

  useEffect(() => {
    buildingsRef.current = buildings;
    selectedRef.current = selectedBuilding;
    onSelectRef.current = onSelectBuilding;
  }, [buildings, selectedBuilding, onSelectBuilding]);
  const isSatellite = mapLayer === 'satellite';

  useEffect(() => {
    if (!containerRef.current) return;
    ensurePmtilesProtocol();

    const pmtilesUrl = `pmtiles://${window.location.origin}/lnct-campus.pmtiles`;
    const treeData = buildTreesGeoJSON(isDark);

    const palettes = isDark ? DARK_BUILDING_PALETTES : LIGHT_BUILDING_PALETTES;
    const buildingIndexExpr = ['%', ['abs', ['to-number', ['get', '_colorIdx'], 0]], palettes.length];
    const roofColorExpr = [
      'match',
      buildingIndexExpr,
      0, palettes[0].roof,
      1, palettes[1].roof,
      2, palettes[2].roof,
      3, palettes[3].roof,
      4, palettes[4].roof,
      palettes[5].roof,
    ];
    const wallColorExpr = [
      'match',
      buildingIndexExpr,
      0, palettes[0].wall,
      1, palettes[1].wall,
      2, palettes[2].wall,
      3, palettes[3].wall,
      4, palettes[4].wall,
      palettes[5].wall,
    ];
    const wallPatternExpr = [
      'match',
      buildingIndexExpr,
      0, 'lit-windows-0',
      1, 'lit-windows-1',
      2, 'lit-windows-2',
      3, 'lit-windows-3',
      4, 'lit-windows-4',
      'lit-windows-5',
    ];

    const map = new maplibregl.Map({
      container: containerRef.current,
      center: [center[1], center[0]],
      zoom: 17.4,
      minZoom: 16,
      maxZoom: 20,
      pitch: 58,
      bearing: -22,
      antialias: true,
      attributionControl: false,
      maxBounds: [
        [77.515, 23.243],
        [77.535, 23.260],
      ],
      style: {
        version: 8,
        sources: {
          campus: {
            type: 'vector',
            url: pmtilesUrl,
          },
          satellite: {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            maxzoom: 19,
          },
          walkways: {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: (paths || [])
                .filter((p) => Array.isArray(p.polylineCoords) && p.polylineCoords.length >= 2)
                .map((p) => ({
                  type: 'Feature',
                  geometry: {
                    type: 'LineString',
                    coordinates: p.polylineCoords.map(([lat, lng]) => [lng, lat]),
                  },
                })),
            },
          },
          'campus-boundary': {
            type: 'geojson',
            data:
              Array.isArray(boundary) && boundary.length >= 3
                ? {
                    type: 'Feature',
                    geometry: {
                      type: 'Polygon',
                      coordinates: [
                        [
                          ...boundary.map(([lat, lng]) => [lng, lat]),
                          [boundary[0][1], boundary[0][0]],
                        ],
                      ],
                    },
                  }
                : { type: 'FeatureCollection', features: [] },
          },
          'world-mask': {
            type: 'geojson',
            data:
              Array.isArray(boundary) && boundary.length >= 3
                ? {
                    type: 'Feature',
                    geometry: {
                      type: 'Polygon',
                      coordinates: [
                        [
                          [77.4, 23.1],
                          [77.7, 23.1],
                          [77.7, 23.4],
                          [77.4, 23.4],
                          [77.4, 23.1],
                        ],
                        [
                          ...boundary.map(([lat, lng]) => [lng, lat]),
                          [boundary[0][1], boundary[0][0]],
                        ],
                      ],
                    },
                  }
                : { type: 'FeatureCollection', features: [] },
          },
          'campus-buildings-3d': {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
          },
          'campus-grounds-flat': {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
          },
          'temple-spires': {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
          },
          'hostel-roof-points': {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
          },
          'tree-trunks': {
            type: 'geojson',
            data: treeData.trunks,
          },
          'tree-canopies': {
            type: 'geojson',
            data: treeData.canopies,
          },
        },
        layers: [
          {
            id: 'background',
            type: 'background',
            paint: { 'background-color': isDark ? '#020617' : '#d6d3c4' },
          },
          ...(isSatellite
            ? [
                {
                  id: 'satellite-imagery',
                  type: 'raster',
                  source: 'satellite',
                  paint: {
                    'raster-opacity': 1,
                  },
                },
              ]
            : [
                {
                  id: 'landuse-earth',
                  type: 'fill',
                  source: 'campus',
                  'source-layer': 'landuse',
                  filter: ['in', ['get', 'kind'], ['literal', ['farmland', 'meadow', 'scrub', 'wood', 'forest']]],
                  paint: {
                    'fill-color': isDark ? '#052e16' : '#a3b18a',
                    'fill-opacity': isDark ? 0.45 : 0.7,
                  },
                },
                {
                  id: 'landuse-campus',
                  type: 'fill',
                  source: 'campus',
                  'source-layer': 'landuse',
                  filter: ['in', ['get', 'kind'], ['literal', ['school', 'university', 'college', 'commercial', 'residential']]],
                  paint: {
                    'fill-color': isDark ? '#0f172a' : '#e5e7eb',
                    'fill-opacity': isDark ? 0.5 : 0.65,
                  },
                },
                {
                  id: 'landuse-parks',
                  type: 'fill',
                  source: 'campus',
                  'source-layer': 'landuse',
                  filter: ['in', ['get', 'kind'], ['literal', ['park', 'pitch', 'playground', 'grass', 'garden', 'recreation_ground']]],
                  paint: {
                    'fill-color': isDark ? '#064e3b' : '#86efac',
                    'fill-opacity': isDark ? 0.25 : 0.28,
                  },
                },
                {
                  id: 'roads-base',
                  type: 'line',
                  source: 'campus',
                  'source-layer': 'roads',
                  paint: {
                    'line-color': isDark ? '#0e7490' : '#475569',
                    'line-width': ['interpolate', ['linear'], ['zoom'], 16, 2, 19, 6],
                    'line-opacity': isDark ? 0.45 : 0.75,
                  },
                },
              ]),
          {
            id: 'world-mask-fill',
            type: 'fill',
            source: 'world-mask',
            paint: {
              'fill-color': isDark ? '#020617' : '#94a3b8',
              'fill-opacity': isDark ? 0.7 : 0.45,
            },
          },
          {
            id: 'campus-boundary-fill',
            type: 'fill',
            source: 'campus-boundary',
            layout: {
              visibility: showBoundary ? 'visible' : 'none',
            },
            paint: {
              'fill-color': isDark ? '#38bdf8' : '#2563eb',
              'fill-opacity': isDark ? 0.05 : 0.06,
            },
          },
          {
            id: 'campus-boundary-line',
            type: 'line',
            source: 'campus-boundary',
            layout: {
              visibility: showBoundary ? 'visible' : 'none',
            },
            paint: {
              'line-color': isDark ? '#38bdf8' : '#2563eb',
              'line-width': 3,
              'line-dasharray': [3, 2],
              'line-opacity': 0.9,
            },
          },
          {
            id: 'walkways-glow',
            type: 'line',
            source: 'walkways',
            paint: {
              'line-color': isDark ? '#64748b' : '#334155',
              'line-width': 8,
              'line-blur': 4,
              'line-opacity': isDark ? 0.35 : 0.25,
            },
          },
          {
            id: 'walkways-core',
            type: 'line',
            source: 'walkways',
            paint: {
              'line-color': isDark ? '#94a3b8' : '#0f172a',
              'line-width': 3.5,
              'line-opacity': 0.95,
            },
          },
          {
            id: 'campus-grounds-fill',
            type: 'fill',
            source: 'campus-grounds-flat',
            paint: {
              'fill-color': isDark ? '#064e3b' : '#86efac',
              'fill-opacity': isDark ? 0.25 : 0.22,
            },
          },
          {
            id: 'campus-grounds-outline',
            type: 'line',
            source: 'campus-grounds-flat',
            paint: {
              'line-color': isDark ? '#059669' : '#4ade80',
              'line-width': 1,
              'line-opacity': 0.35,
            },
          },
          {
            id: 'buildings-rim',
            type: 'line',
            source: 'campus-buildings-3d',
            paint: {
              'line-color': isDark ? '#38bdf8' : '#64748b',
              'line-width': 1.5,
              'line-opacity': 0.75,
            },
          },
          // 1. Extruded walls with per-building colors (only inside campus boundary)
          {
            id: 'buildings-3d',
            type: 'fill-extrusion',
            source: 'campus-buildings-3d',
            paint: {
              'fill-extrusion-color': wallColorExpr,
              'fill-extrusion-height': ['coalesce', ['get', 'height'], 18],
              'fill-extrusion-base': 0,
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.96,
            },
          },
          // 2. Solid matching roof cap (only inside campus boundary, no windows)
          {
            id: 'buildings-3d-roof',
            type: 'fill-extrusion',
            source: 'campus-buildings-3d',
            paint: {
              'fill-extrusion-color': roofColorExpr,
              'fill-extrusion-base': ['coalesce', ['get', 'height'], 18],
              'fill-extrusion-height': ['+', ['coalesce', ['get', 'height'], 18], 0.6],
              'fill-extrusion-opacity': 1,
            },
          },
          // 2a. Diminished bold "H" emblem seated directly at hostel roof elevation
          {
            id: 'hostel-roof-labels',
            type: 'fill-extrusion',
            source: 'hostel-roof-points',
            paint: {
              'fill-extrusion-color': '#ffffff',
              'fill-extrusion-base': ['get', 'base'],
              'fill-extrusion-height': ['get', 'height'],
              'fill-extrusion-opacity': isDark ? 0.25 : 0.38,
            },
          },
          // 2b. Tapered Temple Shikhara Cone on Temple Roofs
          {
            id: 'temple-spire-3d',
            type: 'fill-extrusion',
            source: 'temple-spires',
            paint: {
              'fill-extrusion-color': ['get', 'color'],
              'fill-extrusion-base': ['get', 'base'],
              'fill-extrusion-height': ['get', 'height'],
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 1,
            },
          },
          // 3. Lightweight Low-Poly 3D Trees
          {
            id: 'trees-3d-trunk',
            type: 'fill-extrusion',
            source: 'tree-trunks',
            paint: {
              'fill-extrusion-color': isDark ? '#451a03' : '#78350f',
              'fill-extrusion-base': 0,
              'fill-extrusion-height': ['get', 'height'],
              'fill-extrusion-opacity': 0.95,
            },
          },
          {
            id: 'trees-3d-canopy',
            type: 'fill-extrusion',
            source: 'tree-canopies',
            paint: {
              'fill-extrusion-color': ['get', 'color'],
              'fill-extrusion-base': ['get', 'base'],
              'fill-extrusion-height': ['get', 'height'],
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 1,
            },
          },
        ],
      },
    });

    map.on('click', 'buildings-3d', (e) => {
      const name = e.features?.[0]?.properties?.name;
      if (!name) return;
      const found = (buildingsRef.current || []).find((b) => b.name === name);
      if (found && onSelectRef.current) {
        onSelectRef.current(found);
      }
    });
    map.on('mouseenter', 'buildings-3d', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'buildings-3d', () => {
      map.getCanvas().style.cursor = '';
    });

    map.on('load', () => {
      try {
        palettes.forEach((pal, idx) => {
          const imgId = `lit-windows-${idx}`;
          const windowImg = createLitWindowTexture(pal, isDark);
          if (!map.hasImage(imgId)) {
            map.addImage(imgId, windowImg);
          }
        });
        map.setPaintProperty('buildings-3d', 'fill-extrusion-pattern', wallPatternExpr);
      } catch (e) {
        console.debug('Window pattern fallback:', e);
      }

      map.setLight(getTimeOfDayLight(isDark));
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [isDark, isSatellite]);

  // Build custom 3D buildings & flat grounds directly from building boundary data (`polygonCoords`)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const updateCustomBuildings = () => {
      const bSrc = map.getSource('campus-buildings-3d');
      const gSrc = map.getSource('campus-grounds-flat');
      const sSrc = map.getSource('temple-spires');
      const hSrc = map.getSource('hostel-roof-points');
      if (!bSrc || !gSrc) return;
      const { buildingsGeoJSON, groundsGeoJSON, spiresGeoJSON, hostelLabelsGeoJSON } =
        buildCustomBuildingsGeoJSON(buildings);
      bSrc.setData(buildingsGeoJSON);
      gSrc.setData(groundsGeoJSON);
      if (sSrc) sSrc.setData(spiresGeoJSON);
      if (hSrc) hSrc.setData(hostelLabelsGeoJSON);
    };

    if (map.isStyleLoaded()) {
      updateCustomBuildings();
    } else {
      map.once('load', updateCustomBuildings);
    }
  }, [buildings, isDark, isSatellite]);

  // Toggle campus boundary visibility dynamically
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const applyVisibility = () => {
      const vis = showBoundary ? 'visible' : 'none';
      if (map.getLayer('campus-boundary-fill')) {
        map.setLayoutProperty('campus-boundary-fill', 'visibility', vis);
      }
      if (map.getLayer('campus-boundary-line')) {
        map.setLayoutProperty('campus-boundary-line', 'visibility', vis);
      }
    };

    if (map.isStyleLoaded()) {
      applyVisibility();
    } else {
      map.once('load', applyVisibility);
    }
  }, [showBoundary]);

  // Sync campus walkways GeoJSON
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const updateWalkways = () => {
      const src = map.getSource('walkways');
      if (!src) return;
      const features = (paths || [])
        .filter((p) => Array.isArray(p.polylineCoords) && p.polylineCoords.length >= 2)
        .map((p) => ({
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: p.polylineCoords.map(([lat, lng]) => [lng, lat]),
          },
        }));
      src.setData({ type: 'FeatureCollection', features });
    };

    if (map.isStyleLoaded()) {
      updateWalkways();
    } else {
      map.once('load', updateWalkways);
    }
  }, [paths]);

  // Screen-space collision-free building labels (100% offline, reveals more as you zoom in)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const priorityKeywords = ['main building', 'library', 'canteen', 'auditorium', 'lncts', 'lncte', 'lncp'];

    const renderNonOverlappingLabels = () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      const zoom = map.getZoom();
      const candidates = (buildings || [])
        .filter((b) => {
          if (b.parent_id || !Array.isArray(b.coords)) return false;
          const lower = (b.name || '').toLowerCase();
          const isSelected = selectedBuilding?.name === b.name;
          if (isSelected) return true;
          if (lower.includes('gate') || lower.includes('entrance') || lower.includes('(area)')) return false;
          // At wide zoom (< 17.6), only consider major landmarks
          if (zoom < 17.6) {
            return priorityKeywords.some((kw) => lower.includes(kw));
          }
          return true;
        })
        .sort((a, b) => {
          const aSel = selectedBuilding?.name === a.name ? 0 : 1;
          const bSel = selectedBuilding?.name === b.name ? 0 : 1;
          if (aSel !== bSel) return aSel - bSel;
          const aMaj = priorityKeywords.some((kw) => a.name.toLowerCase().includes(kw)) ? 0 : 1;
          const bMaj = priorityKeywords.some((kw) => b.name.toLowerCase().includes(kw)) ? 0 : 1;
          return aMaj - bMaj;
        });

      const placedBoxes = [];
      const padX = 12;
      const padY = 10;

      candidates.forEach((b) => {
        const pt = map.project([b.coords[1], b.coords[0]]);
        const width = Math.min(180, Math.max(85, (b.name?.length || 10) * 6.8 + 20));
        const height = 28;
        const box = {
          x1: pt.x - width / 2 - padX,
          y1: pt.y - height - padY,
          x2: pt.x + width / 2 + padX,
          y2: pt.y + padY,
        };

        const isSelected = selectedBuilding?.name === b.name;
        const overlaps = placedBoxes.some(
          (p) => !(box.x2 < p.x1 || box.x1 > p.x2 || box.y2 < p.y1 || box.y1 > p.y2)
        );

        if (overlaps && !isSelected) return;
        placedBoxes.push(box);

        const el = document.createElement('button');
        el.type = 'button';
        const hasEvent = (events || []).some(
          (ev) => (ev.venueId && ev.venueId === b.id) || (ev.venue && ev.venue === b.name)
        );
        el.className = `px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide whitespace-nowrap border backdrop-blur-md transition-all shadow-lg cursor-pointer flex items-center gap-1.5 ${
          isSelected
            ? isDark || isSatellite
              ? 'bg-cyan-500 text-slate-950 border-white scale-110'
              : 'bg-blue-600 text-white border-white scale-110'
            : hasEvent
              ? 'bg-amber-500 text-slate-950 border-amber-200 animate-pulse'
              : isDark || isSatellite
                ? 'bg-slate-900/85 text-cyan-100 border-cyan-400/40 hover:border-cyan-300 hover:bg-slate-800'
                : 'bg-white/90 text-slate-800 border-slate-300 hover:border-blue-500 hover:bg-white'
        }`;
        el.textContent = hasEvent ? `★ ${b.name}` : b.name;
        el.onclick = () => {
          if (onSelectRef.current) onSelectRef.current(b);
        };

        const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat([b.coords[1], b.coords[0]])
          .addTo(map);
        markersRef.current.push(marker);
      });
    };

    renderNonOverlappingLabels();
    map.on('moveend', renderNonOverlappingLabels);
    map.on('zoomend', renderNonOverlappingLabels);

    return () => {
      map.off('moveend', renderNonOverlappingLabels);
      map.off('zoomend', renderNonOverlappingLabels);
    };
  }, [buildings, events, selectedBuilding, isDark, isSatellite]);

  // Fly to selected building
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedBuilding?.coords) return;
    map.flyTo({
      center: [selectedBuilding.coords[1], selectedBuilding.coords[0]],
      zoom: 18.2,
      pitch: 62,
      duration: 900,
    });
  }, [selectedBuilding]);

  return (
    <div className={`relative w-full h-full ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>
      <div ref={containerRef} className="w-full h-full" />

      {/* Bottom-Right Compass & Zoom Controls */}
      <div className="absolute bottom-20 sm:bottom-6 right-4 z-[900] flex flex-col gap-2">
        <button
          type="button"
          onClick={() =>
            mapRef.current?.flyTo({
              center: [center[1], center[0]],
              zoom: 17.4,
              pitch: 58,
              bearing: -22,
              duration: 700,
            })
          }
          title="Reset 3D angle & compass"
          aria-label="Reset 3D view"
          className="w-10 h-10 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-center text-blue-600 dark:text-cyan-400 hover:border-blue-500/50 active:scale-95 transition-all"
        >
          <Compass size={18} />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn({ duration: 250 })}
          aria-label="Zoom in"
          className="w-10 h-10 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-center text-slate-800 dark:text-white hover:border-blue-500/50 active:scale-95 transition-all"
        >
          <Plus size={18} />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut({ duration: 250 })}
          aria-label="Zoom out"
          className="w-10 h-10 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-center text-slate-800 dark:text-white hover:border-blue-500/50 active:scale-95 transition-all"
        >
          <Minus size={18} />
        </button>
      </div>
    </div>
  );
};

export default Campus3DView;
