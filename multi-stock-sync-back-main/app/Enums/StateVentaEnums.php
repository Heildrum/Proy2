<?php

namespace App\Enums; // Define el namespace donde vive este enum (carpeta app/Enums)

enum StateVentaEnums: string // Define un ENUM llamado StateVentaEnums con tipo string
{
    // Cada "case" es un valor posible del estado de una venta
    // El valor a la derecha es lo que se guarda o se muestra (string)

    case FINISHED = 'Finalizado'; // Representa una venta terminada
    case PENDING = 'Pendiente';   // Representa una venta pendiente
    case CANCELLED = 'Cancelado'; // Representa una venta cancelada
    case ISSUED = 'Emitido';      // Representa una venta emitida (probablemente ya generada/documentada)

    public static function values(): array // Método estático que devuelve un array con todos los valores del enum
    {
        // self::cases() obtiene todos los cases del enum (FINISHED, PENDING, etc.)
        // array_column(..., 'value') extrae solo el valor string de cada case
        // Resultado: ['Finalizado', 'Pendiente', 'Cancelado', 'Emitido']
        return array_column(self::cases(), 'value');
    }
}