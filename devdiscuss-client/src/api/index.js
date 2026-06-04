import api from './axios';

export const castVote         = (data) => api.post('/vote', data);
export const submitAnswer     = (postId, data)   => api.post(`/posts/${postId}/answers`, data);
export const acceptAnswer     = (answerId)        => api.post(`/answers/${answerId}/accept`);
export const submitComment    = (postId, data)    => api.post(`/posts/${postId}/comments`, data);
export const getNotifications = ()     => api.get('/notifications');
export const getUnreadCount   = ()     => api.get('/notifications/unread-count');
export const markRead         = (id)   => api.put(`/notifications/${id}/read`);
export const markAllRead      = ()     => api.put('/notifications/read-all');
export const searchAll        = (q)    => api.get('/search', { params: { q } });
export const getTags          = ()     => api.get('/tags');
export const getUser          = (username)       => api.get(`/users/${username}`);
export const getUserPosts     = (username)       => api.get(`/users/${username}/posts`);
export const getUserAnswers   = (username)       => api.get(`/users/${username}/answers`);
export const getCommunities   = ()               => api.get('/communities');
export const updateUser       = (data)           => api.put('/user', data);
