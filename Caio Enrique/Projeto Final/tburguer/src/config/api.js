const API_BASE_URL = (process.env.VUE_APP_API_BASE_URL || "")
  .trim()
  .replace(/\/+$/, "");

if (!API_BASE_URL) {
  throw new Error("Defina VUE_APP_API_BASE_URL no arquivo .env do ambiente.");
}

export { API_BASE_URL };
