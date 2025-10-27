<?php

namespace Database\Seeders;

use App\Models\MOADocument;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class MOADocumentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $moaDocuments = [
            [
                'partner_id' => null, // Will be set when partners upload
                'file_name' => 'sample_moa_1.pdf',
                'original_name' => 'Partnership_Agreement_ABC_Corp.pdf',
                'file_path' => 'moa-documents/sample_moa_1.pdf',
                'file_size' => '2048576', // 2MB
                'file_type' => 'application/pdf',
                'status' => 'approved',
                'feedback' => 'Document approved. All terms and conditions are acceptable.',
                'reviewed_by' => null,
                'reviewed_at' => Carbon::now()->subDays(1),
                'metadata' => json_encode(['upload_type' => 'sample']),
                'created_at' => Carbon::now()->subDays(3),
                'updated_at' => Carbon::now()->subDays(1),
            ],
            [
                'partner_id' => null,
                'file_name' => 'sample_moa_2.pdf',
                'original_name' => 'Service_MOA_XYZ_Ltd.pdf',
                'file_path' => 'moa-documents/sample_moa_2.pdf',
                'file_size' => '1536000', // 1.5MB
                'file_type' => 'application/pdf',
                'status' => 'needs_revision',
                'feedback' => 'Please update section 3.2 regarding payment terms and add the missing signatures on page 5.',
                'reviewed_by' => null,
                'reviewed_at' => Carbon::now()->subHours(12),
                'metadata' => json_encode(['upload_type' => 'sample']),
                'created_at' => Carbon::now()->subDays(2),
                'updated_at' => Carbon::now()->subHours(12),
            ],
            [
                'partner_id' => null,
                'file_name' => 'sample_moa_3.pdf',
                'original_name' => 'Research_Collaboration_MOA.pdf',
                'file_path' => 'moa-documents/sample_moa_3.pdf',
                'file_size' => '3072000', // 3MB
                'file_type' => 'application/pdf',
                'status' => 'pending',
                'feedback' => null,
                'reviewed_by' => null,
                'reviewed_at' => null,
                'metadata' => json_encode(['upload_type' => 'sample']),
                'created_at' => Carbon::now()->subHours(6),
                'updated_at' => Carbon::now()->subHours(6),
            ],
        ];

        MOADocument::insert($moaDocuments);

        $this->command->info('Created ' . count($moaDocuments) . ' sample MOA documents.');
    }
}