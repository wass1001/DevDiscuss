<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('communities', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();           // e.g. "webdev"
            $table->string('slug')->unique();           // URL slug: /c/webdev
            $table->text('description')->nullable();
            $table->string('icon')->nullable();         // emoji or image URL
            $table->string('banner')->nullable();
            $table->foreignId('creator_id')->constrained('users')->onDelete('cascade');
            $table->integer('member_count')->default(0);
            $table->json('rules')->nullable();          // array of community rules
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('communities');
    }
};
