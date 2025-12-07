import { useState, useEffect } from "react";
import { useAuth } from "../Context/AuthContext";
import {
  getDocumentsService,
  getDocumentosEnviadosService,
  getDocumentosRecibidosService,
  getBorradoresService,
  getDocumentosNoEnviadosService,
  getDocumentService,
  createDocumentService,
  updateDocumentService,
  guardarBorradorService,
  enviarDocumentoService,
  generarQRService,
  adjuntarPDFService,
  cifrarPDFService,
  descargarPDFService,
  verPDFService,
  sincronizarDocumentoService,
  asignarPermisosService,
  deleteDocumentService,
  type Documento,
  type DocumentoList,
  type CreateDocumentoParams,
  type EnviarDocumentoParams,
  type AsignarPermisosParams,
} from "../services/documentService";

export type DocumentListType = 'all' | 'enviados' | 'recibidos' | 'borradores' | 'no_enviados';

export const useDocuments = (listType: DocumentListType = 'all') => {
  const [documents, setDocuments] = useState<DocumentoList[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { token, logout } = useAuth();

  const fetchDocuments = async () => {
    if (!token) {
      setError("No hay sesión activa.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      let documentsData: DocumentoList[];

      switch (listType) {
        case 'enviados':
          documentsData = await getDocumentosEnviadosService(token, logout);
          break;
        case 'recibidos':
          documentsData = await getDocumentosRecibidosService(token, logout);
          break;
        case 'borradores':
          documentsData = await getBorradoresService(token, logout);
          break;
        case 'no_enviados':
          documentsData = await getDocumentosNoEnviadosService(token, logout);
          break;
        default:
          documentsData = await getDocumentsService(token, logout);
      }

      setDocuments(documentsData);
    } catch (err: any) {
      setError(err.message || "Error al cargar documentos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [listType, token]);

  const searchDocuments = (term: string): DocumentoList[] => {
    if (!term.trim()) return documents;
    const lowerTerm = term.toLowerCase();
    return documents.filter(
      (doc) =>
        doc.titulo.toLowerCase().includes(lowerTerm) ||
        doc.tipo.toLowerCase().includes(lowerTerm) ||
        doc.autor_username.toLowerCase().includes(lowerTerm)
    );
  };

  return {
    documents,
    loading,
    error,
    refresh: fetchDocuments,
    searchDocuments,
  };
};

export const useDocument = (documentId: number | null) => {
  const [document, setDocument] = useState<Documento | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { token, logout } = useAuth();

  const fetchDocument = async () => {
    if (!token || !documentId) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const documentData = await getDocumentService(documentId, token, logout);
      setDocument(documentData);
    } catch (err: any) {
      setError(err.message || "Error al cargar documento.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (documentId) {
      fetchDocument();
    }
  }, [documentId, token]);

  return {
    document,
    loading,
    error,
    refresh: fetchDocument,
  };
};

export const useDocumentActions = () => {
  const { token, logout } = useAuth();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createDocument = async (data: CreateDocumentoParams): Promise<Documento> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      console.log("createDocument hook - Datos enviados:", data);
      console.log("createDocument hook - Token presente:", !!token);
      const result = await createDocumentService(data, token, logout);
      console.log("createDocument hook - Resultado exitoso:", result);
      return result;
    } catch (err: any) {
      console.error("createDocument hook - Error capturado:", err);
      const errorMessage = err?.message || err?.error || "Error al crear documento.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateDocument = async (documentId: number, data: Partial<CreateDocumentoParams>): Promise<Documento> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      const result = await updateDocumentService(documentId, data, token, logout);
      return result;
    } catch (err: any) {
      const errorMessage = err.message || "Error al actualizar documento.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const saveDraft = async (documentId: number, data: Partial<CreateDocumentoParams>): Promise<Documento> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      const result = await guardarBorradorService(documentId, data, token, logout);
      return result;
    } catch (err: any) {
      const errorMessage = err.message || "Error al guardar borrador.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const sendDocument = async (documentId: number, data: EnviarDocumentoParams): Promise<Documento> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      const result = await enviarDocumentoService(documentId, data, token, logout);
      return result;
    } catch (err: any) {
      const errorMessage = err.message || "Error al enviar documento.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const generateQR = async (documentId: number): Promise<string> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      const result = await generarQRService(documentId, token, logout);
      return result.qr_path;
    } catch (err: any) {
      const errorMessage = err.message || "Error al generar QR.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const attachPDF = async (documentId: number, pdfFile: File, clave?: string): Promise<Documento> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      const result = await adjuntarPDFService(documentId, pdfFile, token, logout, clave);
      return result;
    } catch (err: any) {
      const errorMessage = err.message || "Error al adjuntar PDF.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const encryptPDF = async (documentId: number, clave: string): Promise<string> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      const result = await cifrarPDFService(documentId, clave, token, logout);
      return result.file_path;
    } catch (err: any) {
      const errorMessage = err.message || "Error al cifrar PDF.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async (documentId: number): Promise<Blob> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      const result = await descargarPDFService(documentId, token, logout);
      return result;
    } catch (err: any) {
      const errorMessage = err.message || "Error al descargar PDF.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const viewPDF = async (documentId: number, claveDes?: string): Promise<Blob> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      const result = await verPDFService(documentId, token, logout, claveDes);
      return result;
    } catch (err: any) {
      const errorMessage = err.message || "Error al ver PDF.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const syncDocument = async (documentId: number): Promise<Documento> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      const result = await sincronizarDocumentoService(documentId, token, logout);
      return result;
    } catch (err: any) {
      const errorMessage = err.message || "Error al sincronizar documento.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const assignPermissions = async (documentId: number, data: AsignarPermisosParams): Promise<void> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      await asignarPermisosService(documentId, data, token, logout);
    } catch (err: any) {
      const errorMessage = err.message || "Error al asignar permisos.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (documentId: number): Promise<void> => {
    if (!token) throw new Error("No hay sesión activa.");
    
    try {
      setLoading(true);
      setError(null);
      await deleteDocumentService(documentId, token, logout);
    } catch (err: any) {
      const errorMessage = err.message || "Error al eliminar documento.";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    createDocument,
    updateDocument,
    saveDraft,
    sendDocument,
    generateQR,
    attachPDF,
    encryptPDF,
    downloadPDF,
    viewPDF,
    syncDocument,
    assignPermissions,
    deleteDocument,
    loading,
    error,
  };
};

