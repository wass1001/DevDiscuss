<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->longText('body');
            $table->integer('upvotes')->default(0);
            $table->integer('downvotes')->default(0);
            $table->boolean('is_accepted')->default(false);
            $table->timestamps();
        });

        // Now add the foreign key for accepted_answer_id on posts
        Schema::table('posts', function (Blueprint $table) {
            $table->foreign('accepted_answer_id')->references('id')->on('answers')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->dropForeign(['accepted_answer_id']);
        });
        Schema::dropIfExists('answers');
    }
};
