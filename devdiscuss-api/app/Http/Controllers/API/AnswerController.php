<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Answer;
use App\Models\Notification;
use App\Models\Post;
use Illuminate\Http\Request;

class AnswerController extends Controller
{
    // POST /api/posts/{post}/answers
    public function store(Request $request, Post $post)
    {
        if ($post->type !== 'qa') {
            return response()->json(['message' => 'Only Q&A posts accept answers.'], 422);
        }

        $data = $request->validate([
            'body' => 'required|string|min:10',
        ]);

        $answer = Answer::create([
            'post_id' => $post->id,
            'user_id' => $request->user()->id,
            'body'    => $data['body'],
        ]);

        $post->increment('answers_count');

        // Notify post author (if not answering own post)
        if ($post->user_id !== $request->user()->id) {
            Notification::create([
                'user_id'         => $post->user_id,
                'actor_id'        => $request->user()->id,
                'type'            => 'new_answer',
                'notifiable_id'   => $answer->id,
                'notifiable_type' => Answer::class,
                'message'         => $request->user()->username . ' answered your question "' . $post->title . '"',
            ]);
        }

        return response()->json($answer->load('user'), 201);
    }

    // POST /api/answers/{answer}/accept
    public function accept(Request $request, Answer $answer)
    {
        $post = $answer->post;

        if ($post->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Only the post author can accept answers.'], 403);
        }

        // Unaccept previous answer if any
        if ($post->accepted_answer_id) {
            Answer::where('id', $post->accepted_answer_id)->update(['is_accepted' => false]);
        }

        // Toggle: if same answer, unaccept it
        if ($post->accepted_answer_id === $answer->id) {
            $post->update(['accepted_answer_id' => null, 'is_answered' => false]);
            $answer->update(['is_accepted' => false]);
        } else {
            $answer->update(['is_accepted' => true]);
            $post->update(['accepted_answer_id' => $answer->id, 'is_answered' => true]);

            // +15 reputation to answer author
            $answer->user()->increment('reputation', 15);

            // Notify answer author
            if ($answer->user_id !== $request->user()->id) {
                Notification::create([
                    'user_id'         => $answer->user_id,
                    'actor_id'        => $request->user()->id,
                    'type'            => 'accepted',
                    'notifiable_id'   => $answer->id,
                    'notifiable_type' => Answer::class,
                    'message'         => 'Your answer was accepted on "' . $post->title . '"',
                ]);
            }
        }

        return response()->json($answer->load('user'));
    }

    // DELETE /api/answers/{answer}
    public function destroy(Request $request, Answer $answer)
    {
        if ($answer->user_id !== $request->user()->id && ! $request->user()->is_moderator) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $answer->post->decrement('answers_count');
        $answer->delete();

        return response()->json(['message' => 'Answer deleted.']);
    }
}
