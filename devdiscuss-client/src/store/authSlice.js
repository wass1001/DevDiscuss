import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:      null,
    token:     localStorage.getItem('dd_token') || null,
    isLoggedIn: !!localStorage.getItem('dd_token'),
    loading:   false,
    language:  localStorage.getItem('dd_lang') || 'en',
  },
  reducers: {
    setCredentials: (state, { payload }) => {
      state.user      = payload.user;
      state.token     = payload.token;
      state.isLoggedIn = true;
      localStorage.setItem('dd_token', payload.token);
    },
    setUser: (state, { payload }) => {
      state.user = payload;
    },
    setLanguage: (state, { payload }) => {
      state.language = payload;
      localStorage.setItem('dd_lang', payload);
    },
    logout: (state) => {
      state.user      = null;
      state.token     = null;
      state.isLoggedIn = false;
      localStorage.removeItem('dd_token');
    },
    setLoading: (state, { payload }) => {
      state.loading = payload;
    },
  },
});

export const { setCredentials, setUser, setLanguage, logout, setLoading } = authSlice.actions;
export default authSlice.reducer;
