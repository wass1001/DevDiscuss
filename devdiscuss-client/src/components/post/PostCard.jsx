import { Link } from 'react-router-dom';
import VoteButtons from './VoteButtons';

export default function PostCard({ post }) {
  const isQA = post.type === 'qa';

  return (
    <div className="post-card" onClick={() => window.location.href = `/posts/${post.id}`}>
      {/* Author row */}
      <div className="post-header">
        <div className="post-avatar">
          {post.user?.username?.[0]?.toUpperCase() || 'U'}
        </div>
        <div className="post-meta">
          <div className="post-author">{post.user?.username}</div>
          <div className="post-time">
            <span className="post-community">c/{post.community?.slug}</span>
            {' · '}{timeAgo(post.created_at)}
          </div>
        </div>
        {isQA && post.is_answered && (
          <span className="badge-answered">✅ Answered</span>
        )}
        {post.flair && (
          <span className="flair-badge">{post.flair}</span>
        )}
      </div>

      {/* Title & excerpt */}
      <h2 className="post-title">{post.title}</h2>
      <p className="post-excerpt">{stripMarkdown(post.body)}</p>

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div className="post-tags">
          {post.tags.map(t => (
            <span key={t.id} className="tag" onClick={e => { e.stopPropagation(); }}>
              #{t.name}
            </span>
          ))}
        </div>
      )}

      {/* Actions row */}
      <div className="post-actions" onClick={e => e.stopPropagation()}>
        <VoteButtons
          targetId={post.id}
          targetType="post"
          upvotes={post.upvotes}
          downvotes={post.downvotes}
          userVote={post.user_vote ?? null}
          compact
        />
        <button className="action-btn">
          💬 {isQA
            ? `${post.answers_count ?? 0} answers`
            : `${post.comments_count ?? 0} comments`}
        </button>
        <button className="action-btn">
          👁 {post.views ?? 0}
        </button>
        <span style={{ marginLeft:'auto', fontSize:11, color:'var(--neutral-400)' }}>
          {isQA ? '❓ Q&A' : '💬 Discussion'}
        </span>
      </div>
    </div>
  );
}

function stripMarkdown(text = '') {
  return text.replace(/```[\s\S]*?```/g, '[code]').replace(/[#*`_~>]/g, '').slice(0, 200);
}

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60)    return `${Math.floor(diff)}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
