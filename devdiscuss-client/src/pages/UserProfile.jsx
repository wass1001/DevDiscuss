import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getUser, getUserPosts, getUserAnswers, updateUser } from '../api/index';
import { setUser as setAuthUser, setLanguage } from '../store/authSlice';
import { useTranslate } from '../i18n/translations';
import toast from 'react-hot-toast';

/* ─── tiny helpers ─── */
const LANG_OPTIONS = [
  { value: 'en', flag: '🇬🇧', label: 'English' },
  { value: 'fr', flag: '🇫🇷', label: 'Français' },
  { value: 'ar', flag: '🇲🇦', label: 'Darija / عربية' },
];

const AVATAR_PRESETS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=dev1',
  'https://api.dicebear.com/7.x/bottts/svg?seed=dev2',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=pro1',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=pro2',
  'https://api.dicebear.com/7.x/personas/svg?seed=user3',
  'https://api.dicebear.com/7.x/lorelei/svg?seed=user4',
];

/* ─── settings section component ─── */
function SettingsSection({ icon, title, subtitle, children }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      borderRadius: 16,
      border: '1px solid rgba(255,255,255,0.06)',
      padding: '20px 24px',
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 14 }}>
        <span style={{ fontSize: 20 }}>{icon}</span>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-dark-primary)' }}>{title}</div>
          {subtitle && <div style={{ fontSize: 11, color: 'var(--text-dark-secondary)', marginTop: 2 }}>{subtitle}</div>}
        </div>
      </div>
      {children}
    </div>
  );
}

/* ─── styled input wrapper ─── */
function Field({ label, icon, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-dark-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}>
        <span>{icon}</span> {label}
      </label>
      {children}
    </div>
  );
}

