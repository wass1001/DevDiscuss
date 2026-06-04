<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\Tag;
use App\Models\Community;
use Illuminate\Http\Request;

class PostController extends Controller
{
    // GET /api/posts
    public function index(Request $request)
    {
        $query = Post::with(['user', 'community', 'tags'])
            ->withCount(['answers', 'comments']);

        // Filter by type: qa or discussion
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        // Filter by community slug
        if ($request->filled('community')) {
            $query->whereHas('community', fn($q) =>
                $q->where('slug', $request->community)
            );
        }

        // Filter by tag
        if ($request->filled('tag')) {
            $query->whereHas('tags', fn($q) =>
                $q->where('slug', $request->tag)
            );
        }

        // Sorting: hot (most votes), new (latest), top (all-time votes)
        match ($request->get('sort', 'new')) {
            'hot'  => $query->orderByRaw('(upvotes - downvotes) DESC')->orderByDesc('created_at'),
            'top'  => $query->orderByDesc('upvotes'),
            default => $query->orderByDesc('created_at'),
        };

        $posts = $query->paginate(15);

        // Attach current user's vote if logged in
        if ($request->user()) {
            $userId = $request->user()->id;
            $posts->getCollection()->transform(function ($post) use ($userId) {
                $post->user_vote = $post->userVote($userId);
                return $post;
            });
        }

        return response()->json($posts);
    }

    // POST /api/posts
    public function store(Request $request)
    {
        $data = $request->validate([
            'community_id' => 'required|exists:communities,id',
            'type'         => 'required|in:qa,discussion',
            'title'        => 'required|string|min:10|max:300',
            'body'         => 'required|string|min:20',
            'flair'        => 'nullable|string|max:50',
            'tags'         => 'nullable|array|max:5',
            'tags.*'       => 'string|max:30',
        ]);

        $post = Post::create([
            'user_id'      => $request->user()->id,
            'community_id' => $data['community_id'],
            'type'         => $data['type'],
            'title'        => $data['title'],
            'body'         => $data['body'],
            'flair'        => $data['flair'] ?? null,
        ]);

        // Handle tags (create if not exists)
        if (! empty($data['tags'])) {
            $tagIds = [];
            foreach ($data['tags'] as $tagName) {
                $slug = strtolower(preg_replace('/\s+/', '-', $tagName));
                $tag  = Tag::firstOrCreate(
                    ['slug' => $slug],
                    ['name' => $tagName, 'slug' => $slug]
                );
                $tagIds[] = $tag->id;
                $tag->increment('post_count');
            }
            $post->tags()->sync($tagIds);
        }

        // Increment member's community post count is handled via community feed

        return response()->json($post->load('user', 'community', 'tags'), 201);
    }

    // GET /api/posts/{post}
    public function show(Request $request, Post $post)
    {
        $post->increment('views');

        $post->load([
            'user',
            'community',
            'tags',
            'answers.user',
            'answers.votes',
            'comments.user',
            'comments.replies.user',
        ]);

        if ($request->user()) {
            $post->user_vote = $post->userVote($request->user()->id);
        }

        return response()->json($post);
    }

    // PUT /api/posts/{post}
    public function update(Request $request, Post $post)
    {
        if ($post->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $data = $request->validate([
            'title' => 'sometimes|string|min:10|max:300',
            'body'  => 'sometimes|string|min:20',
            'flair' => 'nullable|string|max:50',
        ]);

        $post->update($data);
        return response()->json($post->load('user', 'community', 'tags'));
    }

    // DELETE /api/posts/{post}
    public function destroy(Request $request, Post $post)
    {
        if ($post->user_id !== $request->user()->id && ! $request->user()->is_moderator) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $post->delete();
        return response()->json(['message' => 'Post deleted.']);
    }
}
