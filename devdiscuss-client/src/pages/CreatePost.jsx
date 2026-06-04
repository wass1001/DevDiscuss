import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { createPost } from '../api/posts';
import { getCommunities } from '../api/communities';
import toast from 'react-hot-toast';

export default function CreatePost() {
  const navigate = useNavigate();
  const { isLoggedIn } = useSelector(s => s.auth);
  const [communities, setCommunities] = useState([]);
  const [form, setForm] = useState({
    type: 'qa', community_id: '', title: '', body: '', flair: '', tags: '',
  });
  const [errors, setErrors]   = useState({});
  const [submitting, setSub]  = useState(false);

  useEffect(() => {
    if (!isLoggedIn) { navigate('/login'); return; }
    getCommunities().then(res => setCommunities(res.data.data));
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSub(true);
    try {
      const payload = {
        type: form.type,
        community_id: parseInt(form.community_id),
        title: form.title,
        body: form.body,
        flair: form.type === 'discussion' ? form.flair : undefined,
        tags: form.type === 'qa' && form.tags
          ? form.tags.split(',').map(t => t.trim()).filter(Boolean)
          : undefined,
      };
      const res = await createPost(payload);
      toast.success('Post created!');
      navigate(`/posts/${res.data.id}`);
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      else toast.error(err.response?.data?.message || 'Failed to create post.');
    } finally { setSub(false); }
  };

  const flairOptions = ['Showcase','Debate','Help','Tutorial','Discussion','Announcement'];

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div className="card" style={{ padding: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Create a Post</h1>

        {/* Type toggle */}
        <div className="form-group">
          <label className="form-label">Post Type</label>
          <div style={{ display:'flex', gap:8 }}>
            {[['qa','❓ Q&A'],['discussion','💬 Discussion']].map(([val, label]) => (
              <button key={val} type="button"
                className={`btn ${form.type===val ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => set('type', val)}>
                {label}
              </button>
            ))}
          </div>
          <p style={{ color:'var(--text-muted)', fontSize:13, marginTop:6 }}>
            {form.type === 'qa'
              ? 'Ask a technical question. Add tags and code snippets.'
              : 'Start a discussion. Add a flair to categorise it.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Community */}
          <div className="form-group">
            <label className="form-label">Community *</label>
            <select className="form-select" value={form.community_id}
              onChange={e => set('community_id', e.target.value)} required>
              <option value="">Select a community…</option>
              {communities.map(c => (
                <option key={c.id} value={c.id}>{c.icon} c/{c.name}</option>
              ))}
            </select>
            {errors.community_id && <p className="form-error">{errors.community_id[0]}</p>}
          </div>

          {/* Title */}
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" type="text"
              placeholder={form.type === 'qa' ? 'How do I…?' : 'What do you think about…?'}
              value={form.title} onChange={e => set('title', e.target.value)} required />
            {errors.title && <p className="form-error">{errors.title[0]}</p>}
          </div>

          {/* Body */}
          <div className="form-group">
            <label className="form-label">
              {form.type === 'qa' ? 'Question Details *' : 'Content *'}
            </label>
            <textarea className="form-textarea" rows={8}
              placeholder={form.type === 'qa'
                ? 'Describe your problem in detail. Include what you tried and any error messages.\n\nUse ```code``` for code blocks.'
                : 'Share your thoughts…'}
              value={form.body} onChange={e => set('body', e.target.value)} required />
            {errors.body && <p className="form-error">{errors.body[0]}</p>}
          </div>

          {/* Q&A: Tags */}
          {form.type === 'qa' && (
            <div className="form-group">
              <label className="form-label">Tags (comma-separated, max 5)</label>
              <input className="form-input" type="text"
                placeholder="e.g. javascript, react, laravel"
                value={form.tags} onChange={e => set('tags', e.target.value)} />
              <p style={{ color:'var(--text-muted)', fontSize:12, marginTop:4 }}>
                Preview: {form.tags.split(',').filter(t=>t.trim()).map((t,i) =>
                  <span key={i} className="tag-pill" style={{ marginLeft:4 }}>#{t.trim()}</span>)}
              </p>
            </div>
          )}

          {/* Discussion: Flair */}
          {form.type === 'discussion' && (
            <div className="form-group">
              <label className="form-label">Flair</label>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {flairOptions.map(f => (
                  <button key={f} type="button"
                    className={`btn btn-sm ${form.flair===f ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => set('flair', form.flair===f ? '' : f)}>
                    {f}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display:'flex', gap:12, marginTop:8 }}>
            <button className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Publishing…' : '🚀 Publish Post'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
