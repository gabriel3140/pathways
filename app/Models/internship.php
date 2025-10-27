<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Internship extends Model
{
    protected $fillable = [
        'company','position','department','description','requirements',
        'duration','start_date','end_date','slots','available_slots',
        'location','contact_person','email','phone','program',
        'tech_skills','soft_skills','industries','success_rate','partner_id',
    ];

    protected $casts = [
        'start_date'      => 'date',
        'end_date'        => 'date',
        'slots'           => 'integer',
        'available_slots' => 'integer',
        'success_rate'    => 'integer',
        'partner_id'      => 'integer',
        'tech_skills'     => 'array',
        'soft_skills'     => 'array',
        'industries'      => 'array',
    ];
}
