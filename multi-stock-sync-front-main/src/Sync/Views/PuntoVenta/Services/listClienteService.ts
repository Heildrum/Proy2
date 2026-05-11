
import axiosInstance from '../../../../axiosConfig';
import axios from 'axios';
import { client} from '../Types/clienteTypes';

//aqui se llama a la api
export const ListClienteService = {
  // Función para obtener la lista de clientes devuelve un array de clientes
  async getListCliente(page: number = 1, limit: number = 50, search: string = ''): Promise<{ data: client[], total: number, last_page: number }> {
    try {
      // Realizar la solicitud GET a la API
      const url = `${import.meta.env.VITE_API_URL}/clients-all`;
      const response = await axiosInstance.get(url, {
        params: { page, limit, search },
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });

      
      // en caso que la respuesta venga con un formato diferente al esperado
      if (!response.data || !Array.isArray(response.data.data)) {
        throw new Error("Estructura de respuesta inválida.");
      }

      // devuelve los clientes paginados
      return {
        data: response.data.data,
        total: response.data.total,
        last_page: response.data.last_page
      };
    } catch (error) {
      console.error("Error al obtener Clientes:", error);

      // Manejo personalizado de errores según tipo y código HTTP
      if (axios.isAxiosError(error) && error.response) {
        // Error 500 con mensaje específico sobre "Target class"
        if (
          error.response?.status === 500 &&
          error.response.data?.message?.includes("Target class")
        ) {
          throw new Error(
            "Error en el servidor: Configuración incorrecta del controlador"
          );
        }
        // Error de permisos
        if (error.response.status === 403) {
          throw new Error("Acceso denegado. Por favor verifique sus permisos.");
        }
        // Error de ruta no encontrada
        if (error.response.status === 404) {
          throw new Error(
            "Error en el servidor: Configuración incorrecta del controlador, contacte al adminsitrador."
          );
        }
        // Otro error con mensaje desde el servidor
        throw new Error(
          error.response.data.message || "Error al obtener envíos próximos"
        );
      }

      // Error genérico (posiblemente de red)
      throw new Error("Error inesperado al obtener envíos próximos");
    }
  },
};
