import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getTags, getCommunities } from '../../api/index';
import { useTranslate } from '../../i18n/translations';

export default function RightSidebar() {
  const navigate = useNavigate();
  const { language } = useSelector(s => s.auth);
  const t = useTranslate(language);
  const [tags, setTags] = useState([]);
  const [communities, setCommunities] = useState([]);

  useEffect(() => {
    getTags().then(res => setTags(res.data.slice(0, 6))).catch(() => {});
    getCommunities().then(res => {
      // Laravel paginate returns array of objects in res.data.data
      setCommunities(res.data.data ? res.data.data.slice(0, 5) : []);
    }).catch(() => {});
  }, []);

  // Helper to format member counts nicely
  const formatMembers = (count) => {
    if (count >= 1000) {
      return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    }
    return count;
  };

  return (
    <aside className="right-sidebar">
      {/* Top Communities */}
      <div className="widget">
        <p className="widget-title">{t('topCommunities')}</p>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {communities.map(c => (
            <div
              key={c.slug}
              className="tag-item"
              onClick={() => navigate(`/c/${c.slug}`)}
              style={{ cursor:'pointer' }}
            >
              <span className="tag-name">{c.icon || '💬'} c/{c.name}</span>
              <span className="tag-count">{formatMembers(c.member_count || 0)} members</span>
            </div>
          ))}
          {communities.length === 0 && (
            <div style={{ color:'var(--neutral-400)', fontSize:13 }}>{t('noCommunities')}</div>
          )}
        </div>
      </div>

      {/* Popular Tags */}
      <div className="widget">
        <p className="widget-title">{t('popularTags')}</p>
        <div className="tag-list">
          {tags.map(tItem => (
            <div
              key={tItem.id}
              className="tag-item"
              onClick={() => navigate(`/?tag=${tItem.slug}`)}
            >
              <span className="tag-name">#{tItem.name}</span>
              <span className="tag-count">{tItem.post_count} posts</span>
            </div>
          ))}
          {tags.length === 0 && (
            <div style={{ color:'var(--neutral-400)', fontSize:13 }}>{t('noTags')}</div>
          )}
        </div>
      </div>

      {/* About widget */}
      <div className="widget">
        <p className="widget-title">{t('aboutTitle')}</p>
        <p style={{ fontSize:13, color:'var(--neutral-500)', lineHeight:1.7 }}>
          {t('aboutText')}
        </p>
        <div style={{ marginTop:12, display:'flex', gap:8, flexWrap:'wrap' }}>
          <span className="tag">{t('qa').replace('❓ ', '')}</span>
          <span className="tag">{t('discussion').replace('💬 ', '')}</span>
          <span className="tag">Communities</span>
        </div>
      </div>
    </aside>
  );
}
