import React, { useState, useEffect } from 'react';
import { MessageSquare, HelpCircle, TrendingUp, Clock, Tag, User, ThumbsUp, ThumbsDown, Award, Search, Plus, Filter, CheckCircle } from 'lucide-react';

const DevDiscuss = () => {
  const [view, setView] = useState('home');
  const [postType, setPostType] = useState('all');
  const [sortBy, setSortBy] = useState('hot');
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUser, setCurrentUser] = useState({ id: 1, name: 'DevUser', reputation: 156, karma: 842 });

  const [posts, setPosts] = useState([
    {
      id: 1,
      type: 'question',
      community: 'webdev',
      title: 'How to handle JWT authentication in React?',
      content: 'I\'m building a React app and need to implement JWT authentication. Should I store tokens in localStorage or cookies?',
      author: 'JohnDev',
      authorRep: 234,
      tags: ['react', 'jwt', 'authentication'],
      votes: 23,
      answers: 5,
      views: 342,
      timestamp: new Date(Date.now() - 7200000),
      acceptedAnswer: null
    },
    {
      id: 2,
      type: 'discussion',
      community: 'programming',
      title: 'What are your thoughts on the new React 19 features?',
      content: 'React 19 introduced some interesting changes. What features are you most excited about?',
      author: 'SarahCode',
      authorKarma: 1203,
      flair: 'Debate',
      tags: ['react', 'discussion'],
      votes: 156,
      comments: 42,
      timestamp: new Date(Date.now() - 3600000)
    },
    {
      id: 3,
      type: 'question',
      community: 'python',
      title: 'Python async/await vs threading for I/O operations',
      content: 'When should I use async/await versus threading for handling multiple I/O operations in Python?',
      author: 'PyMaster',
      authorRep: 567,
      tags: ['python', 'async', 'concurrency'],
      votes: 45,
      answers: 8,
      views: 521,
      timestamp: new Date(Date.now() - 10800000),
      acceptedAnswer: 2
    },
    {
      id: 4,
      type: 'discussion',
      community: 'webdev',
      title: 'Showcase: Built my first full-stack app!',
      content: 'Just finished my portfolio site using Next.js and PostgreSQL. Would love feedback!',
      author: 'NewbieDev',
      authorKarma: 89,
      flair: 'Showcase',
      tags: ['showcase', 'nextjs', 'portfolio'],
      votes: 78,
      comments: 15,
      timestamp: new Date(Date.now() - 1800000)
    }
  ]);

  const [answers, setAnswers] = useState([
    {
      id: 1,
      postId: 1,
      content: 'For security reasons, I recommend storing JWTs in httpOnly cookies rather than localStorage. localStorage is vulnerable to XSS attacks.',
      author: 'SecurityPro',
      authorRep: 892,
      votes: 18,
      timestamp: new Date(Date.now() - 5400000),
      isAccepted: false
    },
    {
      id: 2,
      postId: 3,
      content: 'Use async/await for I/O-bound operations. It\'s more efficient than threading because it doesn\'t create multiple threads. Threading is better for CPU-bound tasks.',
      author: 'AsyncExpert',
      authorRep: 1234,
      votes: 32,
      timestamp: new Date(Date.now() - 9000000),
      isAccepted: true
    }
  ]);

  const communities = [
    { id: 'webdev', name: 'Web Development', members: 45230, icon: '🌐' },
    { id: 'python', name: 'Python', members: 67891, icon: '🐍' },
    { id: 'javascript', name: 'JavaScript', members: 89432, icon: '⚡' },
    { id: 'programming', name: 'General Programming', members: 123456, icon: '💻' },
    { id: 'datascience', name: 'Data Science', members: 34567, icon: '📊' }
  ];

  const handleVote = (postId, direction) => {
    setPosts(posts.map(p => {
      if (p.id === postId) {
        return { ...p, votes: p.votes + (direction === 'up' ? 1 : -1) };
      }
      return p;
    }));
  };

  const handleAnswerVote = (answerId, direction) => {
    setAnswers(answers.map(a => {
      if (a.id === answerId) {
        return { ...a, votes: a.votes + (direction === 'up' ? 1 : -1) };
      }
      return a;
    }));
  };

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const filteredPosts = posts.filter(post => {
    if (postType !== 'all' && post.type !== postType) return false;
    if (selectedCommunity && post.community !== selectedCommunity) return false;
    if (searchQuery && !post.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const PostCard = ({ post }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:border-blue-300 transition-colors cursor-pointer"
         onClick={() => { setSelectedPost(post); setView('post'); }}>
      <div className="flex gap-4">
        <div className="flex flex-col items-center gap-2 w-12">
          <button onClick={(e) => { e.stopPropagation(); handleVote(post.id, 'up'); }} 
                  className="p-1 hover:bg-blue-50 rounded">
            <ThumbsUp className="w-5 h-5 text-gray-600" />
          </button>
          <span className="font-semibold text-lg">{post.votes}</span>
          <button onClick={(e) => { e.stopPropagation(); handleVote(post.id, 'down'); }} 
                  className="p-1 hover:bg-red-50 rounded">
            <ThumbsDown className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-blue-600">r/{post.community}</span>
            {post.flair && (
              <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
                {post.flair}
              </span>
            )}
            {post.type === 'question' ? (
              <HelpCircle className="w-4 h-4 text-orange-500" />
            ) : (
              <MessageSquare className="w-4 h-4 text-green-500" />
            )}
          </div>

          <h3 className="text-lg font-semibold mb-2 text-gray-900">{post.title}</h3>
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{post.content}</p>

          <div className="flex flex-wrap gap-2 mb-3">
            {post.tags.map(tag => (
              <span key={tag} className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                #{tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <User className="w-4 h-4" />
              {post.author} ({post.type === 'question' ? `${post.authorRep} rep` : `${post.authorKarma} karma`})
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {formatTimeAgo(post.timestamp)}
            </span>
            {post.type === 'question' ? (
              <>
                <span>{post.answers} answers</span>
                <span>{post.views} views</span>
                {post.acceptedAnswer && (
                  <span className="flex items-center gap-1 text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    Solved
                  </span>
                )}
              </>
            ) : (
              <span>{post.comments} comments</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const PostDetail = ({ post }) => {
    const postAnswers = answers.filter(a => a.postId === post.id);
    
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={() => { setView('home'); setSelectedPost(null); }}
                className="mb-4 text-blue-600 hover:underline">
          ← Back to feed
        </button>

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm font-semibold text-blue-600">r/{post.community}</span>
            {post.flair && (
              <span className="text-sm px-2 py-1 bg-purple-100 text-purple-700 rounded-full">
                {post.flair}
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold mb-4 text-gray-900">{post.title}</h1>
          
          <div className="flex gap-4 mb-4">
            <div className="flex flex-col items-center gap-2">
              <button onClick={() => handleVote(post.id, 'up')} 
                      className="p-2 hover:bg-blue-50 rounded">
                <ThumbsUp className="w-6 h-6 text-gray-600" />
              </button>
              <span className="font-bold text-xl">{post.votes}</span>
              <button onClick={() => handleVote(post.id, 'down')} 
                      className="p-2 hover:bg-red-50 rounded">
                <ThumbsDown className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="flex-1">
              <p className="text-gray-700 mb-4 whitespace-pre-wrap">{post.content}</p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-500 pt-3 border-t">
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {post.author}
                </span>
                <span>{formatTimeAgo(post.timestamp)}</span>
              </div>
            </div>
          </div>
        </div>

        {post.type === 'question' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold mb-4">{postAnswers.length} Answers</h2>
            
            {postAnswers.map(answer => (
              <div key={answer.id} className={`border-l-4 pl-4 mb-4 ${answer.isAccepted ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
                <div className="flex gap-4">
                  <div className="flex flex-col items-center gap-2">
                    <button onClick={() => handleAnswerVote(answer.id, 'up')} 
                            className="p-1 hover:bg-blue-50 rounded">
                      <ThumbsUp className="w-5 h-5 text-gray-600" />
                    </button>
                    <span className="font-semibold">{answer.votes}</span>
                    <button onClick={() => handleAnswerVote(answer.id, 'down')} 
                            className="p-1 hover:bg-red-50 rounded">
                      <ThumbsDown className="w-5 h-5 text-gray-600" />
                    </button>
                    {answer.isAccepted && (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="text-gray-700 mb-3">{answer.content}</p>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {answer.author} ({answer.authorRep} rep)
                      </span>
                      <span>{formatTimeAgo(answer.timestamp)}</span>
                      {answer.isAccepted && (
                        <span className="text-green-600 font-semibold">✓ Accepted Answer</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="mt-6 pt-4 border-t">
              <textarea 
                className="w-full p-3 border rounded-lg mb-2"
                rows="4"
                placeholder="Write your answer..."
              />
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Post Answer
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-blue-600">DevDiscuss</h1>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg w-96"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowNewPost(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                <Plus className="w-4 h-4" />
                New Post
              </button>
              <div className="flex items-center gap-2 text-sm">
                <Award className="w-5 h-5 text-yellow-500" />
                <span className="font-semibold">{currentUser.reputation} rep</span>
                <span className="text-gray-300">|</span>
                <span className="font-semibold">{currentUser.karma} karma</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {view === 'home' ? (
          <div className="grid grid-cols-12 gap-6">
            <aside className="col-span-3">
              <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                <h3 className="font-bold mb-3">Communities</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCommunity(null)}
                    className={`w-full text-left px-3 py-2 rounded-lg ${!selectedCommunity ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50'}`}>
                    All Communities
                  </button>
                  {communities.map(comm => (
                    <button
                      key={comm.id}
                      onClick={() => setSelectedCommunity(comm.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg ${selectedCommunity === comm.id ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50'}`}>
                      <div className="flex items-center gap-2">
                        <span>{comm.icon}</span>
                        <div className="flex-1">
                          <div className="font-semibold text-sm">r/{comm.id}</div>
                          <div className="text-xs text-gray-500">{comm.members.toLocaleString()} members</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="font-bold mb-3">Filter by Type</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setPostType('all')}
                    className={`w-full text-left px-3 py-2 rounded-lg ${postType === 'all' ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50'}`}>
                    All Posts
                  </button>
                  <button
                    onClick={() => setPostType('question')}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 ${postType === 'question' ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50'}`}>
                    <HelpCircle className="w-4 h-4" />
                    Questions
                  </button>
                  <button
                    onClick={() => setPostType('discussion')}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 ${postType === 'discussion' ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50'}`}>
                    <MessageSquare className="w-4 h-4" />
                    Discussions
                  </button>
                </div>
              </div>
            </aside>

            <main className="col-span-9">
              <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => setSortBy('hot')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg ${sortBy === 'hot' ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}>
                    <TrendingUp className="w-4 h-4" />
                    Hot
                  </button>
                  <button
                    onClick={() => setSortBy('new')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg ${sortBy === 'new' ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}>
                    <Clock className="w-4 h-4" />
                    New
                  </button>
                  <button
                    onClick={() => setSortBy('top')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg ${sortBy === 'top' ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}>
                    <Award className="w-4 h-4" />
                    Top
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {filteredPosts.map(post => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            </main>
          </div>
        ) : (
          <PostDetail post={selectedPost} />
        )}
      </div>
    </div>
  );
};

export default DevDiscuss;