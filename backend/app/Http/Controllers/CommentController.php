<?php

namespace App\Http\Controllers;

use App\Models\Idea;
use App\Models\Comment;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function store(Request $request, $ideaId)
    {
        $idea = Idea::where('id', $ideaId)
            ->where('status', 'approved')
            ->first();

        if (!$idea) {
            return response()->json([
                'message' => 'Idea not found or not available for comments.',
            ], 404);
        }

        $validated = $request->validate([
            'content' => ['required', 'string'],
        ]);

        $comment = Comment::create([
            'user_id' => $request->user()->id,
            'idea_id' => $idea->id,
            'content' => $validated['content'],
        ]);

        return response()->json([
            'message' => 'Comment added successfully.',
            'comment' => $comment,
        ], 201);
    }
    public function update(Request $request, $id)
{
    $comment = Comment::where('id', $id)
        ->where('user_id', $request->user()->id)
        ->firstOrFail();

    $validated = $request->validate([
        'content' => ['required', 'string'],
    ]);

    $comment->update([
        'content' => $validated['content'],
    ]);

    return response()->json([
        'message' => 'Comment updated successfully.',
        'comment' => $comment,
    ]);
}
public function destroy(Request $request, $id)
{
    $comment = Comment::where('id', $id)
        ->where('user_id', $request->user()->id)
        ->firstOrFail();

    $comment->delete();

    return response()->json([
        'message' => 'Comment deleted successfully.',
    ]);
}
}