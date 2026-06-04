<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    // GET /api/users/{username}
    public function show(string $username)
    {
        $user = User::where('username', $username)
            ->withCount(['posts', 'answers'])
            ->firstOrFail();

        $user->load('badges');

        return response()->json($user);
    }

    // GET /api/users/{username}/posts
    public function posts(string $username)
    {
        $user  = User::where('username', $username)->firstOrFail();
        $posts = $user->posts()
            ->with(['community', 'tags'])
            ->orderByDesc('created_at')
            ->paginate(10);

        return response()->json($posts);
    }

    // GET /api/users/{username}/answers
    public function answers(string $username)
    {
        $user    = User::where('username', $username)->firstOrFail();
        $answers = $user->answers()
            ->with('post')
            ->orderByDesc('created_at')
            ->paginate(10);

        return response()->json($answers);
    }

    // PUT /api/user  (update own profile)
    public function update(Request $request)
    {
        $data = $request->validate([
            'name'   => 'sometimes|string|max:100',
            'bio'    => 'nullable|string|max:500',
            'avatar' => 'nullable|string|url',
        ]);

        $request->user()->update($data);

        return response()->json($request->user()->fresh());
    }
}
