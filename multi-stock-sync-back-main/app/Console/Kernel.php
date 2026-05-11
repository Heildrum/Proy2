<?php

namespace App\Console; // Define el namespace (ubicación lógica) de esta clase dentro del proyecto

use Illuminate\Console\Scheduling\Schedule; // Importa la clase Schedule, que permite programar tareas automáticas
use Illuminate\Foundation\Console\Kernel as ConsoleKernel; // Importa el Kernel base de Laravel para extenderlo

class Kernel extends ConsoleKernel // Esta clase extiende el Kernel de Laravel para personalizar comportamiento en consola
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void // Método donde se definen las tareas automáticas (cron jobs)
    {
        // Programa un Job (tarea en segundo plano)
        // \App\Jobs\RefresherConnections es una clase ubicada en app/Jobs/
        // ->hourly() indica que se ejecuta cada hora automáticamente
        $schedule->job(new \App\Jobs\RefresherConnections)->hourly();
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void // Método que registra comandos personalizados de consola
    {
        // Carga automáticamente todos los comandos definidos en la carpeta:
        // app/Console/Commands
        $this->load(__DIR__.'/Commands');

        // Incluye el archivo routes/console.php
        // Aquí se pueden definir comandos de consola adicionales de forma rápida
        require base_path('routes/console.php');
    }
}
