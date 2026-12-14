<?php

namespace App\Http\Controllers;

use App\Models\Idea;
use Illuminate\Http\Request;
use App\Models\User;

class IdeaController extends Controller
{
    public function index()
    {
        $ideas = Idea::with([
            'user:id,username,full_name,avatar_url',
            'comments.user:id,username,full_name,avatar_url',
            'votes',
        ])
            ->where('status', 'approved')
            ->orderByDesc('is_featured')
            ->orderByDesc('published_at')
            ->get();

        return response()->json([
            'ideas' => $ideas,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'category' => ['required', 'string', 'max:100'],
        ]);

        $idea = Idea::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'category' => $validated['category'],
            'status' => 'pending',
            'is_featured' => false,
        ]);

        return response()->json([
            'message' => 'Idea submitted successfully. Waiting for admin approval.',
            'idea' => $idea,
        ], 201);
    }

    public function myIdeas(Request $request)
    {
        $ideas = Idea::where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'ideas' => $ideas,
        ]);
    }

    public function show($id)
    {
        $idea = Idea::with([
            'user:id,username,full_name,avatar_url',
            'comments.user:id,username,full_name,avatar_url',
            'votes',
        ])
            ->where('status', 'approved')
            ->findOrFail($id);

        $currentUserId = auth()->id();

        $hasVoted = $currentUserId
            ? $idea->votes->contains('user_id', $currentUserId)
            : false;

        return response()->json([
            'idea' => [
                'id' => $idea->id,
                'title' => $idea->title,
                'description' => $idea->description,
                'category' => $idea->category,
                'created_at' => $idea->created_at,
                'published_at' => $idea->published_at,
                'is_featured' => $idea->is_featured,
                'user' => $idea->user,
                'votes_count' => $idea->votes->count(),
                'has_voted' => $hasVoted,
                'comments' => $idea->comments,
            ],
        ]);
    }

    public function update(Request $request, $id)
    {
        $idea = Idea::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($idea->status === 'archived') {
            return response()->json([
                'message' => 'Archived ideas cannot be edited.',
            ], 403);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'category' => ['required', 'string', 'max:100'],
        ]);

        $idea->update([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'category' => $validated['category'],
            'status' => 'pending',
            'is_featured' => false,
            'rejection_reason' => null,
            'published_at' => null,
        ]);

        return response()->json([
            'message' => 'Idea updated and submitted for review.',
            'idea' => $idea,
        ]);
    }
    public function profile($username)
{
    $user = User::where('username', $username)
        ->firstOrFail();

    $ideas = $user->ideas()
        ->where('status', 'approved')
        ->withCount('votes')
        ->orderByDesc('published_at')
        ->get();

    return response()->json([
        'user' => [
            'id' => $user->id,
            'username' => $user->username,
            'full_name' => $user->full_name,
            'bio' => $user->bio,
            'avatar_url' => $user->avatar_url,
            'created_at' => $user->created_at,
        ],
        'ideas' => $ideas,
    ]);
}
}
