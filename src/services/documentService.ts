import { customFetch } from "./customFetch";

const API_URL = 'http://localhost:8000/api/documentos/documentos/';

export interface DestinatarioInfo {
  id: number;
  username: string;
  email: string;
}

export interface PermisoDocumento {
  id: number;
  usuario: number;
  usuario_username: string;
  usuario_email: string;
  permiso: 'LECTURA' | 'ESCRITURA' | 'LECTURA_ESCRITURA';
  fecha_asignacion: string;
}

export interface Documento {
  id: number;
  titulo: string;
  contenido: string;
  tipo: 'OFICIO' | 'MEMORANDO';
  categoria: 'NORMAL' | 'CIFRADO';
  estado: 'ELABORACION' | 'ENVIADO' | 'RECIBIDO' | 'NO_ENVIADO' | 'BORRADOR';
  es_borrador: boolean;
  archivo_pdf?: string | null;
  firmado_qr?: string | null;
  clave_cifrado?: string | null;
  autor: number;
  autor_username: string;
  destinatarios: number[];
  destinatarios_info: DestinatarioInfo[];
  permisos: PermisoDocumento[];
  fecha_creacion: string;
  fecha_modificacion: string;
  fecha_envio?: string | null;
}

export interface DocumentoList {
  id: number;
  titulo: string;
  titulo_masked: string;
  contenido_masked: string;
  tipo: 'OFICIO' | 'MEMORANDO';
  categoria: 'NORMAL' | 'CIFRADO';
  estado: 'ELABORACION' | 'ENVIADO' | 'RECIBIDO' | 'NO_ENVIADO' | 'BORRADOR';
  es_borrador: boolean;
  autor_username: string;
  fecha_creacion: string;
  fecha_envio?: string | null;
}

export interface CreateDocumentoParams {
  titulo: string;
  contenido: string;
  tipo: 'OFICIO' | 'MEMORANDO';
  categoria: 'NORMAL' | 'CIFRADO';
  clave?: string;
}

export interface EnviarDocumentoParams {
  destinatarios: number[];
}

export interface AsignarPermisosParams {
  usuario_id: number;
  permiso: 'LECTURA' | 'ESCRITURA' | 'LECTURA_ESCRITURA';
}

export const createDocumentService = async (
  data: CreateDocumentoParams,
  token: string,
  logout?: () => void
): Promise<Documento> => {
  console.log('==========================================');
  console.log('createDocumentService - INICIO');
  console.log('==========================================');
  console.log('createDocumentService - URL:', API_URL);
  console.log('createDocumentService - Data:', data);
  console.log('createDocumentService - Token presente:', !!token);
  console.log('createDocumentService - Token:', token ? token.substring(0, 20) + '...' : 'NO HAY TOKEN');
  
  try {
    console.log('createDocumentService - Preparando petición...');
    
    const requestOptions: RequestInit = {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    };
    
    console.log('createDocumentService - Opciones de petición:', {
      method: requestOptions.method,
      headers: requestOptions.headers,
      bodyLength: requestOptions.body ? String(requestOptions.body).length : 0,
    });
    
    console.log('createDocumentService - Llamando a customFetch...');
    const response = await customFetch(API_URL, requestOptions, logout);
    
    console.log('createDocumentService - Response recibida de customFetch');
    console.log('createDocumentService - Response status:', response.status);
    console.log('createDocumentService - Response ok:', response.ok);
    console.log('createDocumentService - Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      console.error('createDocumentService - Response NO OK');
      let errorMessage = 'Error al crear documento';
      try {
        const errorText = await response.text();
        console.error('createDocumentService - Error text (raw):', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
          console.error('createDocumentService - Error data (parsed):', errorData);
        } catch (e) {
          console.error('createDocumentService - No se pudo parsear como JSON, usando texto');
          errorData = { error: errorText };
        }
        
        if (errorData.error) {
          errorMessage = errorData.error;
        } else if (typeof errorData === 'object') {
          const validationErrors = Object.entries(errorData)
            .map(([field, errors]: [string, any]) => {
              const fieldErrors = Array.isArray(errors) ? errors.join(', ') : String(errors);
              return `${field}: ${fieldErrors}`;
            })
            .join('; ');
          errorMessage = validationErrors || errorMessage;
        } else {
          errorMessage = errorText || errorMessage;
        }
      } catch (e) {
        console.error('createDocumentService - Error parsing error response:', e);
        errorMessage = `Error ${response.status}: ${response.statusText}`;
      }
      
      console.error('createDocumentService - Lanzando error:', errorMessage);
      throw new Error(errorMessage);
    }

    console.log('createDocumentService - Response OK, parseando JSON...');
    const result = await response.json();
    console.log('createDocumentService - Result parseado:', result);
    console.log('==========================================');
    console.log('createDocumentService - ÉXITO');
    console.log('==========================================');
    return result;
  } catch (error: any) {
    console.error('==========================================');
    console.error('createDocumentService - ERROR CAPTURADO');
    console.error('==========================================');
    console.error('createDocumentService - Error:', error);
    console.error('createDocumentService - Error message:', error?.message);
    console.error('createDocumentService - Error stack:', error?.stack);
    throw error;
  }
};

