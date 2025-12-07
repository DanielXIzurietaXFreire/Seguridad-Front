import { useState, useEffect, useMemo } from "react";
import SearchBar from "../components/ui/SearchBar";
import GenericList from "../components/ui/GenericList";
import PageHeader from "../components/ui/PageHeader";
import ContentContainer from "../components/ui/ContentContainer";
import { useDocuments } from "../hooks/useDocuments";
import { toast } from "react-toastify";
import DocumentCard from "../components/ui/DocumentCard";
import DocumentViewerModal from "../components/ui/DocumentViewerModal";
import CreateDocumentModal from "../components/ui/CreateDocumentModal";
import UploadFileModal from "../components/ui/UploadFileModal";
import Button from "../components/ui/Button";
import { useDocumentActions, useDocument } from "../hooks/useDocuments";
import { useAES } from "../hooks/useAES";
import { getDocumentService } from "../services/documentService";
import { useAuth } from "../context/AuthContext";
import type { CreateDocumentoParams, DocumentoList } from "../services/documentService";

const DocumentosEnElaboracion = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);

  const { documents, searchDocuments, loading, error, refresh } = useDocuments("borradores");
  const { createDocument, updateDocument, viewPDF, deleteDocument, attachPDF, loading: actionsLoading } = useDocumentActions();
  const { document: selectedDocument, refresh: refreshDocument } = useDocument(selectedDocumentId);
  const { encrypt: encryptAES, decrypt: decryptAES } = useAES();
  const { token, logout } = useAuth();

  const filteredDocuments = useMemo(
    () => searchDocuments(searchTerm),
    [searchTerm, documents]
  );

  useEffect(() => {
    if (error) {
      toast.error(`Error: ${error}`);
    }
  }, [error]);

  const handleViewDocument = async (doc: DocumentoList) => {
    try {
      console.log("Intentando ver documento ID:", doc.id);
      
      try {
        let blob = await viewPDF(doc.id);
        console.log("Blob recibido, tamaño:", blob.size);
        
        if (doc.categoria === "CIFRADO") {
          toast.info("Descifrando PDF con AES en el frontend...");
          
          const arrayBuffer = await blob.arrayBuffer();
          const bytes = new Uint8Array(arrayBuffer);
          
          const decryptedBytes = await decryptAES(bytes);
          if (!decryptedBytes) {
            toast.error("Error al descifrar el PDF con AES.");
            return;
          }
          
          blob = new Blob([decryptedBytes], { type: "application/pdf" });
        }
        
        const url = URL.createObjectURL(blob);
        setFileUrl(url);
        setFileName(doc.titulo);
        setMimeType("application/pdf");
        setIsViewerOpen(true);
      } catch (pdfError: any) {
        // Si no hay PDF, obtener los detalles del documento y mostrar el contenido
        if (pdfError.message?.includes("no tiene PDF") || pdfError.message?.includes("No tiene PDF")) {
          console.log("No hay PDF, obteniendo detalles del documento para mostrar contenido...");
          
          if (!token) {
            toast.error("No hay sesión activa");
            return;
          }
          
          const documentoCompleto = await getDocumentService(doc.id, token, logout);
          
          if (documentoCompleto) {
            // Crear un objeto blob con el contenido HTML del documento
            const contenidoHTML = `
              <!DOCTYPE html>
              <html>
                <head>
                  <meta charset="UTF-8">
                  <title>${documentoCompleto.titulo}</title>
                  <style>
                    body {
                      font-family: Arial, sans-serif;
                      max-width: 800px;
                      margin: 40px auto;
                      padding: 20px;
                      line-height: 1.6;
                    }
                    h1 {
                      color: #333;
                      border-bottom: 2px solid #4CAF50;
                      padding-bottom: 10px;
                    }
                    .meta {
                      color: #666;
                      font-size: 14px;
                      margin: 20px 0;
                    }
                    .contenido {
                      margin-top: 30px;
                      white-space: pre-wrap;
                      text-align: justify;
                    }
                    .tipo {
                      text-transform: uppercase;
                      color: #4CAF50;
                      font-weight: bold;
                      margin-bottom: 10px;
                    }
                  </style>
                </head>
                <body>
                  <div class="tipo">${documentoCompleto.tipo}</div>
                  <h1>${documentoCompleto.titulo}</h1>
                  <div class="meta">
                    <strong>Autor:</strong> ${documentoCompleto.autor_username}<br>
                    <strong>Fecha:</strong> ${new Date(documentoCompleto.fecha_creacion).toLocaleString('es-ES')}<br>
                    <strong>Categoría:</strong> ${documentoCompleto.categoria}<br>
                    <strong>Estado:</strong> ${documentoCompleto.estado}
                  </div>
                  <div class="contenido">${documentoCompleto.contenido}</div>
                </body>
              </html>
            `;
            
            const blob = new Blob([contenidoHTML], { type: "text/html" });
            const url = URL.createObjectURL(blob);
            
            setFileUrl(url);
            setFileName(doc.titulo);
            setMimeType("text/html");
            setIsViewerOpen(true);
            
            toast.info("Mostrando contenido del documento (no hay PDF adjunto)");
          } else {
            throw new Error("No se pudieron obtener los detalles del documento");
          }
        } else {
          throw pdfError;
        }
      }
    } catch (err: any) {
      console.error("Error al ver documento:", err);
      const errorMessage = err.message || "Error al ver documento.";
      toast.error(errorMessage);
    }
  };

  const handleEditDocument = (doc: DocumentoList) => {
    setSelectedDocumentId(doc.id);
    setIsEditModalOpen(true);
  };

  const handleDeleteDocument = async (doc: DocumentoList) => {
    if (!window.confirm(`¿Estás seguro de eliminar "${doc.titulo}"?`)) {
      return;
    }

    try {
      await deleteDocument(doc.id);
      toast.success("Documento eliminado correctamente.");
      refresh();
    } catch (err: any) {
      toast.error(err.message || "Error al eliminar documento.");
    }
  };

  const handleCreateDocument = async (data: CreateDocumentoParams) => {
    try {
      console.log("=== INICIO CREAR DOCUMENTO ===");
      console.log("Datos a enviar:", data);
      
      const result = await createDocument(data);
      
      console.log("=== DOCUMENTO CREADO EXITOSAMENTE ===");
      console.log("Resultado:", result);
      console.log("ID del documento:", result?.id);
      
      toast.success("Documento creado correctamente.");
      
      console.log("Refrescando lista de documentos...");
      await refresh();
      
      console.log("Lista refrescada. Documentos actuales:", documents.length);
      console.log("=== FIN CREAR DOCUMENTO ===");
    } catch (err: any) {
      console.error("=== ERROR EN CREAR DOCUMENTO ===");
      console.error("Error completo:", err);
      console.error("Mensaje de error:", err?.message);
      console.error("Stack:", err?.stack);
      toast.error(err?.message || "Error al crear documento.");
      throw err;
    }
  };

  const handleUpdateDocument = async (data: CreateDocumentoParams) => {
    if (!selectedDocumentId) return;
    
    try {
      await updateDocument(selectedDocumentId, data);
      toast.success("Documento actualizado correctamente.");
      refresh();
      setIsEditModalOpen(false);
      setSelectedDocumentId(null);
    } catch (err: any) {
      throw err;
    }
  };

  const handleAttachPDF = (doc: DocumentoList) => {
    setSelectedDocumentId(doc.id);
    setIsAttachModalOpen(true);
  };

  const handleUploadPDF = async (file: File) => {
    if (!selectedDocumentId) return;
    
    try {
      const selectedDoc = documents.find(d => d.id === selectedDocumentId);
      let fileToUpload = file;
      
      if (selectedDoc?.categoria === "CIFRADO") {
        const claveInput = prompt("Ingresa la clave de cifrado DES (8 caracteres):");
        if (!claveInput) {
          toast.error("Se requiere una clave para documentos cifrados.");
          return;
        }
        if (claveInput.length !== 8) {
          toast.error("La clave debe tener exactamente 8 caracteres.");
          return;
        }
        
        toast.info("Cifrando PDF con AES en el frontend...");
        
        const arrayBuffer = await file.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);
        
        const encryptedBytes = await encryptAES(bytes);
        if (!encryptedBytes) {
          toast.error("Error al cifrar el PDF con AES.");
          return;
        }
        
        const encryptedBlob = new Blob([encryptedBytes], { type: "application/pdf" });
        fileToUpload = new File([encryptedBlob], file.name, { type: "application/pdf" });
        
        await attachPDF(selectedDocumentId, fileToUpload, claveInput);
        toast.success("PDF cifrado con AES (frontend) y DES (backend), adjuntado correctamente.");
      } else {
        await attachPDF(selectedDocumentId, fileToUpload);
        toast.success("PDF adjuntado correctamente.");
      }
      
      setIsAttachModalOpen(false);
      setSelectedDocumentId(null);
      refresh();
    } catch (err: any) {
      toast.error(err.message || "Error al adjuntar PDF.");
      throw err;
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <PageHeader title="Documentos en Elaboración">
        <div className="flex gap-2 items-center">
          <Button
            label="Crear Documento"
            onClick={() => setIsCreateModalOpen(true)}
            variant="primary"
            iconLeft={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            }
          />
          <SearchBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            placeholder="Buscar documentos..."
          />
        </div>
      </PageHeader>

      <ContentContainer>
        <GenericList
          items={filteredDocuments}
          isLoading={loading}
          emptyMessage="No hay documentos en elaboración."
          renderItem={(doc) => (
            <DocumentCard
              key={doc.id}
              {...doc}
              onView={() => handleViewDocument(doc)}
              onEdit={() => handleEditDocument(doc)}
              onDelete={() => handleDeleteDocument(doc)}
              onAttachPDF={() => handleAttachPDF(doc)}
            />
          )}
        />
      </ContentContainer>

      <DocumentViewerModal
        isOpen={isViewerOpen}
        onClose={() => {
          setIsViewerOpen(false);
          if (fileUrl) URL.revokeObjectURL(fileUrl);
          setFileUrl(null);
          setFileName(null);
          setMimeType(null);
        }}
        fileUrl={fileUrl || ""}
        fileName={fileName || "Documento"}
        mimeType={mimeType || ""}
      />

      <CreateDocumentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateDocument}
      />

      {selectedDocument && (
        <CreateDocumentModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedDocumentId(null);
          }}
          onSubmit={handleUpdateDocument}
          initialData={{
            titulo: selectedDocument.titulo,
            contenido: selectedDocument.contenido,
            tipo: selectedDocument.tipo,
            categoria: selectedDocument.categoria,
          }}
          isEdit={true}
        />
      )}

      <UploadFileModal
        isOpen={isAttachModalOpen}
        onClose={() => {
          setIsAttachModalOpen(false);
          setSelectedDocumentId(null);
        }}
        onUpload={handleUploadPDF}
        accept="application/pdf"
        title="Adjuntar PDF al documento"
      />
    </div>
  );
};

export default DocumentosEnElaboracion;

