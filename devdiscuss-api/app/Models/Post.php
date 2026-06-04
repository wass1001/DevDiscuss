<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'community_id', 'type', 'title', 'body',
        'flair', 'upvotes', 'downvotes', 'views',
        'answers_count', 'comments_count',
        'is_answered', 'accepted_answer_id',
    ];

    protected $casts = ['is_answered' => 'boolean'];

    // ── Relationships ──────────────────────────────────────────
    public function user()           { return $this->belongsTo(User::class); }
    public function community()      { return $this->belongsTo(Community::class); }
    public function answers()        { return $this->hasMany(Answer::class)->orderByDesc('is_accepted')->orderByDesc('upvotes'); }
    public function acceptedAnswer() { return $this->belongsTo(Answer::class, 'accepted_answer_id'); }
    public function comments()       { return $this->hasMany(Comment::class)->whereNull('parent_id')->with('replies'); }
    public function allComments()    { return $this->hasMany(Comment::class); }
    public function tags()           { return $this->belongsToMany(Tag::class, 'post_tag'); }
    public function votes()          { return $this->morphMany(Vote::class, 'votable'); }

    // ── Helpers ───────────────────────────────────────────────
    public function userVote(int $userId): ?int
    {
        $vote = $this->votes()->where('user_id', $userId)->first();
        return $vote?->value;
    }

    public function isQA(): bool          { return $this->type === 'qa'; }
    public function isDiscussion(): bool  { return $this->type === 'discussion'; }
}
