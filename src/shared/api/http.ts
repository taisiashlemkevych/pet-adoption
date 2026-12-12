import axios from 'axios'

const http = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ??
    'https://dogapi.dog/api/v2',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

export default http
