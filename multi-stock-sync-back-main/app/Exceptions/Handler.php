<?php

namespace App\Exceptions; // Define el namespace donde vive este manejador de excepciones (app/Exceptions)

use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler; // Importa el manejador base de Laravel
use Throwable; // Importa la interfaz Throwable (representa cualquier error o excepción en PHP)

class Handler extends ExceptionHandler // Esta clase extiende el manejador principal de errores de Laravel
{
    /**
     * The list of the inputs that are never flashed to the session on validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        // Estos campos NUNCA se guardan en sesión cuando ocurre un error de validación
        // (por seguridad, especialmente datos sensibles)
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     */
    public function register(): void // Método donde se registran callbacks para manejar errores
    {
        $this->reportable(function (Throwable $e) {
            // Aquí puedes definir qué hacer cuando ocurre un error
            // Ejemplo:
            // - Enviar logs
            // - Notificar a un servicio externo
            // - Debug personalizado

            // Actualmente no hace nada (está vacío)
        });
    }
}