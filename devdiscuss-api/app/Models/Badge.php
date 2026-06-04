<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Badge extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'description', 'icon', 'color'];

    public function users() { return $this->belongsToMany(User::class, 'user_badge')->withTimestamps(); }
}
