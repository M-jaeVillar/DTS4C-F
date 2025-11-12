<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'role' => \App\Http\Middleware\EnsureRole::class,
        ]);
        
        // Exempt API login route from CSRF verification
        $middleware->validateCsrfTokens(except: [
            'api/login',
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Handle validation exceptions properly for API requests
        $exceptions->render(function (\Illuminate\Validation\ValidationException $e, $request) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json([
                    'message' => 'Validation failed',
                    'errors' => $e->errors()
                ], 422, ['Content-Type' => 'application/json; charset=utf-8']);
            }
        });

        // Handle ModelNotFoundException for API requests
        $exceptions->render(function (\Illuminate\Database\Eloquent\ModelNotFoundException $e, $request) {
            if ($request->expectsJson() || $request->is('api/*')) {
                \Log::error('Model not found in API request', [
                    'message' => $e->getMessage(),
                    'model' => $e->getModel(),
                    'ids' => $e->getIds(),
                    'path' => $request->path(),
                ]);
                return response()->json([
                    'message' => 'Resource not found',
                    'error' => config('app.debug') ? $e->getMessage() : 'The requested resource could not be found',
                ], 404, ['Content-Type' => 'application/json; charset=utf-8']);
            }
        });

        // Handle MySQL "server has gone away" errors - attempt reconnection
        $exceptions->render(function (\PDOException $e, $request) {
            if (str_contains($e->getMessage(), 'MySQL server has gone away') || 
                str_contains($e->getMessage(), '2006')) {
                try {
                    // Attempt to reconnect
                    \Illuminate\Support\Facades\DB::reconnect();
                    
                    // Retry the request if it's a GET request (safe to retry)
                    if ($request->isMethod('GET')) {
                        return redirect($request->fullUrl());
                    }
                } catch (\Exception $reconnectError) {
                    \Log::error('Failed to reconnect to database', [
                        'original_error' => $e->getMessage(),
                        'reconnect_error' => $reconnectError->getMessage(),
                    ]);
                }
                
                // Return error response
                if ($request->expectsJson() || $request->is('api/*')) {
                    return response()->json([
                        'message' => 'Database connection error. Please try again.',
                        'error' => config('app.debug') ? $e->getMessage() : 'A database error occurred',
                    ], 503, ['Content-Type' => 'application/json; charset=utf-8']);
                }
            }
        });

        // Handle other exceptions for API requests
        $exceptions->render(function (\Throwable $e, $request) {
            if ($request->expectsJson() || $request->is('api/*')) {
                // Don't override validation exceptions
                if ($e instanceof \Illuminate\Validation\ValidationException) {
                    return null; // Let the validation handler above handle it
                }
                
                // Don't override ModelNotFoundException
                if ($e instanceof \Illuminate\Database\Eloquent\ModelNotFoundException) {
                    return null; // Let the ModelNotFoundException handler above handle it
                }
                
                // Don't override PDOException (handled above)
                if ($e instanceof \PDOException) {
                    return null; // Let the PDOException handler above handle it
                }
                
                // Log the error
                \Log::error('Unhandled exception in API request', [
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                    'trace' => $e->getTraceAsString(),
                    'path' => $request->path(),
                ]);
                
                // Return clean JSON for other errors
                $status = method_exists($e, 'getStatusCode') ? $e->getStatusCode() : 500;
                return response()->json([
                    'message' => 'An error occurred',
                    'error' => config('app.debug') ? $e->getMessage() : 'Internal server error',
                ], $status, ['Content-Type' => 'application/json; charset=utf-8']);
            }
        });
    })->create();
