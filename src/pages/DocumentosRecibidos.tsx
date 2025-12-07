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
import Button from "../components/ui/Button";
import { useDocumentActions } from "../hooks/useDocuments";
import { useDocument } from "../hooks/useDocuments";
import { useAES } from "../hooks/useAES";
import { getDocumentService } from "../services/documentService";
import { useAuth } from "../context/AuthContext";
import type { DocumentoList, CreateDocumentoParams } from "../services/documentService";

const DocumentosRecibidos = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isRespondModalOpen, setIsRespondModalOpen] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);

  const { documents, searchDocuments, loading, error, refresh } = useDocuments("recibidos");
  const { viewPDF, createDocument } = useDocumentActions();
  const { document: selectedDocument } = useDocument(selectedDocumentId);
  const { decrypt: decryptAES } = useAES();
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
      
      let claveDes: string | undefined;
      
      // Si el documento es CIFRADO, pedir la clave DES
      if (doc.categoria === "CIFRADO") {
        const claveInput = prompt("Ingresa la clave de descifrado DES (8 caracteres):");
        if (!claveInput) {
          toast.error("Se requiere una clave para ver documentos cifrados.");
          return;
        }
        if (claveInput.length !== 8) {
          toast.error("La clave debe tener exactamente 8 caracteres.");
          return;
        }
        claveDes = claveInput;
      }
      
      try {
        let blob = await viewPDF(doc.id, claveDes);
        console.log("Blob recibido, tamaño:", blob.size);
        
        // Si es CIFRADO, también necesita descifrado AES después del DES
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
            // El backend ya descifra el contenido con AES si es CIFRADO
            // Solo usamos el contenido directamente
            let titulo = documentoCompleto.titulo;
            let contenido = documentoCompleto.contenido;
            
            // Si por alguna razón el contenido aún parece cifrado (tiene caracteres no imprimibles),
            // intentar descifrarlo en el frontend como fallback
            if (documentoCompleto.categoria === "CIFRADO") {
              // Verificar si el contenido parece estar cifrado (contiene caracteres no ASCII comunes)
              const pareceCifrado = /[^\x20-\x7E\n\r\t]/.test(contenido) && contenido.length > 0;
              
              if (pareceCifrado) {
                try {
                  toast.info("Descifrando contenido con AES...");
                  
                  // El contenido viene cifrado, intentar descifrarlo
                  const decoder = new TextDecoder('latin1');
                  const encoder = new TextEncoder();
                  
                  // Convertir el string a bytes usando latin1
                  const tituloBytes = decoder.encode(titulo);
                  const contenidoBytes = decoder.encode(contenido);
                  
                  // Intentar descifrar con AES
                  const tituloDecrypted = await decryptAES(new Uint8Array(tituloBytes));
                  const contenidoDecrypted = await decryptAES(new Uint8Array(contenidoBytes));
                  
                  if (tituloDecrypted && contenidoDecrypted) {
                    const utf8Decoder = new TextDecoder('utf-8');
                    titulo = utf8Decoder.decode(tituloDecrypted);
                    contenido = utf8Decoder.decode(contenidoDecrypted);
                    console.log("Contenido descifrado con AES en frontend (fallback)");
                  }
                } catch (aesError: any) {
                  console.error("Error al descifrar contenido AES en frontend:", aesError);
                  // Continuar con el contenido tal como viene
                }
              } else {
                console.log("Contenido ya descifrado por el backend");
              }
            }
            
            // Crear un objeto blob con el contenido HTML del documento
            const contenidoHTML = `
              <!DOCTYPE html>
              <html>
                <head>
                  <meta charset="UTF-8">
                  <title>${titulo}</title>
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
                  <h1>${titulo}</h1>
                  <div class="meta">
                    <strong>Autor:</strong> ${documentoCompleto.autor_username}<br>
                    <strong>Fecha:</strong> ${new Date(documentoCompleto.fecha_creacion).toLocaleString('es-ES')}<br>
                    <strong>Categoría:</strong> ${documentoCompleto.categoria}<br>
                    <strong>Estado:</strong> ${documentoCompleto.estado}
                  </div>
                  <div class="contenido">${contenido}</div>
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

  const handleRespond = (doc: DocumentoList) => {
    if (doc.tipo !== "OFICIO") {
      toast.warning("Solo los documentos de tipo Oficio pueden ser respondidos.");
      return;
    }
    setSelectedDocumentId(doc.id);
    setIsRespondModalOpen(true);
  };

  const handleCreateResponse = async (data: CreateDocumentoParams) => {
    try {
      await createDocument({
        ...data,
        titulo: `Respuesta a: ${selectedDocument?.titulo || ""}`,
      });
      toast.success("Documento de respuesta creado correctamente.");
      setIsRespondModalOpen(false);
      setSelectedDocumentId(null);
      refresh();
    } catch (err: any) {
      throw err;
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <PageHeader title="Documentos Recibidos">
        <div className="flex gap-2 items-center">
          <SearchBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            placeholder="Buscar documentos recibidos..."
          />
        </div>
      </PageHeader>

      <ContentContainer>
        <GenericList
          items={filteredDocuments}
          isLoading={loading}
          emptyMessage="No hay documentos recibidos."
          renderItem={(doc) => (
            <DocumentCard
              key={doc.id}
              {...doc}
              onView={() => handleViewDocument(doc)}
              onRespond={() => handleRespond(doc)}
              canRespond={doc.tipo === "OFICIO"}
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

      {selectedDocument && (
        <CreateDocumentModal
          isOpen={isRespondModalOpen}
          onClose={() => {
            setIsRespondModalOpen(false);
            setSelectedDocumentId(null);
          }}
          onSubmit={handleCreateResponse}
          initialData={{
            tipo: "OFICIO",
            categoria: "NORMAL",
          }}
        />
      )}
    </div>
  );
};

export default DocumentosRecibidos;

