<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'flowops-api',
        'message' => 'FlowOps API is running',
    ]);
});
