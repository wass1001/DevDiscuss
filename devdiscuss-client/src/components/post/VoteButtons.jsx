import { useState } from 'react';
import { castVote } from '../../api/index';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function VoteButtons({ targetId, targetType, upvotes = 0, downvotes = 0, userVote = null, compact = false }) {
  const { isLoggedIn } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const [myVote, setMyVote] = useState(userVote);
  const [up,   setUp]   = useState(upvotes);
  const [down, setDown] = useState(downvotes);

  const handleVote = async (value) => {
    if (!isLoggedIn) { navigate('/login'); return; }
    const prev = myVote;
    // Optimistic update
    if (prev === value) {
      value === 1 ? setUp(u => u - 1) : setDown(d => d - 1);
      setMyVote(null);
    } else {
      if (prev === 1)  setUp(u => u - 1);
      if (prev === -1) setDown(d => d - 1);
      value === 1 ? setUp(u => u + 1) : setDown(d => d + 1);
      setMyVote(value);
    }
    try {
      await castVote({ votable_id: targetId, votable_type: targetType, value });
    } catch {
      setMyVote(prev); setUp(upvotes); setDown(downvotes);
      toast.error('Vote failed. Please try again.');
    }
  };

  const score = up - down;

  if (compact) {
    // Inline row style for post cards
    return (
      <>
        <button
          className={`action-btn ${myVote === 1 ? 'voted' : ''}`}
          onClick={() => handleVote(1)}
        >
          ▲ {up}
        </button>
        <button
          className={`action-btn ${myVote === -1 ? 'voted' : ''}`}
          onClick={() => handleVote(-1)}
          style={{ color: myVote === -1 ? 'var(--error-500)' : undefined }}
        >
          ▼ {down}
        </button>
      </>
    );
  }

  // Full column style for post detail
  return (
    <div className="vote-section">
      <button
        className={`vote-btn up ${myVote === 1 ? 'active' : ''}`}
        onClick={() => handleVote(1)}
        title="Upvote"
      >▲</button>
      <span className="vote-count">{score}</span>
      <button
        className={`vote-btn down ${myVote === -1 ? 'active' : ''}`}
        onClick={() => handleVote(-1)}
        title="Downvote"
      >▼</button>
    </div>
  );
}
