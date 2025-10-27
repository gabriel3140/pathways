<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentToken extends Model
{
    protected $fillable = [
        'email','token','expires_at','is_used','used_by_student_id','used_at'
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'used_at'    => 'datetime',
        'is_used'    => 'boolean',
    ];
}
