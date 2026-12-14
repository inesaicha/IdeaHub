<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'username' => ['required', 'string', 'max:100', 'unique:users,username'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::min(8)],
            'full_name' => ['nullable', 'string', 'max:150'],
        ]);

        $user = User::create([
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password_hash' => Hash::make($validated['password']),
            'full_name' => $validated['full_name'] ?? null,
            'role' => 'member',
        ]);

        return response()->json([
            'message' => 'Account created successfully',
            'user' => $user,
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'login' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('username', $validated['login'])
            ->orWhere('email', $validated['login'])
            ->first();

        if (!$user || !Hash::check($validated['password'], $user->password_hash)) {
            return response()->json([
                'message' => 'Invalid credentials',
            ], 401);
        }

        Auth::login($user);

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Login successful',
            'user' => $user,
        ]);
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logout successful',
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'email' => $user->email,
                'full_name' => $user->full_name,
                'bio' => $user->bio,
                'avatar_url' => $user->avatar_url,
                'role' => $user->role,
                'created_at' => $user->created_at,
            ],
        ]);
    }
public function updateProfile(Request $request)
{
    $validated = $request->validate([
        'full_name' => ['nullable', 'string', 'max:150'],
        'bio' => ['nullable', 'string', 'max:500'],
    ]);

    $user = $request->user();

    $user->update($validated);

    return response()->json([
        'message' => 'Profile updated successfully.',
        'user' => [
            'id' => $user->id,
            'username' => $user->username,
            'email' => $user->email,
            'full_name' => $user->full_name,
            'bio' => $user->bio,
            'avatar_url' => $user->avatar_url,
            'role' => $user->role,
            'created_at' => $user->created_at,
        ],
    ]);
}

public function updateAvatar(Request $request)
{
    $request->validate([
        'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
    ]);

    $user = $request->user();

    $path = $request->file('avatar')->store('avatars', 'public');

    $user->update([
        'avatar_url' => asset('storage/' . $path),
    ]);

    return response()->json([
        'message' => 'Profile photo updated successfully.',
        'avatar_url' => $user->avatar_url,
        'user' => [
            'id' => $user->id,
            'username' => $user->username,
            'email' => $user->email,
            'full_name' => $user->full_name,
            'bio' => $user->bio,
            'avatar_url' => $user->avatar_url,
            'role' => $user->role,
            'created_at' => $user->created_at,
        ],
    ]);
}
}