export const getDocumentsService = async (
  token: string,
  logout?: () => void
): Promise<DocumentoList[]> => {
  const response = await customFetch(API_URL, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al obtener documentos' }));
    throw new Error(errorData.error || 'Error al obtener documentos');
  }

  return response.json();
};

export const getDocumentService = async (
  documentId: number,
  token: string,
  logout?: () => void
): Promise<Documento> => {
  const response = await customFetch(`${API_URL}${documentId}/`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al obtener documento' }));
    throw new Error(errorData.error || 'Error al obtener documento');
  }

  return response.json();
};

export const updateDocumentService = async (
  documentId: number,
  data: Partial<CreateDocumentoParams>,
  token: string,
  logout?: () => void
): Promise<Documento> => {
  const response = await customFetch(`${API_URL}${documentId}/`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al actualizar documento' }));
    throw new Error(errorData.error || 'Error al actualizar documento');
  }

  return response.json();
};

export const guardarBorradorService = async (
  documentId: number,
  data: Partial<CreateDocumentoParams>,
  token: string,
  logout?: () => void
): Promise<Documento> => {
  const response = await customFetch(`${API_URL}${documentId}/guardar_borrador/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al guardar borrador' }));
    throw new Error(errorData.error || 'Error al guardar borrador');
  }

  return response.json();
};

export const enviarDocumentoService = async (
  documentId: number,
  data: EnviarDocumentoParams,
  token: string,
  logout?: () => void
): Promise<Documento> => {
  const response = await customFetch(`${API_URL}${documentId}/enviar/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al enviar documento' }));
    throw new Error(errorData.error || 'Error al enviar documento');
  }

  const result = await response.json();
  return result.documento || result;
};

export const generarQRService = async (
  documentId: number,
  token: string,
  logout?: () => void
): Promise<{ qr_path: string }> => {
  const response = await customFetch(`${API_URL}${documentId}/generar_qr/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al generar QR' }));
    throw new Error(errorData.error || 'Error al generar QR');
  }

  return response.json();
};

export const adjuntarPDFService = async (
  documentId: number,
  pdfFile: File,
  token: string,
  logout?: () => void,
  clave?: string
): Promise<Documento> => {
  const formData = new FormData();
  formData.append('pdf', pdfFile);
  if (clave) {
    formData.append('clave', clave);
  }

  const response = await customFetch(`${API_URL}${documentId}/adjuntar_pdf/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al adjuntar PDF' }));
    throw new Error(errorData.error || 'Error al adjuntar PDF');
  }

  const result = await response.json();
  return result.documento || result;
};

