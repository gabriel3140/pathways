<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Support\Facades\Hash;

class UserLogin extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    // Specify the table name since it's not the default 'users'
    protected $table = 'user_logins';

    protected $fillable = [
        'student_id',
        'first_name',
        'last_name',
        'email',
        'password',
        'strand',
        'year_level',
        'section',
        'phone',
        'address',
        'status',
        'last_login_at'
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'last_login_at' => 'datetime',
        'password' => 'hashed',
    ];

    // Accessor for full name
    public function getFullNameAttribute()
    {
        return $this->first_name . ' ' . $this->last_name;
    }

    // Update last login timestamp
    public function updateLastLogin()
    {
        $this->update(['last_login_at' => now()]);
    }

    // Check if user is active
    public function isActive()
    {
        return $this->status === 'active';
    }

    // Boot method to handle model events
    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($user) {
            if (empty($user->password)) {
                $user->password = Hash::make('password123'); // Default password
            }
        });
    }

    // Scope for active users
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    // Scope for specific strand
    public function scopeByStrand($query, $strand)
    {
        return $query->where('strand', $strand);
    }

    // Get user by email (for login)
    public static function findByEmail($email)
    {
        return self::where('email', $email)->first();
    }

    // Get user by student ID
    public static function findByStudentId($studentId)
    {
        return self::where('student_id', $studentId)->first();
    }
}
