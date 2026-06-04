import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchAll } from '../api/index';
import PostCard from '../components/post/PostCard';

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    searchAll(q).then(res => setResults(res.data)).finally(() => setLoading(false));
  }, [q]);

  if (!q) return <div className="empty-state"><h3>Enter a search term above</h3></div>;
  if (loading) return <div className="spinner" />;
  if (!results) return null;
  const total = results.posts.length + results.communities.length + results.users.length;

  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:700, marginBottom:16 }}>
        Results for "<span style={{ color:'var(--primary)' }}>{q}</span>" — {total} found
      </h2>
      {results.posts.length > 0 && (
        <section style={{ marginBottom:24 }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:10, color:'var(--text-muted)' }}>📝 Posts</h3>
          {results.posts.map(p => <PostCard key={p.id} post={p} />)}
        </section>
      )}
      {results.communities.length > 0 && (
        <section style={{ marginBottom:24 }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:10, color:'var(--text-muted)' }}>🌐 Communities</h3>
          {results.communities.map(c => (
            <a key={c.id} href={`/c/${c.slug}`} className="card" style={{ display:'block', marginBottom:8 }}>
              <strong>{c.icon} c/{c.name}</strong>
              <p style={{ color:'var(--text-muted)', fontSize:13, marginTop:4 }}>{c.description}</p>
            </a>
          ))}
        </section>
      )}
      {results.users.length > 0 && (
        <section>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:10, color:'var(--text-muted)' }}>👤 Users</h3>
          {results.users.map(u => (
            <a key={u.id} href={`/u/${u.username}`} className="card" style={{ display:'flex', gap:12, marginBottom:8, alignItems:'center' }}>
              <div className="avatar">{u.username[0].toUpperCase()}</div>
              <div><strong>@{u.username}</strong><p style={{ color:'var(--text-muted)', fontSize:13 }}>⭐ {u.reputation}</p></div>
            </a>
          ))}
        </section>
      )}
      {total === 0 && <div className="empty-state"><div className="empty-icon">🔍</div><h3>No results for "{q}"</h3></div>}
    </div>
  );
}
