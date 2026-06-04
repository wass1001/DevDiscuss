<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Answer;
use App\Models\Comment;
use App\Models\Notification;
use App\Models\Post;
use App\Models\Vote;
use Illuminate\Http\Request;

class VoteController extends Controller
{
    // POST /api/vote
    public function vote(Request $request)
    {
        $data = $request->validate([
            'votable_id'   => 'required|integer',
            'votable_type' => 'required|in:post,answer,comment',
            'value'        => 'required|in:1,-1',
        ]);

        // Map string type to model class
        $modelMap = [
            'post'    => Post::class,
            'answer'  => Answer::class,
            'comment' => Comment::class,
        ];

        $modelClass = $modelMap[$data['votable_type']];
        $target     = $modelClass::findOrFail($data['votable_id']);
        $userId     = $request->user()->id;
        $value      = (int) $data['value'];

        // Check existing vote
        $existing = Vote::where([
            'user_id'      => $userId,
            'votable_id'   => $target->id,
            'votable_type' => $modelClass,
        ])->first();

        if ($existing) {
            if ($existing->value === $value) {
                // Same vote = toggle off (remove vote)
                $this->adjustCounts($target, -$existing->value);
                $this->adjustReputation($target, $userId, -$existing->value, $data['votable_type']);
                $existing->delete();
                return response()->json(['user_vote' => null, 'upvotes' => $target->fresh()->upvotes, 'downvotes' => $target->fresh()->downvotes]);
            } else {
                // Different vote = change vote
                $this->adjustCounts($target, -$existing->value);
                $this->adjustCounts($target, $value);
                $this->adjustReputation($target, $userId, $value, $data['votable_type']);
                $existing->update(['value' => $value]);
            }
        } else {
            // New vote
            Vote::create([
                'user_id'      => $userId,
                'votable_id'   => $target->id,
                'votable_type' => $modelClass,
                'value'        => $value,
            ]);
            $this->adjustCounts($target, $value);
            $this->adjustReputation($target, $userId, $value, $data['votable_type']);

            // Notify author on upvote
            if ($value === 1 && $target->user_id !== $userId) {
                Notification::create([
                    'user_id'         => $target->user_id,
                    'actor_id'        => $userId,
                    'type'            => 'vote',
                    'notifiable_id'   => $target->id,
                    'notifiable_type' => $modelClass,
                    'message'         => 'Someone upvoted your ' . $data['votable_type'],
                ]);
            }
        }

        $target->refresh();
        return response()->json([
            'user_vote' => $value,
            'upvotes'   => $target->upvotes,
            'downvotes' => $target->downvotes,
        ]);
    }

    private function adjustCounts($target, int $value): void
    {
        if ($value === 1) {
            $target->increment('upvotes');
        } else {
            $target->increment('downvotes');
        }
    }

    private function adjustReputation($target, int $voterId, int $value, string $type): void
    {
        // Only posts and answers affect reputation
        if (! in_array($type, ['post', 'answer'])) return;
        if (! isset($target->user_id) || $target->user_id === $voterId) return;

        $change = ($type === 'answer') ? ($value === 1 ? 10 : -2) : ($value === 1 ? 5 : -1);
        $target->user()->increment('reputation', $change);
    }
}
