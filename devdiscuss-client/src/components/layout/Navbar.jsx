import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bell, Search, LogOut, User, Plus } from 'lucide-react';
import { logout, setLanguage } from '../../store/authSlice';
import { logout as logoutApi } from '../../api/auth';
import {
  getNotifications, markAllRead,
} from '../../api/index';
import {
  setNotifications, setUnreadCount, markAllReadLocal,
} from '../../store/notifSlice';
import { useTranslate } from '../../i18n/translations';
import toast from 'react-hot-toast';

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60)    return `${Math.floor(diff)}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isLoggedIn, language } = useSelector(s => s.auth);
  const { unreadCount, list: notifs } = useSelector(s => s.notifications);
  const [query, setQuery]       = useState('');
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef(null);

  const t = useTranslate(language);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const handleLogout = async () => {
    try { await logoutApi(); } catch {}
    dispatch(logout());
    toast.success('Logged out!');
    navigate('/');
  };

  // Open notifications panel and fetch list
  const openNotifs = async () => {
    setShowNotifs(v => !v);
    if (!showNotifs) {
      try {
        const res = await getNotifications();
        dispatch(setNotifications(res.data.data ?? res.data));
      } catch {}
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      dispatch(markAllReadLocal());
    } catch { toast.error('Could not mark notifications as read.'); }
  };

  // Close panel on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="logo">{t('logo')}</Link>

        <form className="search-bar" onSubmit={handleSearch}>
          <Search className="search-icon" />
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </form>

        <div className="nav-actions" style={{ gap: '12px' }}>
          {isLoggedIn ? (
            <>
              <Link to="/create" className="btn btn-primary btn-sm">
                <Plus className="icon-sm" />
                {t('newPost')}
              </Link>

              {/* Notifications */}
              <div className="notif-wrapper" ref={notifRef}>
                <button className="icon-btn" title="Notifications" onClick={openNotifs}>
                  <Bell className="icon-md" />
                  {unreadCount > 0 && <span className="notification-badge" />}
                </button>

                {showNotifs && (
                  <div className="notif-panel">
                    <div className="notif-header">
                      <h4>Notifications</h4>
                      {unreadCount > 0 && (
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '4px 10px', fontSize: 12 }}
                          onClick={handleMarkAll}
                        >
                          {t('markAllRead')}
                        </button>
                      )}
                    </div>
                    {notifs.length === 0 ? (
                      <div className="notif-empty">{t('allCaughtUp')}</div>
                    ) : (
                      notifs.map(n => (
                        <div
                          key={n.id}
                          className={`notif-item ${!n.is_read ? 'unread' : ''}`}
                          onClick={() => setShowNotifs(false)}
                        >
                          <div className="notif-msg">{n.message}</div>
                          <div className="notif-time">{timeAgo(n.created_at)}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div
                className="avatar"
                title={user?.username}
                onClick={() => navigate(`/u/${user?.username}`)}
              >
                <User className="avatar-icon" />
              </div>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <LogOut className="icon-sm" />
                {t('logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn btn-secondary btn-sm">{t('login')}</Link>
              <Link to="/register" className="btn btn-primary btn-sm">{t('signUp')}</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
