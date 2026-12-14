<?php

namespace App\Http\Controllers;

use App\Models\Idea;
use App\Models\Comment;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function pendingIdeas(Request $request)
    {
        // Only admins can access this function
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Access denied. Admin only.',
            ], 403);
        }

        $ideas = Idea::with('user')
            ->where('status', 'pending')
            ->orderBy('created_at')
            ->get();

        return response()->json([
            'ideas' => $ideas,
        ]);
    }
    public function approveIdea(Request $request, $id)
{
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'message' => 'Access denied. Admin only.',
        ], 403);
    }

    $idea = Idea::where('id', $id)
        ->where('status', 'pending')
        ->firstOrFail();

    $idea->update([
        'status' => 'approved',
        'published_at' => now(),
        'rejection_reason' => null,
    ]);

    return response()->json([
        'message' => 'Idea approved successfully.',
        'idea' => $idea,
    ]);
}
public function rejectIdea(Request $request, $id)
{
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'message' => 'Access denied. Admin only.',
        ], 403);
    }

    $validated = $request->validate([
        'rejection_reason' => ['required', 'string'],
    ]);

    $idea = Idea::where('id', $id)
        ->where('status', 'pending')
        ->firstOrFail();

    $idea->update([
        'status' => 'rejected',
        'rejection_reason' => $validated['rejection_reason'],
        'published_at' => null,
        'is_featured' => false,
    ]);

    return response()->json([
        'message' => 'Idea rejected successfully.',
        'idea' => $idea,
    ]);
}
public function featureIdea(Request $request, $id)
{
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'message' => 'Access denied. Admin only.',
        ], 403);
    }

    $idea = Idea::where('id', $id)
        ->where('status', 'approved')
        ->firstOrFail();

    $idea->update([
        'is_featured' => true,
    ]);

    return response()->json([
        'message' => 'Idea featured successfully.',
        'idea' => $idea,
    ]);
}
public function unfeatureIdea(Request $request, $id)
{
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'message' => 'Access denied. Admin only.',
        ], 403);
    }

    $idea = Idea::where('id', $id)
        ->where('status', 'approved')
        ->firstOrFail();

    $idea->update([
        'is_featured' => false,
    ]);

    return response()->json([
        'message' => 'Idea unfeatured successfully.',
        'idea' => $idea,
    ]);
}
public function archiveIdea(Request $request, $id)
{
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'message' => 'Access denied. Admin only.',
        ], 403);
    }

    $idea = Idea::where('id', $id)
        ->where('status', 'approved')
        ->firstOrFail();

    $idea->update([
        'status' => 'archived',
        'is_featured' => false,
    ]);

    return response()->json([
        'message' => 'Idea archived successfully.',
        'idea' => $idea,
    ]);
}
public function deleteComment(Request $request, $id)
{
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'message' => 'Access denied. Admin only.',
        ], 403);
    }

    $comment = Comment::findOrFail($id);

    $comment->delete();

    return response()->json([
        'message' => 'Comment deleted by admin successfully.',
    ]);
}
}