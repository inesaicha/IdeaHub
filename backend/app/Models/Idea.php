<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Idea extends Model
{
    protected $table = 'ideas';

    protected $fillable = [
        'user_id',
        'title',
        'description',
        'category',
        'status',
        'is_featured',
        'rejection_reason',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'is_featured' => 'boolean',
            'published_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
    public function votes()
{
    return $this->hasMany(Vote::class);
}

public function comments()
{
    return $this->hasMany(Comment::class);
}
}