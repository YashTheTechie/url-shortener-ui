import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9090';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const shortenUrl = async (originalUrl) => {
  const response = await api.post('/api/shorten', { originalUrl });
  return response.data;
};

export const getAllUrls = async () => {
  const response = await api.get('/api/urls');
  return response.data;
};