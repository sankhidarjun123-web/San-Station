export const THEME_STORAGE_KEY = "san-station-theme";

/**
 * Runs in <head> before first paint so a saved light theme never flashes dark.
 * The admin area is dark-only, so it keeps the server default.
 */
export const themeScript = `(function(){try{if(location.pathname.indexOf("/admin")===0)return;if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light")document.documentElement.dataset.theme="light"}catch(e){}})()`;