export const cifrarPDFService = async (
  documentId: number,
  clave: string,
  token: string,
  logout?: () => void
): Promise<{ file_path: string }> => {
  const response = await customFetch(`${API_URL}${documentId}/cifrar_pdf/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ clave }),
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al cifrar PDF' }));
    throw new Error(errorData.error || 'Error al cifrar PDF');
  }

  return response.json();
};

export const descargarPDFService = async (
  documentId: number,
  token: string,
  logout?: () => void
): Promise<Blob> => {
  const response = await customFetch(`${API_URL}${documentId}/descargar/`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al descargar PDF' }));
    throw new Error(errorData.error || 'Error al descargar PDF');
  }

  return response.blob();
};

export const verPDFService = async (
  documentId: number,
  token: string,
  logout?: () => void,
  claveDes?: string
): Promise<Blob> => {
  console.log('verPDFService - Iniciando, documentId:', documentId);
  
  let url = `${API_URL}${documentId}/ver_pdf/`;
  if (claveDes) {
    url += `?clave=${encodeURIComponent(claveDes)}`;
  }
  
  const response = await customFetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  console.log('verPDFService - Response status:', response.status);
  console.log('verPDFService - Response ok:', response.ok);

  if (!response.ok) {
    let errorMessage = 'Error al ver PDF';
    try {
      const errorData = await response.json();
      console.error('verPDFService - Error data:', errorData);
      errorMessage = errorData.error || errorData.detail || errorMessage;
    } catch (e) {
      console.error('verPDFService - Error parsing error response:', e);
      errorMessage = `Error ${response.status}: ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }

  console.log('verPDFService - Response OK, obteniendo blob...');
  const blob = await response.blob();
  console.log('verPDFService - Blob obtenido, tamaño:', blob.size, 'bytes');
  return blob;
};

export const getDocumentosEnviadosService = async (
  token: string,
  logout?: () => void
): Promise<DocumentoList[]> => {
  const response = await customFetch(`${API_URL}enviados/`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al obtener documentos enviados' }));
    throw new Error(errorData.error || 'Error al obtener documentos enviados');
  }

  return response.json();
};

export const getDocumentosRecibidosService = async (
  token: string,
  logout?: () => void
): Promise<DocumentoList[]> => {
  const response = await customFetch(`${API_URL}recibidos/`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al obtener documentos recibidos' }));
    throw new Error(errorData.error || 'Error al obtener documentos recibidos');
  }

  return response.json();
};

export const getBorradoresService = async (
  token: string,
  logout?: () => void
): Promise<DocumentoList[]> => {
  const response = await customFetch(`${API_URL}borradores/`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al obtener borradores' }));
    throw new Error(errorData.error || 'Error al obtener borradores');
  }

  return response.json();
};

export const getDocumentosNoEnviadosService = async (
  token: string,
  logout?: () => void
): Promise<DocumentoList[]> => {
  const response = await customFetch(`${API_URL}no_enviados/`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al obtener documentos no enviados' }));
    throw new Error(errorData.error || 'Error al obtener documentos no enviados');
  }

  return response.json();
};

export const sincronizarDocumentoService = async (
  documentId: number,
  token: string,
  logout?: () => void
): Promise<Documento> => {
  const response = await customFetch(`${API_URL}${documentId}/sincronizar/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al sincronizar documento' }));
    throw new Error(errorData.error || 'Error al sincronizar documento');
  }

  const result = await response.json();
  return result.documento || result;
};

export const asignarPermisosService = async (
  documentId: number,
  data: AsignarPermisosParams,
  token: string,
  logout?: () => void
): Promise<{ permiso: PermisoDocumento }> => {
  const response = await customFetch(`${API_URL}${documentId}/asignar_permisos/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al asignar permisos' }));
    throw new Error(errorData.error || 'Error al asignar permisos');
  }

  return response.json();
};

export const deleteDocumentService = async (
  documentId: number,
  token: string,
  logout?: () => void
): Promise<void> => {
  const response = await customFetch(`${API_URL}${documentId}/`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }, logout);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al eliminar documento' }));
    throw new Error(errorData.error || 'Error al eliminar documento');
  }
};

