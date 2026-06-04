import { useState, useEffect } from 'react';
import { getPosts } from '../api/posts';
import PostCard from '../components/post/PostCard';

export default function Home() {
  const [posts,   setPosts]  = useState([]);
  const [sort,    setSort]   = useState('new');
  const [type,    setType]   = useState('');
  const [loading, setLoading]= useState(true);
  const [page,    setPage]   = useState(1);
  const [hasMore, setHasMore]= useState(false);

  useEffect(() => {
    setLoading(true);
    setPosts([]);
    loadPosts(1);
  }, [sort, type]);

  const loadPosts = async (pg) => {
    try {
      const res = await getPosts({ sort, type, page: pg });
      const d   = res.data;
      setPosts(prev => pg === 1 ? d.data : [...prev, ...d.data]);
      setHasMore(d.current_page < d.last_page);
      setPage(pg);
    } catch {}
    finally { setLoading(false); }
  };

  const sortOptions = [
    { key:'new', label:'🆕 New'  },
    { key:'hot', label:'🔥 Hot'  },
    { key:'top', label:'⭐ Top'  },
  ];
  const typeOptions = [
    { key:'',           label:'All'        },
    { key:'qa',         label:'❓ Q&A'     },
    { key:'discussion', label:'💬 Discuss' },
  ];

  return (
    <>
      <div className="feed-header">
        <div className="feed-tabs">
          {sortOptions.map(s => (
            <button key={s.key} className={`tab ${sort === s.key ? 'active' : ''}`}
              onClick={() => setSort(s.key)}>{s.label}
            </button>
          ))}
        </div>
        <div className="filter-tabs">
          {typeOptions.map(t => (
            <button key={t.key} className={`filter-btn ${type === t.key ? 'active' : ''}`}
              onClick={() => setType(t.key)}>{t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <div className="spinner" />}

      {!loading && posts.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No posts yet</h3>
          <p>Be the first to start a discussion!</p>
        </div>
      )}

      {posts.map(post => <PostCard key={post.id} post={post} />)}

      {hasMore && !loading && (
        <div style={{ textAlign:'center', marginTop:20 }}>
          <button className="btn btn-secondary" onClick={() => loadPosts(page + 1)}>
            Load more
          </button>
        </div>
      )}
    </>
  );
}
