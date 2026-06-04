<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // who receives it
            $table->foreignId('actor_id')->nullable()->constrained('users')->onDelete('set null'); // who triggered it
            // type: 'new_answer', 'comment', 'mention', 'vote', 'accepted'
            $table->string('type');
            // What it's about (polymorphic)
            $table->morphs('notifiable'); // notifiable_id + notifiable_type
            $table->string('message');   // human-readable text
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
