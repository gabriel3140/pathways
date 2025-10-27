<?php

namespace App\Http\Controllers;

use App\Models\OjtCoordinator;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class OjtCoordinatorController extends Controller
{
    // GET /api/ojt-coordinators?department=... (optional)
    public function index(Request $req) {
        $q = OjtCoordinator::query()->orderBy('department')->orderBy('name');
        if ($dept = $req->query('department')) {
            $q->where('department', $dept);
        }
        return response()->json(['ok'=>true, 'coordinators'=>$q->get()]);
    }

    // POST /api/ojt-coordinators
    public function store(Request $req) {
        $data = $req->validate([
            'name'       => 'required|string|max:255',
            'email'      => 'required|email|max:255|unique:ojt_coordinators,email',
            'department' => ['required','string', Rule::in(['SACE','SABM','SAHS'])],
            'status'     => ['required', Rule::in(['active','inactive'])],
            'password'   => 'required|string|min:8',
        ]);

        $data['password'] = Hash::make($data['password']);
        $data['assigned_date'] = now()->toDateString();

        // Optional: enforce one coordinator per department by deactivating others
        // OjtCoordinator::where('department', $data['department'])->update(['status' => 'inactive']);

        $c = OjtCoordinator::create($data);
        
        // Also create corresponding user account for unified login system
        $userData = [
            'name' => $data['name'],
            'email' => $data['email'],
            'role' => 'OJT Coordinator',
            'department' => $data['department'],
            'password' => $data['password'], // Already hashed
            'status' => $data['status'] === 'active' ? 'Active' : 'Inactive',
        ];
        
        // Check if user already exists to avoid duplicates
        $existingUser = User::where('email', $data['email'])->first();
        if (!$existingUser) {
            User::create($userData);
        }

        return response()->json(['ok'=>true, 'coordinator'=>$c], 201);
    }

    // PATCH /api/ojt-coordinators/{id}
    public function update(Request $req, OjtCoordinator $ojt_coordinator) {
        $data = $req->validate([
            'name'       => 'sometimes|string|max:255',
            'email'      => ['sometimes','email','max:255', Rule::unique('ojt_coordinators','email')->ignore($ojt_coordinator->id)],
            'department' => ['sometimes','string', Rule::in(['SACE','SABM','SAHS'])],
            'status'     => ['sometimes', Rule::in(['active','inactive'])],
            'password'   => 'sometimes|nullable|string|min:8',
        ]);

        if (isset($data['password']) && $data['password']) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        // if department changed, refresh assigned_date
        if (isset($data['department']) && $data['department'] !== $ojt_coordinator->department) {
            $data['assigned_date'] = now()->toDateString();
        }

        $ojt_coordinator->update($data);
        
        // Also update corresponding user account
        $userData = [];
        if (isset($data['name'])) $userData['name'] = $data['name'];
        if (isset($data['email'])) $userData['email'] = $data['email'];
        if (isset($data['department'])) $userData['department'] = $data['department'];
        if (isset($data['status'])) $userData['status'] = $data['status'] === 'active' ? 'Active' : 'Inactive';
        if (isset($data['password'])) $userData['password'] = $data['password']; // Already hashed
        
        if (!empty($userData)) {
            // Use original email to find the user record before it gets updated
            $originalEmail = $ojt_coordinator->getOriginal('email') ?: $ojt_coordinator->email;
            User::where('email', $originalEmail)
                ->where('role', 'OJT Coordinator')
                ->update($userData);
        }
        
        return response()->json(['ok'=>true, 'coordinator'=>$ojt_coordinator]);
    }

    // DELETE /api/ojt-coordinators/{id}
    public function destroy(OjtCoordinator $ojt_coordinator) {
        // Also delete corresponding user account
        User::where('email', $ojt_coordinator->email)->where('role', 'OJT Coordinator')->delete();
        
        $ojt_coordinator->delete();
        return response()->json(['ok'=>true]);
    }
}
