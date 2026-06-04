import { createSlice } from '@reduxjs/toolkit';

const notifSlice = createSlice({
  name: 'notifications',
  initialState: {
    unreadCount: 0,
    list: [],
  },
  reducers: {
    setUnreadCount: (state, { payload }) => {
      state.unreadCount = payload;
    },
    setNotifications: (state, { payload }) => {
      state.list = payload;
    },
    markOneRead: (state, { payload: id }) => {
      const n = state.list.find(n => n.id === id);
      if (n) { n.is_read = true; state.unreadCount = Math.max(0, state.unreadCount - 1); }
    },
    markAllReadLocal: (state) => {
      state.list.forEach(n => n.is_read = true);
      state.unreadCount = 0;
    },
  },
});

export const { setUnreadCount, setNotifications, markOneRead, markAllReadLocal } = notifSlice.actions;
export default notifSlice.reducer;
