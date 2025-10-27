<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('uploads', function (Blueprint $table) {
            $table->id();
            $table->string('student_id');          // string because your students use custom IDs
            $table->foreignId('internship_id')->nullable()->constrained('internships')->nullOnDelete();
            $table->string('doc_type');            // resume, transcript, endorsement, letter_of_intent, portfolio
            $table->string('path');                // storage path
            $table->string('filename');
            $table->unsignedBigInteger('size')->default(0);
            $table->string('mime')->nullable();
            $table->string('url');                 // public URL (Storage::url)
            $table->timestamps();

            $table->index(['student_id', 'internship_id', 'doc_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('uploads');
    }
};
