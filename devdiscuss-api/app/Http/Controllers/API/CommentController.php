<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Notification;
use App\Models\Post;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    // POST /api/posts/{post}/comments
    public function store(Request $request, Post $post)
    {
        $data = $request->validate([
            'body'      => 'required|string|min:2',
            'parent_id' => 'nullable|exists:comments,id',
        ]);

        $depth = 0;
        if (! empty($data['parent_id'])) {
            $parent = Comment::findOrFail($data['parent_id']);
            $depth  = min($parent->depth + 1, 3); // max nesting depth = 3
        }

        $comment = Comment::create([
            'post_id'   => $post->id,
            'user_id'   => $request->user()->id,
            'parent_id' => $data['parent_id'] ?? null,
            'body'      => $data['body'],
            'depth'     => $depth,
        ]);

        $post->increment('comments_count');

        // Notify post author
        if ($post->user_id !== $request->user()->id) {
            Notification::create([
                'user_id'         => $post->user_id,
                'actor_id'        => $request->user()->id,
                'type'            => 'comment',
                'notifiable_id'   => $comment->id,
                'notifiable_type' => Comment::class,
                'message'         => $request->user()->username . ' commented on your post "' . $post->title . '"',
            ]);
        }

        return response()->json($comment->load('user', 'replies'), 201);
    }

    // DELETE /api/comments/{comment}
    public function destroy(Request $request, Comment $comment)
    {
        if ($comment->user_id !== $request->user()->id && ! $request->user()->is_moderator) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $comment->post->decrement('comments_count');
        $comment->delete();

        return response()->json(['message' => 'Comment deleted.']);
    }
}
