/**
 * Free, no-API-key MapLibre vector style with full OSM coverage at
 * street/building detail (useful through at least z16-18) — unlike
 * MapLibre's own demotiles style, which is only country-outline detail.
 * Fallback only if this ever has an outage; our custom building/envelope/
 * massing layers are separate vector sources regardless of base style.
 */
export const BASEMAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
