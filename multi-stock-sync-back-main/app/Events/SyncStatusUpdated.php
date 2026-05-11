<?php

namespace App\Events; // Define el namespace del evento (app/Events)

use App\Models\SyncStatus; // Importa el modelo SyncStatus (representa estado de sincronización en DB)
use Illuminate\Broadcasting\Channel; // Permite definir el canal por donde se transmite el evento
use Illuminate\Contracts\Broadcasting\ShouldBroadcast; // Interfaz que indica que este evento será transmitido en tiempo real
use Illuminate\Queue\SerializesModels; // Permite serializar modelos para enviarlos correctamente en colas/eventos

class SyncStatusUpdated implements ShouldBroadcast // Este evento se transmitirá automáticamente (broadcast) en tiempo real
{
    use SerializesModels; // Permite que el modelo SyncStatus se pueda convertir y transportar correctamente

    public $syncStatus; // Variable pública que almacenará el estado de sincronización

    public function __construct(SyncStatus $syncStatus) // Constructor que recibe el modelo SyncStatus
    {
        // Guarda el estado de sincronización en la propiedad pública
        // Esto permite usarlo dentro del evento y también enviarlo al frontend
        $this->syncStatus = $syncStatus;
    }

    public function broadcastOn() // Define en qué canal se emitirá el evento
    {
        // Canal público llamado 'sync-status'
        // El frontend debe suscribirse a este canal para escuchar los eventos
        return new Channel('sync-status');
    }

    public function broadcastWith() // Define qué datos se enviarán al frontend
    {
        return [
            // Cantidad de productos procesados
            'processed' => $this->syncStatus->processed_products,

            // Total de productos a procesar
            'total' => $this->syncStatus->total_products,

            // Estado actual del proceso (ej: pendiente, en progreso, terminado)
            'status' => $this->syncStatus->status
        ];
    }
}