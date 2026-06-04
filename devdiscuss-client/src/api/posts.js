import api from './axios';

export const getPosts    = (params) => api.get('/posts', { params });
export const getPost     = (id)     => api.get(`/posts/${id}`);
export const createPost  = (data)   => api.post('/posts', data);
export const updatePost  = (id, d)  => api.put(`/posts/${id}`, d);
export const deletePost  = (id)     => api.delete(`/posts/${id}`);
