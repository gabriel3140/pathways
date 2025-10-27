<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Upload extends Model
{
    protected $fillable = [
        'student_id',
        'internship_id',
        'doc_type',
        'path',
        'filename',
        'size',
        'mime',
        'url',
    ];
}
