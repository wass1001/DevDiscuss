<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Community;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CommunityController extends Controller
{
    // GET /api/communities
    public function index()
    {
        $communities = Community::withCount('members')
            ->orderByDesc('member_count')
            ->paginate(20);

        return response()->json($communities);
    }

    // GET /api/communities/{slug}
    public function show(Request $request, Community $community)
    {
        $community->load('creator');
        $community->loadCount('members');

        if ($request->user()) {
            $community->is_joined = $request->user()->hasJoined($community);
        }

        return response()->json($community);
    }

    // POST /api/communities
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:50|unique:communities',
            'description' => 'nullable|string|max:500',
            'icon'        => 'nullable|string|max:10',
        ]);

        $community = Community::create([
            'name'        => $data['name'],
            'slug'        => Str::slug($data['name']),
            'description' => $data['description'] ?? null,
            'icon'        => $data['icon'] ?? '💬',
            'creator_id'  => $request->user()->id,
        ]);

        // Creator auto-joins as moderator
        $community->members()->attach($request->user()->id, ['is_moderator' => true]);
        $community->increment('member_count');

        return response()->json($community->load('creator'), 201);
    }

    // POST /api/communities/{community}/join
    public function join(Request $request, Community $community)
    {
        $user = $request->user();

        if ($user->hasJoined($community)) {
            return response()->json(['message' => 'Already a member.'], 409);
        }

        $community->members()->attach($user->id);
        $community->increment('member_count');

        return response()->json(['message' => 'Joined successfully.', 'member_count' => $community->member_count]);
    }

    // POST /api/communities/{community}/leave
    public function leave(Request $request, Community $community)
    {
        $user = $request->user();

        if (! $user->hasJoined($community)) {
            return response()->json(['message' => 'Not a member.'], 409);
        }

        $community->members()->detach($user->id);
        $community->decrement('member_count');

        return response()->json(['message' => 'Left successfully.', 'member_count' => $community->member_count]);
    }
}
