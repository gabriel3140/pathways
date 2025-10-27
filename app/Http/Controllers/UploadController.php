<?php

namespace App\Http\Controllers;

use App\Models\Upload;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class UploadController extends Controller
{
    public function store(Request $request)
    {
        try {
            \Log::info('Upload request received', ['request' => $request->all()]);
            
            $data = $request->validate([
                'file'          => ['required','file','max:5120', 'mimes:pdf,doc,docx,png,jpg,jpeg'], // 5 MB
                'doc_type'      => ['required', Rule::in(['resume','transcript','endorsement','letter_of_intent','portfolio'])],
                'student_id'    => ['required','string'],
                'internship_id' => ['nullable','integer'],
            ]);

            // Convert empty string to null for internship_id
            if (isset($data['internship_id']) && $data['internship_id'] === '') {
                $data['internship_id'] = null;
            }

        $file = $data['file'];

        // store to public disk so it becomes accessible via /storage
        $storedPath = $file->store('uploads/'.date('Y/m/d'), 'public');
        // Generate correct URL for your Apache setup - use public path
        $url = request()->getSchemeAndHttpHost() . '/nu-pathways/public/storage/' . $storedPath;

        $upload = Upload::create([
            'student_id'    => $data['student_id'],
            'internship_id' => $data['internship_id'] ?? null,
            'doc_type'      => $data['doc_type'],
            'path'          => $storedPath,
            'filename'      => $file->getClientOriginalName(),
            'size'          => $file->getSize(),
            'mime'          => $file->getMimeType(),
            'url'           => $url,
        ]);

        return response()->json([
            'ok'       => true,
            'id'       => $upload->id,
            'url'      => $upload->url,
            'filename' => $upload->filename,
            'size'     => $upload->size,
        ]);
        } catch (\Exception $e) {
            \Log::error('Upload error', ['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return response()->json([
                'ok' => false,
                'message' => 'Upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        $upload = Upload::findOrFail($id);

        // best-effort delete from disk
        if ($upload->path && Storage::disk('public')->exists($upload->path)) {
            Storage::disk('public')->delete($upload->path);
        }

        $upload->delete();

        return response()->json(['ok' => true]);
    }
}
