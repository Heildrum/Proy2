<?php

/*
|--------------------------------------------------------------------------
| Create The Application
|--------------------------------------------------------------------------
|
| Aquí se crea la instancia principal de la aplicación Laravel.
| Esta instancia es el "contenedor" que une todos los componentes del sistema.
| También funciona como IoC container (Inversion of Control),
| donde Laravel gestiona dependencias automáticamente.
|
*/

// Se crea la aplicación Laravel
// $_ENV['APP_BASE_PATH'] puede definir una ruta base personalizada
// dirname(__DIR__) apunta al directorio raíz del proyecto
$app = new Illuminate\Foundation\Application(
    $_ENV['APP_BASE_PATH'] ?? dirname(__DIR__)
);

/*
|--------------------------------------------------------------------------
| Bind Important Interfaces
|--------------------------------------------------------------------------
|
| Aquí se registran (bind) interfaces importantes dentro del contenedor.
| Esto permite que Laravel sepa qué clase usar cuando necesita resolver algo.
|
| Los "Kernel" manejan las solicitudes:
| - HTTP → peticiones web (API, navegador)
| - Console → comandos artisan (CLI)
|
*/

// Se enlaza el Kernel HTTP (maneja requests web/API)
$app->singleton(
    Illuminate\Contracts\Http\Kernel::class, // Interfaz
    App\Http\Kernel::class // Implementación real
);

// Se enlaza el Kernel de consola (comandos artisan)
$app->singleton(
    Illuminate\Contracts\Console\Kernel::class,
    App\Console\Kernel::class
);

// Se enlaza el manejador global de errores/excepciones
$app->singleton(
    Illuminate\Contracts\Debug\ExceptionHandler::class,
    App\Exceptions\Handler::class
);

/*
|--------------------------------------------------------------------------
| Return The Application
|--------------------------------------------------------------------------
|
| Se retorna la instancia de la aplicación.
| Esto permite que otros scripts (como index.php o artisan)
| utilicen esta aplicación ya configurada.
|
*/

return $app;