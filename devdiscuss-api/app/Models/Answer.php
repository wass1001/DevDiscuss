<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Answer extends Model
{
    use HasFactory;

    protected $fillable = [
        'post_id', 'user_id', 'body', 'upvotes', 'downvotes', 'is_accepted',
    ];

    protected $casts = ['is_accepted' => 'boolean'];

    // ── Relationships ──────────────────────────────────────────
    public function post()     { return $this->belongsTo(Post::class); }
    public function user()     { return $this->belongsTo(User::class); }
    public function comments() { return $this->hasMany(Comment::class); }
    public function votes()    { return $this->morphMany(Vote::class, 'votable'); }

    public function userVote(int $userId): ?int
    {
        return $this->votes()->where('user_id', $userId)->value('value');
    }
}
