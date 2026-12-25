import axios, { AxiosError } from "axios";
import { freshDb, handle } from "./demo.js";

// With VITE_API_URL set, the app talks to the real backend. Without it, it runs as a demo in the browser.
const baseURL = import.meta.env.VITE_API_URL || "";
export const isDemo = !baseURL;

const KEY = "devtinder-demo";
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || freshDb();
  } catch {
    return freshDb();
  }
};

export const resetDemo = () => localStorage.setItem(KEY, JSON.stringify({ ...freshDb(), signedIn: true }));

async function demoAdapter(config) {
  const body = config.data ? JSON.parse(config.data) : undefined;
  const { status, data, db } = handle(load(), config.method, config.url, body);
  localStorage.setItem(KEY, JSON.stringify(db));
  const response = { status, data, statusText: "", headers: {}, config };
  if (status >= 400) throw new AxiosError(data.err, "ERR_DEMO", config, null, response);
  return response;
}

export const api = axios.create({ baseURL, withCredentials: true, ...(isDemo && { adapter: demoAdapter }) });

export const messageOf = (error, fallback) => error.response?.data?.err || fallback;
