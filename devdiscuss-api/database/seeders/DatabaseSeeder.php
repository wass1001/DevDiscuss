<?php

namespace Database\Seeders;

use App\Models\Answer;
use App\Models\Badge;
use App\Models\Comment;
use App\Models\Community;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Badges ────────────────────────────────────────────
        $badges = [
            ['name' => 'Helper',      'description' => 'Answered 10+ questions',      'icon' => '🤝', 'color' => '#10B981'],
            ['name' => 'Expert',      'description' => 'Reached 500 reputation',       'icon' => '⭐', 'color' => '#F59E0B'],
            ['name' => 'Contributor', 'description' => 'Made 50+ posts',               'icon' => '✍️', 'color' => '#3B82F6'],
            ['name' => 'Moderator',   'description' => 'Community moderator',          'icon' => '🛡️', 'color' => '#8B5CF6'],
        ];
        foreach ($badges as $b) Badge::create($b);

        // ── Users ─────────────────────────────────────────────
        $alice = User::create([
            'username'   => 'alice_dev',
            'name'       => 'Alice Johnson',
            'email'      => 'alice@example.com',
            'password'   => Hash::make('password'),
            'bio'        => 'Full-stack developer | React & Laravel enthusiast',
            'reputation' => 1240,
            'karma'      => 320,
        ]);
        $alice->badges()->attach(Badge::where('name', 'Expert')->first());

        $bob = User::create([
            'username'   => 'bob_codes',
            'name'       => 'Bob Smith',
            'email'      => 'bob@example.com',
            'password'   => Hash::make('password'),
            'bio'        => 'Backend engineer | PHP & Python',
            'reputation' => 580,
            'karma'      => 150,
        ]);
        $bob->badges()->attach(Badge::where('name', 'Helper')->first());

        $carol = User::create([
            'username'   => 'carol_ui',
            'name'       => 'Carol Davis',
            'email'      => 'carol@example.com',
            'password'   => Hash::make('password'),
            'bio'        => 'Frontend designer & developer',
            'reputation' => 320,
            'karma'      => 210,
        ]);

        // ── Communities ───────────────────────────────────────
        $webdev = Community::create([
            'name'        => 'webdev',
            'slug'        => 'webdev',
            'description' => 'All things web development — HTML, CSS, JS, frameworks and more.',
            'icon'        => '🌐',
            'creator_id'  => $alice->id,
            'rules'       => ['Be respectful', 'No spam', 'Search before posting'],
        ]);

        $reactCom = Community::create([
            'name'        => 'reactjs',
            'slug'        => 'reactjs',
            'description' => 'React, hooks, state management, and the whole ecosystem.',
            'icon'        => '⚛️',
            'creator_id'  => $bob->id,
        ]);

        $laravelCom = Community::create([
            'name'        => 'laravel',
            'slug'        => 'laravel',
            'description' => 'Laravel PHP framework — tips, tricks, and help.',
            'icon'        => '🔴',
            'creator_id'  => $alice->id,
        ]);

        // Members
        $webdev->members()->attach($alice->id, ['is_moderator' => true]);
        $webdev->members()->attach($bob->id);
        $webdev->members()->attach($carol->id);
        $webdev->update(['member_count' => 3]);

        $reactCom->members()->attach($bob->id, ['is_moderator' => true]);
        $reactCom->members()->attach($carol->id);
        $reactCom->update(['member_count' => 2]);

        $laravelCom->members()->attach($alice->id, ['is_moderator' => true]);
        $laravelCom->members()->attach($bob->id);
        $laravelCom->update(['member_count' => 2]);

        // ── Tags ──────────────────────────────────────────────
        $tagData = [
            ['name' => 'javascript', 'slug' => 'javascript', 'color' => '#F7DF1E'],
            ['name' => 'react',      'slug' => 'react',      'color' => '#61DAFB'],
            ['name' => 'laravel',    'slug' => 'laravel',    'color' => '#FF2D20'],
            ['name' => 'php',        'slug' => 'php',        'color' => '#777BB4'],
            ['name' => 'css',        'slug' => 'css',        'color' => '#264DE4'],
            ['name' => 'mysql',      'slug' => 'mysql',      'color' => '#4479A1'],
            ['name' => 'api',        'slug' => 'api',        'color' => '#10B981'],
        ];
        $tags = [];
        foreach ($tagData as $t) $tags[$t['slug']] = Tag::create($t);

        // ── Posts ─────────────────────────────────────────────
        $post1 = Post::create([
            'user_id'      => $alice->id,
            'community_id' => $laravelCom->id,
            'type'         => 'qa',
            'title'        => 'How do I use Laravel Sanctum for token-based API authentication?',
            'body'         => "I'm building a React SPA and need to authenticate users via a Laravel API. I've heard Sanctum is good for this. How do I set it up?\n\n```bash\ncomposer require laravel/sanctum\n```\n\nWhat are the next steps?",
            'upvotes'      => 24,
            'views'        => 312,
        ]);
        $post1->tags()->sync([$tags['laravel']->id, $tags['php']->id, $tags['api']->id]);

        $ans1 = Answer::create([
            'post_id'     => $post1->id,
            'user_id'     => $bob->id,
            'body'        => "After installing Sanctum, run `php artisan vendor:publish --provider=\"Laravel\\Sanctum\\SanctumServiceProvider\"` then add `HasApiTokens` to your User model. In your login controller, return `\$user->createToken('token')->plainTextToken`. On the React side, store this token and send it as `Authorization: Bearer <token>` header with every request.",
            'upvotes'     => 18,
            'is_accepted' => true,
        ]);

        $post1->update(['accepted_answer_id' => $ans1->id, 'is_answered' => true, 'answers_count' => 1]);

        $post2 = Post::create([
            'user_id'      => $carol->id,
            'community_id' => $webdev->id,
            'type'         => 'discussion',
            'title'        => 'What CSS framework are you using in 2025?',
            'body'         => "Tailwind has been dominating but I've been seeing a lot of people go back to vanilla CSS or use things like Open Props. What's your stack looking like this year?",
            'flair'        => 'Debate',
            'upvotes'      => 41,
            'views'        => 890,
        ]);
        $post2->tags()->sync([$tags['css']->id, $tags['javascript']->id]);

        Comment::create([
            'post_id' => $post2->id,
            'user_id' => $alice->id,
            'body'    => "Still Tailwind for me! The DX is just too good to give up.",
            'upvotes' => 12,
        ]);

        Comment::create([
            'post_id' => $post2->id,
            'user_id' => $bob->id,
            'body'    => "Vanilla CSS with custom properties. Once you understand cascade, you don't need a framework.",
            'upvotes' => 8,
        ]);

        $post1->update(['comments_count' => 0]);
        $post2->update(['comments_count' => 2]);

        // ── Additional Posts ─────────────────────────────────────
        $post3 = Post::create([
            'user_id'      => $bob->id,
            'community_id' => $reactCom->id,
            'type'         => 'qa',
            'title'        => 'React useEffect dependency array warning',
            'body'         => "I'm getting a warning about useEffect dependency array. Should I include all dependencies or disable the warning?\n\n```javascript\nuseEffect(() => {\n  fetchData();\n}, []);\n```",
            'upvotes'      => 15,
            'views'        => 245,
        ]);
        $post3->tags()->sync([$tags['react']->id, $tags['javascript']->id]);

        $post4 = Post::create([
            'user_id'      => $alice->id,
            'community_id' => $webdev->id,
            'type'         => 'discussion',
            'title'        => 'VS Code vs WebStorm in 2025?',
            'body'         => "I've been using VS Code for years but thinking about switching to WebStorm. Is it worth the cost for a full-time frontend dev?",
            'flair'        => 'Discussion',
            'upvotes'      => 28,
            'views'        => 567,
        ]);
        $post4->tags()->sync([$tags['javascript']->id]);

        $post5 = Post::create([
            'user_id'      => $carol->id,
            'community_id' => $laravelCom->id,
            'type'         => 'qa',
            'title'        => 'Best practices for Laravel API resources',
            'body'         => "What's the best way to structure API resources in Laravel? Should I use API Resources or Fractal?",
            'upvotes'      => 19,
            'views'        => 189,
        ]);
        $post5->tags()->sync([$tags['laravel']->id, $tags['api']->id]);

        $post6 = Post::create([
            'user_id'      => $bob->id,
            'community_id' => $webdev->id,
            'type'         => 'qa',
            'title'        => 'CSS Grid vs Flexbox - when to use which?',
            'body'         => "I'm confused about when to use CSS Grid vs Flexbox. Can someone explain the use cases for each?",
            'upvotes'      => 33,
            'views'        => 412,
        ]);
        $post6->tags()->sync([$tags['css']->id]);

        $post7 = Post::create([
            'user_id'      => $alice->id,
            'community_id' => $reactCom->id,
            'type'         => 'discussion',
            'title'        => 'State management in 2025 - Redux still relevant?',
            'body'         => "With React Context, Zustand, Jotai, and others, is Redux still the go-to for state management? What are you using?",
            'flair'        => 'Opinion',
            'upvotes'      => 45,
            'views'        => 723,
        ]);
        $post7->tags()->sync([$tags['react']->id, $tags['javascript']->id]);

        $post8 = Post::create([
            'user_id'      => $carol->id,
            'community_id' => $laravelCom->id,
            'type'         => 'qa',
            'title'        => 'Laravel queue workers not processing jobs',
            'body'         => "My Laravel queue workers are running but jobs aren't being processed. Jobs are stuck in 'pending' state. Any ideas?",
            'upvotes'      => 12,
            'views'        => 156,
        ]);
        $post8->tags()->sync([$tags['laravel']->id, $tags['php']->id]);

        $post9 = Post::create([
            'user_id'      => $bob->id,
            'community_id' => $webdev->id,
            'type'         => 'discussion',
            'title'        => 'TypeScript adoption - worth the learning curve?',
            'body'         => "Our team is considering moving from JavaScript to TypeScript. Is it worth the migration effort for a medium-sized project?",
            'flair'        => 'Career',
            'upvotes'      => 37,
            'views'        => 634,
        ]);
        $post9->tags()->sync([$tags['javascript']->id]);

        $post10 = Post::create([
            'user_id'      => $alice->id,
            'community_id' => $reactCom->id,
            'type'         => 'qa',
            'title'        => 'Next.js vs Create React App - which to choose in 2025?',
            'body'         => "Starting a new React project. Should I use Next.js for SSR or stick with CRA/Vite for SPA?",
            'upvotes'      => 52,
            'views'        => 891,
        ]);
        $post10->tags()->sync([$tags['react']->id]);

        // Add some comments for new posts
        Comment::create([
            'post_id' => $post3->id,
            'user_id' => $alice->id,
            'body'    => "Include all dependencies. The warning is there for a reason - it prevents stale closures.",
            'upvotes' => 9,
        ]);

        Comment::create([
            'post_id' => $post4->id,
            'user_id' => $bob->id,
            'body'    => "WebStorm's refactoring tools are unmatched. If you can afford it, it's worth it.",
            'upvotes' => 15,
        ]);

        Comment::create([
            'post_id' => $post7->id,
            'user_id' => $carol->id,
            'body'    => "I switched from Redux to Zustand and never looked back. Much simpler!",
            'upvotes' => 22,
        ]);

        // Update comment counts
        $post3->update(['comments_count' => 1]);
        $post4->update(['comments_count' => 1]);
        $post5->update(['comments_count' => 0]);
        $post6->update(['comments_count' => 0]);
        $post7->update(['comments_count' => 1]);
        $post8->update(['comments_count' => 0]);
        $post9->update(['comments_count' => 0]);
        $post10->update(['comments_count' => 0]);

        $this->command->info('✅ Database seeded with sample DevDiscuss data!');
    }
}
