<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $table = 'users';

    public const UPDATED_AT = null;

    protected $fillable = [
        'username',
        'email',
        'password_hash',
        'full_name',
        'bio',
        'avatar_url',
        'role',
    ];

    protected $hidden = [
        'password_hash',
    ];

    protected function casts(): array
    {
        return [
            'password_hash' => 'hashed',
            'created_at' => 'datetime',
        ];
    }

    public function getAuthPasswordName(): string
    {
        return 'password_hash';
    }
    public function ideas()
{
    return $this->hasMany(Idea::class);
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
