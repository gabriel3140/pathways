<?php

return [

    // Apply CORS only to API endpoints (and Sanctum if you ever use it)
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    // Allow all verbs, including OPTIONS for preflight
    'allowed_methods' => ['*'],

    // Your frontend origins (both localhost variants)
    'allowed_origins' => [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:3001',
        'http://127.0.0.1:3001',
        'http://localhost:3002',
        'http://127.0.0.1:3002',
        'https://nulipapathways.com',
        'https://www.nulipapathways.com',
    ],

    'allowed_origins_patterns' => [],

    // Accept any request headers from the frontend
    'allowed_headers' => ['*'],

    // No need to expose custom headers in dev
    'exposed_headers' => [],

    'max_age' => 0,

    // Keep false unless you are sending cookies (credentials: 'include')
    'supports_credentials' => true,
];