/* ─── main component ─── */
export default function UserProfile() {
  const { username } = useParams();
  const dispatch = useDispatch();
  const { user: loggedInUser, language } = useSelector(s => s.auth);
  const isOwnProfile = loggedInUser?.username === username;
  const t = useTranslate(language);

  const [user,    setUser]    = useState(null);
  const [posts,   setPosts]   = useState([]);
  const [answers, setAnswers] = useState([]);
  const [tab,     setTab]     = useState('posts');
  const [loading, setLoading] = useState(true);

  // Edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editName,   setEditName]   = useState('');
  const [editBio,    setEditBio]    = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editLang,   setEditLang]   = useState('en');
  const [saving,     setSaving]     = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState('identity');

  useEffect(() => {
    setLoading(true);
    Promise.all([getUser(username), getUserPosts(username), getUserAnswers(username)])
      .then(([u, p, a]) => {
        setUser(u.data);
        setPosts(p.data.data ?? []);
        setAnswers(a.data.data ?? []);
        setEditName(u.data.name || '');
        setEditBio(u.data.bio || '');
        setEditAvatar(u.data.avatar || '');
        setEditLang(language);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [username]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateUser({ name: editName, bio: editBio, avatar: editAvatar || null });

      setUser(prev => ({ ...prev, name: res.data.name, bio: res.data.bio, avatar: res.data.avatar }));

      // ── change site language globally ──
      if (editLang !== language) {
        dispatch(setLanguage(editLang));
      }

      dispatch(setAuthUser(res.data));
      toast.success('✅ Profile updated!');
      setIsEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner" />;
  if (!user)   return (
    <div className="empty-state">
      <div className="empty-icon">😕</div>
      <h3>{t('userNotFound')}</h3>
    </div>
  );

  const currentLangObj = LANG_OPTIONS.find(l => l.value === (editLang || language));

  return (
    <>
      {/* ── Profile Header ── */}
      <div className="profile-header" style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Background glow */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at top left, rgba(59,130,246,0.08) 0%, transparent 60%)',
          pointerEvents: 'none'
        }} />

        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name}
            className="profile-avatar"
            style={{ objectFit: 'cover', border: '3px solid var(--primary-500)', boxShadow: '0 0 0 4px rgba(59,130,246,0.15)' }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="profile-avatar" style={{
            background: 'linear-gradient(135deg, var(--primary-500), #7c3aed)',
            color: 'white', fontSize: 32, fontWeight: 700,
            boxShadow: '0 0 0 4px rgba(59,130,246,0.15)'
          }}>
            {user.username[0].toUpperCase()}
          </div>
        )}

        <div className="profile-info" style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h1 className="profile-name">{user.name}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                <span style={{ color: 'var(--text-dark-secondary)', fontSize: 13 }}>@{user.username}</span>
                {/* language badge */}
                <span style={{
                  fontSize: 10, padding: '2px 8px', borderRadius: 20,
                  background: 'rgba(59,130,246,0.12)', color: 'var(--primary-500)',
                  border: '1px solid rgba(59,130,246,0.2)', fontWeight: 600
                }}>
                  {LANG_OPTIONS.find(l => l.value === language)?.flag} {LANG_OPTIONS.find(l => l.value === language)?.label}
                </span>
              </div>
            </div>

            {isOwnProfile && !isEditing && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setIsEditing(true)}
                style={{
                  borderRadius: 10, display: 'flex', alignItems: 'center', gap: 6,
                  border: '1px solid rgba(59,130,246,0.3)',
                  background: 'rgba(59,130,246,0.08)',
                  color: 'var(--primary-500)'
                }}
              >
                ⚙️ {t('editProfile')}
              </button>
            )}
          </div>

          {user.bio && (
            <p style={{ marginTop: 10, fontSize: 14, color: 'var(--text-dark-secondary)', lineHeight: 1.6 }}>
              {user.bio}
            </p>
          )}

          {/* Email row */}
          {isOwnProfile && user.email && (
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-dark-secondary)' }}>
              <span>📧</span>
              <span style={{ opacity: 0.7 }}>{user.email}</span>
            </div>
          )}

          <div className="profile-stats">
            {[
              { label: t('reputation'), value: user.reputation ?? 0, icon: '⭐' },
              { label: t('karma'),      value: user.karma ?? 0,      icon: '🔥' },
              { label: t('posts'),      value: user.posts_count ?? 0, icon: '📝' },
              { label: t('answers'),    value: user.answers_count ?? 0, icon: '💡' },
            ].map(s => (
              <div className="stat-item" key={s.label}>
                <div className="stat-value">{s.icon} {s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          {user.badges?.length > 0 && (
            <div className="profile-badges">
              {user.badges.map(b => (
                <span className="badge-item" key={b.id}
                  style={{ background: `linear-gradient(135deg, ${b.color}, ${b.color}99)` }}>
                  {b.icon} {b.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Settings Panel ── */}
      {isEditing && (
        <div style={{
          position: 'relative',
          background: 'var(--bg-dark-secondary)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 20,
          padding: '28px 32px',
          marginBottom: 28,
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
        }}>
          {/* Glow accents */}
          <div style={{ position: 'absolute', top: '-30%', right: '-5%', width: 280, height: 280, background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 65%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: '-30%', left: '-5%', width: 280, height: 280, background: 'radial-gradient(circle, rgba(124,58,237,0.10) 0%, transparent 65%)', pointerEvents: 'none' }} />

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: 'linear-gradient(135deg, var(--primary-500), #7c3aed)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
              }}>⚙️</div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-dark-primary)' }}>Profile Settings</div>
                <div style={{ fontSize: 12, color: 'var(--text-dark-secondary)' }}>Customize your DevDiscuss identity</div>
              </div>
            </div>
            <button
              onClick={() => setIsEditing(false)}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 8, padding: '6px 12px',
                color: 'var(--text-dark-secondary)', cursor: 'pointer', fontSize: 13
              }}
            >✕ Close</button>
          </div>

          {/* Sub-tabs */}
          <div style={{
            display: 'flex', gap: 4,
            background: 'rgba(0,0,0,0.2)',
            borderRadius: 12, padding: 4,
            marginBottom: 24, position: 'relative', zIndex: 1,
            width: 'fit-content'
          }}>
            {[
              { key: 'identity', icon: '👤', label: 'Identity' },
              { key: 'appearance', icon: '🎨', label: 'Appearance' },
              { key: 'language', icon: '🌐', label: 'Language' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveSettingsTab(tab.key)}
                style={{
                  padding: '8px 16px', borderRadius: 9, border: 'none',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  transition: 'all 200ms',
                  background: activeSettingsTab === tab.key
                    ? 'linear-gradient(135deg, var(--primary-500), #7c3aed)'
                    : 'transparent',
                  color: activeSettingsTab === tab.key ? 'white' : 'var(--text-dark-secondary)',
                  boxShadow: activeSettingsTab === tab.key ? '0 4px 12px rgba(59,130,246,0.25)' : 'none',
                }}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} style={{ position: 'relative', zIndex: 1 }}>

            {/* ── TAB: Identity ── */}
            {activeSettingsTab === 'identity' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <SettingsSection icon="👤" title="Personal Info" subtitle="Update your public profile information">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Field label={t('fullName')} icon="✏️">
                      <input
                        type="text"
                        className="form-control"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        required
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-dark-primary)', borderRadius: 10 }}
                      />
                    </Field>
                    <Field label="Email" icon="📧">
                      <input
                        type="email"
                        className="form-control"
                        value={user.email || ''}
                        disabled
                        style={{
                          background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)',
                          color: 'var(--text-dark-secondary)', borderRadius: 10, cursor: 'not-allowed', opacity: 0.7
                        }}
                      />
                      <span style={{ fontSize: 10, color: 'var(--text-dark-secondary)', marginTop: 2 }}>
                        🔒 Contact support to change email
                      </span>
                    </Field>
                  </div>
                  <Field label={t('bioLabel')} icon="📝">
                    <textarea
                      className="form-control"
                      rows={3}
                      value={editBio}
                      onChange={e => setEditBio(e.target.value)}
                      placeholder="Share your developer journey, stack, or interests..."
                      style={{
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                        color: 'var(--text-dark-primary)', borderRadius: 10, resize: 'vertical'
                      }}
                    />
                  </Field>
                </SettingsSection>
              </div>
            )}

            {/* ── TAB: Appearance ── */}
            {activeSettingsTab === 'appearance' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <SettingsSection icon="🎨" title="Avatar" subtitle="Set your profile picture or choose a preset">
                  <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>

                    {/* Live preview */}
                    <div style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
                      padding: '20px 24px', borderRadius: 16,
                      background: 'rgba(0,0,0,0.2)', border: '1px dashed rgba(255,255,255,0.08)',
                      minWidth: 140
                    }}>
                      <div style={{
                        width: 90, height: 90, borderRadius: '50%', overflow: 'hidden',
                        border: '3px solid var(--primary-500)',
                        boxShadow: '0 0 0 4px rgba(59,130,246,0.15)',
                        background: 'linear-gradient(135deg, var(--primary-500), #7c3aed)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 36, fontWeight: 700, color: 'white', position: 'relative'
                      }}>
                        {editAvatar ? (
                          <img src={editAvatar} alt="preview"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        ) : (
                          editName?.[0]?.toUpperCase() || 'U'
                        )}
                        {/* Online dot */}
                        <span style={{
                          position: 'absolute', bottom: 3, right: 3,
                          width: 16, height: 16, borderRadius: '50%',
                          background: '#10b981', border: '2px solid var(--bg-dark-secondary)',
                          boxShadow: '0 0 8px #10b981'
                        }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-dark-secondary)' }}>Live Preview</span>
                    </div>

                    <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <Field label={t('avatarUrl')} icon="🔗">
                        <input
                          type="url"
                          className="form-control"
                          value={editAvatar}
                          onChange={e => setEditAvatar(e.target.value)}
                          placeholder="https://..."
                          style={{
                            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                            color: 'var(--text-dark-primary)', borderRadius: 10
                          }}
                        />
                      </Field>

                      {/* Presets */}
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-dark-secondary)', marginBottom: 8 }}>🎲 Quick Presets</div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {AVATAR_PRESETS.map((url, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setEditAvatar(url)}
                              style={{
                                width: 44, height: 44, borderRadius: '50%', overflow: 'hidden',
                                border: editAvatar === url ? '2px solid var(--primary-500)' : '2px solid rgba(255,255,255,0.1)',
                                background: 'rgba(0,0,0,0.2)', padding: 0, cursor: 'pointer',
                                boxShadow: editAvatar === url ? '0 0 0 3px rgba(59,130,246,0.25)' : 'none',
                                transition: 'all 200ms'
                              }}
                            >
                              <img src={url} alt={`preset-${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setEditAvatar('')}
                            style={{
                              width: 44, height: 44, borderRadius: '50%',
                              border: '2px dashed rgba(255,255,255,0.15)',
                              background: 'rgba(0,0,0,0.2)', cursor: 'pointer',
                              color: 'var(--text-dark-secondary)', fontSize: 18, display: 'flex',
                              alignItems: 'center', justifyContent: 'center'
                            }}
                            title="Use initials"
                          >✕</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* ── TAB: Language ── */}
            {activeSettingsTab === 'language' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <SettingsSection icon="🌐" title="Site Language" subtitle="Changes the language for the entire DevDiscuss interface">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
                    {LANG_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setEditLang(opt.value)}
                        style={{
                          padding: '16px 20px',
                          borderRadius: 14,
                          border: editLang === opt.value
                            ? '2px solid var(--primary-500)'
                            : '2px solid rgba(255,255,255,0.07)',
                          background: editLang === opt.value
                            ? 'rgba(59,130,246,0.12)'
                            : 'rgba(255,255,255,0.02)',
                          cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: 14,
                          transition: 'all 200ms',
                          boxShadow: editLang === opt.value ? '0 4px 16px rgba(59,130,246,0.15)' : 'none',
                        }}
                      >
                        <span style={{ fontSize: 28 }}>{opt.flag}</span>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-dark-primary)' }}>{opt.label}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-dark-secondary)', marginTop: 2 }}>
                            {opt.value === 'en' ? 'International' : opt.value === 'fr' ? 'Français' : 'Darija / عربية'}
                          </div>
                        </div>
                        {editLang === opt.value && (
                          <span style={{
                            marginLeft: 'auto', width: 20, height: 20, borderRadius: '50%',
                            background: 'var(--primary-500)', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', fontSize: 11, color: 'white', fontWeight: 700
                          }}>✓</span>
                        )}
                      </button>
                    ))}
                  </div>

                  <div style={{
                    marginTop: 8, padding: '12px 16px', borderRadius: 10,
                    background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.15)',
                    fontSize: 12, color: 'var(--text-dark-secondary)', display: 'flex', alignItems: 'center', gap: 8
                  }}>
                    <span>ℹ️</span>
                    Changing the language will update the entire interface immediately after saving. Currently active: <strong style={{ color: 'var(--primary-500)' }}>{currentLangObj?.flag} {currentLangObj?.label}</strong>
                  </div>
                </SettingsSection>
              </div>
            )}

            {/* ── Action Buttons ── */}
            <div style={{
              display: 'flex', gap: 12, justifyContent: 'flex-end',
              marginTop: 24, paddingTop: 20,
              borderTop: '1px solid rgba(255,255,255,0.05)'
            }}>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                disabled={saving}
                style={{
                  padding: '10px 22px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.04)', color: 'var(--text-dark-secondary)',
                  cursor: 'pointer', fontSize: 14, fontWeight: 500
                }}
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '10px 26px', borderRadius: 10, border: 'none',
                  background: saving ? 'rgba(59,130,246,0.5)' : 'linear-gradient(135deg, var(--primary-500), #7c3aed)',
                  color: 'white', cursor: saving ? 'not-allowed' : 'pointer',
                  fontSize: 14, fontWeight: 700,
                  boxShadow: '0 4px 16px rgba(59,130,246,0.3)',
                  transition: 'all 200ms',
                  display: 'flex', alignItems: 'center', gap: 8
                }}
              >
                {saving ? (
                  <><span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⟳</span> {t('saving')}</>
                ) : (
                  <><span>💾</span> {t('saveChanges')}</>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Tabs (Posts / Answers) ── */}
      <div className="feed-tabs" style={{ marginBottom: 20 }}>
        <button className={`tab ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>
          {t('posts')} ({posts.length})
        </button>
        <button className={`tab ${tab === 'answers' ? 'active' : ''}`} onClick={() => setTab('answers')}>
          {t('answers')} ({answers.length})
        </button>
      </div>

      {/* ── Posts list ── */}
      {tab === 'posts' && (
        posts.length === 0
          ? <div className="empty-state"><h3>{t('noPostsYet')}</h3></div>
          : posts.map(p => (
            <div key={p.id} className="post-card" onClick={() => window.location.href = `/posts/${p.id}`}>
              <h3 className="post-title" style={{ fontSize: 15 }}>{p.title}</h3>
              <div className="post-actions" style={{ marginTop: 10 }}>
                <span className="action-btn">c/{p.community?.slug}</span>
                <span className="action-btn">▲ {p.upvotes}</span>
                <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-dark-secondary)' }}>
                  {p.type === 'qa' ? t('qa') : t('discussion')}
                </span>
              </div>
            </div>
          ))
      )}

      {/* ── Answers list ── */}
      {tab === 'answers' && (
        answers.length === 0
          ? <div className="empty-state"><h3>{t('noAnswersYet')}</h3></div>
          : answers.map(a => (
            <div key={a.id} className="post-card" onClick={() => window.location.href = `/posts/${a.post_id}`}>
              {a.is_accepted && <span className="badge-answered" style={{ display: 'inline-block', marginBottom: 8 }}>{t('accepted')}</span>}
              <p style={{ fontSize: 14, color: 'var(--text-dark-secondary)' }}>{a.body.slice(0, 160)}…</p>
              <div className="post-actions" style={{ marginTop: 10 }}>
                <span className="action-btn">▲ {a.upvotes}</span>
                <span style={{ fontSize: 12, color: 'var(--text-dark-secondary)' }}>on: {a.post?.title?.slice(0, 60)}</span>
              </div>
            </div>
          ))
      )}
    </>
  );
}
