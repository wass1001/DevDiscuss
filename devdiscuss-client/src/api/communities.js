import api from './axios';

export const getCommunities = (params) => api.get('/communities', { params });
export const getCommunity   = (slug)   => api.get(`/communities/${slug}`);
export const createCommunity= (data)   => api.post('/communities', data);
export const joinCommunity  = (slug)   => api.post(`/communities/${slug}/join`);
export const leaveCommunity = (slug)   => api.post(`/communities/${slug}/leave`);
