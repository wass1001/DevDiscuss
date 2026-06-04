import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from './store/authSlice';
import { setUnreadCount } from './store/notifSlice';
import { getMe } from './api/auth';
import { getTags, getUnreadCount } from './api/index';

import Navbar        from './components/layout/Navbar';
import Sidebar       from './components/layout/Sidebar';
import Home          from './pages/Home';
import Login         from './pages/Login';
import Register      from './pages/Register';
import PostDetail    from './pages/PostDetail';
import CreatePost    from './pages/CreatePost';
import CommunityFeed from './pages/CommunityFeed';
import UserProfile   from './pages/UserProfile';
import SearchPage    from './pages/SearchPage';
import RightSidebar  from './components/layout/RightSidebar';

function App() {
  const dispatch  = useDispatch();
  const { token, language } = useSelector(s => s.auth);

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (token) {
      getMe().then(res => dispatch(setUser(res.data))).catch(() => {});
    }
  }, [token, dispatch]);

  useEffect(() => {
    if (!token) return;

    const fetchUnread = () => {
      getUnreadCount()
        .then(res => {
          dispatch(setUnreadCount(res.data.count ?? 0));
        })
        .catch(() => {});
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 30000); // poll every 30s

    return () => clearInterval(interval);
  }, [token, dispatch]);

  return (
    <BrowserRouter>
      <Navbar />
      <div className="container">
        <Sidebar />
        <main className="main-feed">
          <Routes>
            <Route path="/"            element={<Home />} />
            <Route path="/login"       element={<Login />} />
            <Route path="/register"    element={<Register />} />
            <Route path="/posts/:id"   element={<PostDetail />} />
            <Route path="/create"      element={<CreatePost />} />
            <Route path="/c/:slug"     element={<CommunityFeed />} />
            <Route path="/u/:username" element={<UserProfile />} />
            <Route path="/search"      element={<SearchPage />} />
          </Routes>
        </main>
        <RightSidebar />
      </div>
    </BrowserRouter>
  );
}

export default App;
