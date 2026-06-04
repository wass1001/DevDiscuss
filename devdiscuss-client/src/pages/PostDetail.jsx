import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getPost } from '../api/posts';
import { submitAnswer, acceptAnswer, submitComment } from '../api/index';
import VoteButtons from '../components/post/VoteButtons';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

export default function PostDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, user } = useSelector(s => s.auth);
  const [post,     setPost]    = useState(null);
  const [loading,  setLoading] = useState(true);
  const [answerBody,  setAB]   = useState('');
  const [commentBody, setCB]   = useState('');
  const [submitting,  setSub]  = useState(false);

  useEffect(() => {
    getPost(id).then(res => setPost(res.data)).finally(() => setLoading(false));
  }, [id]);

  const submitAns = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) { navigate('/login'); return; }
    setSub(true);
    try {
      const res = await submitAnswer(id, { body: answerBody });
      setPost(p => ({ ...p, answers: [...(p.answers || []), res.data], answers_count: (p.answers_count||0) + 1 }));
      setAB('');
      toast.success('Answer posted!');
    } catch { toast.error('Failed to post answer.'); }
    finally { setSub(false); }
  };

  const handleAccept = async (answerId) => {
    try {
      await acceptAnswer(answerId);
      setPost(p => ({
        ...p,
        accepted_answer_id: p.accepted_answer_id === answerId ? null : answerId,
        is_answered: p.accepted_answer_id !== answerId,
        answers: (p.answers || []).map(a => ({
          ...a, is_accepted: a.id === answerId ? !a.is_accepted : false
        })),
      }));
    } catch { toast.error('Failed.'); }
  };

  const submitCmt = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) { navigate('/login'); return; }
    setSub(true);
    try {
      const res = await submitComment(id, { body: commentBody });
      setPost(p => ({ ...p, comments: [...(p.comments || []), res.data], comments_count: (p.comments_count||0) + 1 }));
      setCB('');
      toast.success('Comment posted!');
    } catch { toast.error('Failed to post comment.'); }
    finally { setSub(false); }
  };

  if (loading) return <div className="spinner" />;
  if (!post)   return <div className="empty-state"><div className="empty-icon">😕</div><h3>Post not found</h3></div>;

  const isAuthor = user?.id === post.user_id;
  const isQA     = post.type === 'qa';

  return (
    <>
      {/* Question / Post Detail */}
      <div className="question-detail">
        <div className="question-header">
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:12 }}>
            <span className="post-community">c/{post.community?.slug}</span>
            {post.flair && <span className="flair-badge">{post.flair}</span>}
            {post.is_answered && <span style={{ padding:'4px 10px', background:'var(--success-100)', color:'var(--success-600)', borderRadius:12, fontSize:12, fontWeight:500 }}>✅ Answered</span>}
          </div>
          <h1 className="question-title">{post.title}</h1>

          {post.tags?.length > 0 && (
            <div className="post-tags" style={{ marginBottom:16 }}>
              {post.tags.map(t => <span key={t.id} className="tag">#{t.name}</span>)}
            </div>
          )}

          <div style={{ fontSize:13, color:'var(--neutral-500)', marginBottom:16 }}>
            by <strong>{post.user?.username}</strong> · {new Date(post.created_at).toLocaleDateString()} · 👁 {post.views} views
          </div>
        </div>

        <div className="content-wrapper">
          <VoteButtons
            targetId={post.id} targetType="post"
            upvotes={post.upvotes} downvotes={post.downvotes} userVote={post.user_vote}
          />
          <div className="content-main">
            <div className="question-body">
              <ReactMarkdown
                components={{
                  code: ({ inline, children }) =>
                    inline
                      ? <code style={{ background:'var(--neutral-100)', padding:'2px 6px', borderRadius:4, fontSize:13 }}>{children}</code>
                      : <div className="code-block"><code>{children}</code></div>
                }}
              >{post.body}</ReactMarkdown>
            </div>
          </div>
        </div>
      </div>

      {/* Q&A: Answers */}
      {isQA && (
        <div className="answers-section">
          <h2 className="section-title">
            {post.answers_count ?? 0} Answer{post.answers_count !== 1 ? 's' : ''}
          </h2>

          {(post.answers || []).map(answer => (
            <div key={answer.id} className={`answer-card ${answer.is_accepted ? 'accepted' : ''}`}>
              {answer.is_accepted && <span className="accepted-badge-tag">✅ Accepted Answer</span>}
              <div className="content-wrapper">
                <VoteButtons
                  targetId={answer.id} targetType="answer"
                  upvotes={answer.upvotes} downvotes={answer.downvotes}
                />
                <div className="content-main">
                  <div className="answer-content">
                    <ReactMarkdown>{answer.body}</ReactMarkdown>
                  </div>
                  <div style={{ marginTop:16, display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
                    <div className="post-avatar" style={{ width:28, height:28, fontSize:12 }}>
                      {answer.user?.username?.[0]?.toUpperCase()}
                    </div>
                    <span style={{ fontSize:13, color:'var(--neutral-600)' }}>
                      <strong>{answer.user?.username}</strong>
                    </span>
                    {isAuthor && (
                      <button
                        className="btn btn-sm"
                        style={{
                          background: answer.is_accepted ? 'var(--success-500)' : 'transparent',
                          color: answer.is_accepted ? 'white' : 'var(--success-600)',
                          border: '1px solid var(--success-500)',
                        }}
                        onClick={() => handleAccept(answer.id)}
                      >
                        {answer.is_accepted ? '✅ Accepted' : 'Accept Answer'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Answer form */}
          <div style={{ marginTop:32 }}>
            <h3 className="section-title" style={{ fontSize:20 }}>Your Answer</h3>
            <form onSubmit={submitAns}>
              <textarea className="form-input" rows={7}
                placeholder="Write your answer with Markdown. Include code examples if helpful."
                value={answerBody} onChange={e => setAB(e.target.value)} required
                style={{ marginBottom:12 }}
              />
              <button className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Posting…' : 'Post Answer'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Discussion: Comments */}
      {!isQA && (
        <div className="answers-section">
          <h2 className="section-title">
            {post.comments_count ?? 0} Comment{post.comments_count !== 1 ? 's' : ''}
          </h2>

          <div className="comments">
            {(post.comments || []).map(c => (
              <CommentItem key={c.id} comment={c} depth={0} />
            ))}
          </div>

          <form onSubmit={submitCmt} style={{ marginTop:20 }}>
            <textarea className="form-input" rows={4} placeholder="Add a comment…"
              value={commentBody} onChange={e => setCB(e.target.value)} required
              style={{ marginBottom:10 }}
            />
            <button className="btn btn-primary btn-sm" disabled={submitting}>
              {submitting ? 'Posting…' : 'Post Comment'}
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function CommentItem({ comment, depth }) {
  return (
    <div className={`comment ${depth > 0 ? 'nested' : ''}`}>
      <div className="comment-author">{comment.user?.username}</div>
      <div className="comment-text">{comment.body}</div>
      <div className="comment-actions">
        <button className="comment-btn">👍 {comment.upvotes}</button>
        <button className="comment-btn">Reply</button>
      </div>
      {(comment.replies || []).map(r => (
        <CommentItem key={r.id} comment={r} depth={depth + 1} />
      ))}
    </div>
  );
}
