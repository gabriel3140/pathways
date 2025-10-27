<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class OjtCoordinator extends Model
{
    use HasFactory;

    protected $fillable = [
        'name','email','department','status','assigned_date','password'
    ];

    protected $hidden = ['password'];
}
