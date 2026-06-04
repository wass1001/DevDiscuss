<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\AnswerController;
use App\Http\Controllers\API\CommentController;
use App\Http\Controllers\API\CommunityController;
use App\Http\Controllers\API\NotificationController;
use App\Http\Controllers\API\PostController;
use App\Http\Controllers\API\SearchController;
use App\Http\Controllers\API\TagController;
use App\Http\Controllers\API\UserController;
use App\Http\Controllers\API\VoteController;
use Illuminate\Support\Facades\Route;

// ── Public routes ────────────────────────────────────────────
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

Route::get('/posts',          [PostController::class, 'index']);
Route::get('/posts/{post}',   [PostController::class, 'show']);

Route::get('/communities',           [CommunityController::class, 'index']);
Route::get('/communities/{community}', [CommunityController::class, 'show']);

Route::get('/users/{username}',         [UserController::class, 'show']);
Route::get('/users/{username}/posts',   [UserController::class, 'posts']);
Route::get('/users/{username}/answers', [UserController::class, 'answers']);

Route::get('/tags', [TagController::class, 'index']);
Route::get('/search', [SearchController::class, 'search']);

// ── Protected routes (must be logged in) ─────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user',    [AuthController::class, 'me']);
    Route::put('/user',    [UserController::class, 'update']);

    // Posts
    Route::post('/posts',          [PostController::class, 'store']);
    Route::put('/posts/{post}',    [PostController::class, 'update']);
    Route::delete('/posts/{post}', [PostController::class, 'destroy']);

    // Answers (Q&A only)
    Route::post('/posts/{post}/answers',  [AnswerController::class, 'store']);
    Route::post('/answers/{answer}/accept', [AnswerController::class, 'accept']);
    Route::delete('/answers/{answer}',    [AnswerController::class, 'destroy']);

    // Comments
    Route::post('/posts/{post}/comments',  [CommentController::class, 'store']);
    Route::delete('/comments/{comment}',   [CommentController::class, 'destroy']);

    // Votes
    Route::post('/vote', [VoteController::class, 'vote']);

    // Communities
    Route::post('/communities',                      [CommunityController::class, 'store']);
    Route::post('/communities/{community}/join',     [CommunityController::class, 'join']);
    Route::post('/communities/{community}/leave',    [CommunityController::class, 'leave']);

    // Notifications
    Route::get('/notifications',               [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count',  [NotificationController::class, 'unreadCount']);
    Route::put('/notifications/read-all',      [NotificationController::class, 'markAllRead']);
    Route::put('/notifications/{id}/read',     [NotificationController::class, 'markRead']);
});
