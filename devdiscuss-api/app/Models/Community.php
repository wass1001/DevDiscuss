<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Community extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'slug', 'description', 'icon', 'banner',
        'creator_id', 'member_count', 'rules',
    ];

    protected $casts = ['rules' => 'array'];

    // ── Relationships ──────────────────────────────────────────
    public function creator()  { return $this->belongsTo(User::class, 'creator_id'); }
    public function posts()    { return $this->hasMany(Post::class); }

    public function members()
    {
        return $this->belongsToMany(User::class)
                    ->withPivot('is_moderator')
                    ->withTimestamps();
    }

    public function moderators()
    {
        return $this->belongsToMany(User::class)
                    ->withPivot('is_moderator')
                    ->wherePivot('is_moderator', true);
    }

    // ── Route-model binding ────────────────────────────────────
    public function getRouteKeyName() { return 'slug'; }
}
