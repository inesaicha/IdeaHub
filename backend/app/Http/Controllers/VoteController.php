<?php

namespace App\Http\Controllers;

use App\Models\Idea;
use App\Models\Vote;
use Illuminate\Http\Request;

class VoteController extends Controller
{
    public function store(Request $request, $ideaId)
    {
        $idea = Idea::where('id', $ideaId)
            ->where('status', 'approved')
            ->first();

        if (!$idea) {
            return response()->json([
                'message' => 'Idea not found or not available for voting.',
            ], 404);
        }

        $userId = $request->user()->id;

        $existingVote = Vote::where('user_id', $userId)
            ->where('idea_id', $idea->id)
            ->first();

        if ($existingVote) {
            return response()->json([
                'message' => 'You have already voted for this idea.',
            ], 409);
        }

        Vote::create([
            'user_id' => $userId,
            'idea_id' => $idea->id,
        ]);

        return response()->json([
            'message' => 'Vote submitted successfully.',
        ], 201);
    }
    public function destroy(Request $request, $ideaId)
{
    $vote = Vote::where('user_id', $request->user()->id)
        ->where('idea_id', $ideaId)
        ->first();

    if (!$vote) {
        return response()->json([
            'message' => 'You have not voted for this idea.',
        ], 404);
    }

    $vote->delete();

    return response()->json([
        'message' => 'Vote withdrawn successfully.',
    ]);
}
}