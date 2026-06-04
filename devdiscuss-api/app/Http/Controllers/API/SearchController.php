<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\Community;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function search(Request $request)
    {
        $q = $request->validate(['q' => 'required|string|min:2|max:100'])['q'];

        $posts = Post::where('title', 'LIKE', "%{$q}%")
            ->orWhere('body', 'LIKE', "%{$q}%")
            ->with(['user', 'community', 'tags'])
            ->orderByDesc('upvotes')
            ->limit(10)
            ->get();

        $communities = Community::where('name', 'LIKE', "%{$q}%")
            ->orWhere('description', 'LIKE', "%{$q}%")
            ->limit(5)
            ->get();

        $tags = Tag::where('name', 'LIKE', "%{$q}%")->limit(5)->get();

        $users = User::where('username', 'LIKE', "%{$q}%")
            ->orWhere('name', 'LIKE', "%{$q}%")
            ->limit(5)
            ->get(['id', 'username', 'name', 'avatar', 'reputation']);

        return response()->json(compact('posts', 'communities', 'tags', 'users'));
    }
}
