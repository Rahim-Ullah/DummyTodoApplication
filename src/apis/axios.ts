import axios from 'axios';


export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1/',
  headers: {
    'Content-Type': 'application/json',
  },
});
