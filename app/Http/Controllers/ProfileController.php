<?php

// app/Http/Controllers/ProfileController.php
namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
  // POST /api/students
  public function store(Request $req) {
    $data = $req->validate([
      'student_id'        => ['required','string','max:64','unique:students,student_id'],
      'first_name'        => ['required','string','max:255'],
      'last_name'         => ['required','string','max:255'],
      'email'             => [
          'required',
          'email',
          'max:255',
          'unique:students,email',
          'regex:/^[a-zA-Z0-9._%+-]+@(students\.nu-lipa\.edu\.ph|gmail\.com)$/'
      ],
      'phone'             => ['nullable','string','max:50'],
      'password'          => ['required','string','min:8'],
      'school_name'       => ['required','string','max:255'],
      'department'        => ['required','string','max:255'],
      'academic_program'  => ['required','string','max:255'],
      'technical_skills'  => ['array'],
      'soft_skills'       => ['array'],
      'preferred_industries' => ['array'],
      'preferred_locations'  => ['array'],
    ], [
      'email.regex' => 'Email must be either @students.nu-lipa.edu.ph or @gmail.com'
    ]);

    $student = Student::create($data);

    return response()->json(['ok'=>true,'student'=>$student], 201);
  }
}
