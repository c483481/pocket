const productionEnv = import.meta.env.VITE_PRODUCTION;
export const isProduction = typeof productionEnv === "string" ? productionEnv === "true" : false;
export const BASE_URL = import.meta.env.VITE_BASE_API_URL;
export const BASE_SOCKET_URL = import.meta.env.VITE_BASE_SOCKET_URL;
export const IMAGE_URL = import.meta.env.VITE_BASE_IMAGE_URL;
export const TITLE = import.meta.env.VITE_BASE_TITLE || "Finance Note";
const HOSTNAME = import.meta.env.VITE_ALLOWED_HOSTS || "localhost";
export const ALLOW_HOSTNAME = [...HOSTNAME.split(",").map((host: string) => host.trim()), "localhost", "127.0.0.1"];
export const CLOUDFLARE_SITE_KEY = import.meta.env.VITE_CLOUDFLARE_SITE_KEY;
