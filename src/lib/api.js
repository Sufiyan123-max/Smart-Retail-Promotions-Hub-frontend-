import axios from 'axios'

// Use the provided backend development API key and header
export const API_KEY = 'supersecretapikey'
export const API_HEADER_NAME = 'X-API-Key'

export const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json'
  }
})

export function authHeaders() {
  return { [API_HEADER_NAME]: API_KEY }
}

export default apiClient
