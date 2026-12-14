<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\IdeaController;
use App\Http\Controllers\VoteController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\CommentController;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'app' => 'IdeaHub',
        'message' => 'API is running successfully',
    ]);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/ideas', [IdeaController::class, 'index']);
Route::get('/ideas/{id}', [IdeaController::class, 'show']);
Route::get('/profile/{username}', [IdeaController::class, 'profile']);
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::post('/profile/avatar', [AuthController::class, 'updateAvatar']);

    // Submit a new idea
    Route::post('/ideas', [IdeaController::class, 'store']);
    Route::put('/ideas/{id}', [IdeaController::class, 'update']);
    Route::get('/my-ideas', [IdeaController::class, 'myIdeas']);
    Route::post('/ideas/{ideaId}/vote', [VoteController::class, 'store']);
    Route::delete('/ideas/{ideaId}/vote', [VoteController::class, 'destroy']);
    
    Route::get('/admin/ideas/pending', [AdminController::class, 'pendingIdeas']);
    Route::post('/admin/ideas/{id}/approve', [AdminController::class, 'approveIdea']);
    Route::post('/admin/ideas/{id}/reject', [AdminController::class, 'rejectIdea']);
    Route::post('/admin/ideas/{id}/feature', [AdminController::class, 'featureIdea']);
    Route::delete('/admin/ideas/{id}/feature', [AdminController::class, 'unfeatureIdea']);
    Route::post('/admin/ideas/{id}/archive', [AdminController::class, 'archiveIdea']);
    Route::delete('/admin/comments/{id}', [AdminController::class, 'deleteComment']);
    
    Route::post('/ideas/{ideaId}/comments', [CommentController::class, 'store']);
    Route::put('/comments/{id}', [CommentController::class, 'update']);
    Route::delete('/comments/{id}', [CommentController::class, 'destroy']);
});
