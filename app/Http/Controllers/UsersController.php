<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UsersController extends Controller
{
    public function index() {
        $data = User::orderBy('created_at','desc')->get()->map(function ($u) {
            return [
                'id'        => $u->id,
                'name'      => $u->name,
                'email'     => $u->email,
                'role'      => $u->role,
                'status'    => $u->status,
                'createdAt' => optional($u->created_at)->toDateTimeString(),
                'department'=> $u->department,
                'company'   => $u->company,
            ];
        });
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function show($id) {
        $u = User::findOrFail($id);
        return response()->json(['success' => true, 'data' => [
            'id'        => $u->id,
            'name'      => $u->name,
            'email'     => $u->email,
            'role'      => $u->role,
            'status'    => $u->status,
            'createdAt' => optional($u->created_at)->toDateTimeString(),
            'department'=> $u->department,
            'company'   => $u->company,
        ]]);
    }

    public function store(Request $req) {
        $data = $req->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'role'     => ['required', Rule::in(['Super Admin','Admin','Dean','OJT Coordinator','AILPO','Partner'])],
            'password' => 'required|string|min:6',
            'status'   => ['nullable', Rule::in(['Active','Inactive'])],
            'department'=> 'nullable|string|max:255',
            'company'   => 'nullable|string|max:255',
        ]);
        $data['password'] = Hash::make($data['password']);
        $data['status'] = $data['status'] ?? 'Active';

        $u = User::create($data);
        return response()->json(['success' => true, 'data' => [
            'id'        => $u->id,
            'name'      => $u->name,
            'email'     => $u->email,
            'role'      => $u->role,
            'status'    => $u->status,
            'createdAt' => optional($u->created_at)->toDateTimeString(),
            'department'=> $u->department,
            'company'   => $u->company,
        ]], 201);
    }

    public function update(Request $req, $id) {
        $u = User::findOrFail($id);
        $data = $req->validate([
            'name'     => 'sometimes|required|string|max:255',
            'email'    => ['sometimes','required','email', Rule::unique('users','email')->ignore($u->id)],
            'role'     => ['sometimes','required', Rule::in(['Super Admin','Admin','Dean','OJT Coordinator','AILPO','Partner'])],
            'password' => 'nullable|string|min:6',
            'status'   => ['sometimes', Rule::in(['Active','Inactive'])],
            'department'=> 'nullable|string|max:255',
            'company'   => 'nullable|string|max:255',
        ]);

        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $u->update($data);
        return response()->json(['success' => true, 'data' => [
            'id'        => $u->id,
            'name'      => $u->name,
            'email'     => $u->email,
            'role'      => $u->role,
            'status'    => $u->status,
            'createdAt' => optional($u->created_at)->toDateTimeString(),
            'department'=> $u->department,
            'company'   => $u->company,
        ]]);
    }

    public function destroy($id) {
        $u = User::findOrFail($id);
        $u->delete();
        return response()->json(['success' => true]);
    }
}
