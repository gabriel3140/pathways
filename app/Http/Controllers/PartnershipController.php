<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Partner;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class PartnerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        try {
            $partners = Partner::orderBy('created_at', 'desc')->get();
            
            return response()->json([
                'success' => true,
                'data' => $partners
            ], Response::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch partners',
                'error' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'industry' => 'nullable|string|max:255',
                'start_date' => 'nullable|date',
                'expiration_date' => 'nullable|date|after_or_equal:start_date',
                'renewal_status' => 'nullable|string|max:255',
                'contract_file' => 'nullable|file|mimes:pdf|max:10240' // 10MB max
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], Response::HTTP_UNPROCESSABLE_ENTITY);
            }

            $partnerData = [
                'name' => $request->name,
                'industry' => $request->industry,
                'start_date' => $request->start_date,
                'expiration_date' => $request->expiration_date,
                'renewal_status' => $request->renewal_status,
            ];

            // Handle file upload
            if ($request->hasFile('contract_file')) {
                $file = $request->file('contract_file');
                $originalName = $file->getClientOriginalName();
                $fileName = time() . '_' . $originalName;
                $filePath = $file->storeAs('contracts', $fileName, 'public');
                
                $partnerData['contract_filename'] = $originalName;
                $partnerData['contract_path'] = $filePath;
            }

            $partner = Partner::create($partnerData);

            return response()->json([
                'success' => true,
                'message' => 'Partner created successfully',
                'data' => $partner
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create partner',
                'error' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $partner = Partner::find($id);
            
            if (!$partner) {
                return response()->json([
                    'success' => false,
                    'message' => 'Partner not found'
                ], Response::HTTP_NOT_FOUND);
            }

            return response()->json([
                'success' => true,
                'data' => $partner
            ], Response::HTTP_OK);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch partner',
                'error' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $partner = Partner::find($id);
            
            if (!$partner) {
                return response()->json([
                    'success' => false,
                    'message' => 'Partner not found'
                ], Response::HTTP_NOT_FOUND);
            }

            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'industry' => 'nullable|string|max:255',
                'start_date' => 'nullable|date',
                'expiration_date' => 'nullable|date|after_or_equal:start_date',
                'renewal_status' => 'nullable|string|max:255',
                'contract_file' => 'nullable|file|mimes:pdf|max:10240' // 10MB max
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], Response::HTTP_UNPROCESSABLE_ENTITY);
            }

            $partnerData = [
                'name' => $request->name,
                'industry' => $request->industry,
                'start_date' => $request->start_date,
                'expiration_date' => $request->expiration_date,
                'renewal_status' => $request->renewal_status,
            ];

            // Handle file upload
            if ($request->hasFile('contract_file')) {
                // Delete old file if exists
                if ($partner->contract_path && Storage::disk('public')->exists($partner->contract_path)) {
                    Storage::disk('public')->delete($partner->contract_path);
                }

                $file = $request->file('contract_file');
                $originalName = $file->getClientOriginalName();
                $fileName = time() . '_' . $originalName;
                $filePath = $file->storeAs('contracts', $fileName, 'public');
                
                $partnerData['contract_filename'] = $originalName;
                $partnerData['contract_path'] = $filePath;
            }

            $partner->update($partnerData);

            return response()->json([
                'success' => true,
                'message' => 'Partner updated successfully',
                'data' => $partner
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update partner',
                'error' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $partner = Partner::find($id);
            
            if (!$partner) {
                return response()->json([
                    'success' => false,
                    'message' => 'Partner not found'
                ], Response::HTTP_NOT_FOUND);
            }

            // Delete associated file if exists
            if ($partner->contract_path && Storage::disk('public')->exists($partner->contract_path)) {
                Storage::disk('public')->delete($partner->contract_path);
            }

            $partner->delete();

            return response()->json([
                'success' => true,
                'message' => 'Partner deleted successfully'
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete partner',
                'error' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}