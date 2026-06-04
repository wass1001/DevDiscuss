<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'username', 'name', 'email', 'password',
        'avatar', 'bio', 'reputation', 'karma', 'is_moderator',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password'          => 'hashed',
        'is_moderator'      => 'boolean',
    ];

    // ── Relationships ──────────────────────────────────────────
    public function posts()       { return $this->hasMany(Post::class); }
    public function answers()     { return $this->hasMany(Answer::class); }
    public function comments()    { return $this->hasMany(Comment::class); }
    public function votes()       { return $this->hasMany(Vote::class); }
    public function notifications(){ return $this->hasMany(Notification::class); }

    public function communities()
    {
        return $this->belongsToMany(Community::class)
                    ->withPivot('is_moderator')
                    ->withTimestamps();
    }

    public function badges()
    {
        return $this->belongsToMany(Badge::class, 'user_badge')->withTimestamps();
    }

    // ── Helpers ───────────────────────────────────────────────
    public function hasJoined(Community $community): bool
    {
        return $this->communities()->where('community_id', $community->id)->exists();
    }
}
