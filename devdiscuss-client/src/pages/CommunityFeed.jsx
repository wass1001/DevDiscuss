import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getPosts }    from '../api/posts';
import { getCommunity, joinCommunity, leaveCommunity } from '../api/communities';
import PostCard from '../components/post/PostCard';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

export default function CommunityFeed() {
  const { slug } = useParams();
  const { isLoggedIn } = useSelector(s => s.auth);
  const [community, setCommunity] = useState(null);
  const [posts,  setPosts]  = useState([]);
  const [loading, setLoading]= useState(true);
  const [joined,  setJoined]= useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getCommunity(slug),
      getPosts({ community: slug }),
    ]).then(([cRes, pRes]) => {
      setCommunity(cRes.data);
      setJoined(cRes.data.is_joined ?? false);
      setPosts(pRes.data.data);
    }).finally(() => setLoading(false));
  }, [slug]);

  const handleJoin = async () => {
    if (!isLoggedIn) { toast.error('Login to join communities.'); return; }
    try {
      if (joined) {
        await leaveCommunity(slug);
        setJoined(false);
        setCommunity(c => ({ ...c, member_count: c.member_count - 1 }));
        toast.success('Left community.');
      } else {
        await joinCommunity(slug);
        setJoined(true);
        setCommunity(c => ({ ...c, member_count: c.member_count + 1 }));
        toast.success('Joined community!');
      }
    } catch { toast.error('Something went wrong.'); }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      {community && (
        <div className="card" style={{ marginBottom: 20, display:'flex', gap:16, alignItems:'center' }}>
          <span style={{ fontSize: 40 }}>{community.icon || '💬'}</span>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 22, fontWeight: 700 }}>c/{community.name}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{community.description}</p>
            <p style={{ fontSize: 13, color: 'var(--text-light)', marginTop: 4 }}>
              👥 {community.member_count?.toLocaleString()} members
            </p>
          </div>
          <button className={`btn ${joined ? 'btn-ghost' : 'btn-primary'}`} onClick={handleJoin}>
            {joined ? 'Leave' : 'Join'}
          </button>
        </div>
      )}

      {posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No posts yet in c/{slug}</h3>
          <p>Be the first to post here!</p>
        </div>
      ) : (
        posts.map(post => <PostCard key={post.id} post={post} />)
      )}
    </div>
  );
}
