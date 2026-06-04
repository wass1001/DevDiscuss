<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('votes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            // Polymorphic: can vote on posts, answers, or comments
            $table->morphs('votable'); // creates votable_id + votable_type
            $table->tinyInteger('value'); // 1 = upvote, -1 = downvote
            $table->timestamps();
            // A user can only vote once on each item
            $table->unique(['user_id', 'votable_id', 'votable_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('votes');
    }
};
