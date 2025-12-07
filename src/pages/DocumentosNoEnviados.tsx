import { useState, useEffect, useMemo } from "react";
import SearchBar from "../components/ui/SearchBar";
import GenericList from "../components/ui/GenericList";
import PageHeader from "../components/ui/PageHeader";
import ContentContainer from "../components/ui/ContentContainer";
import { useDocuments } from "../hooks/useDocuments";
import { toast } from "react-toastify";
import DocumentCard from "../components/ui/DocumentCard";
import DocumentViewerModal from "../components/ui/DocumentViewerModal";
import { useDocumentActions } from "../hooks/useDocuments";
import type { DocumentoList } from "../services/documentService";

const DocumentosNoEnviados = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);

  const { documents, searchDocuments, loading, error, refresh } = useDocuments("no_enviados");
  const { viewPDF, syncDocument } = useDocumentActions();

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
      const blob = await viewPDF(doc.id);
      const url = URL.createObjectURL(blob);
      setFileUrl(url);
      setFileName(doc.titulo);
      setMimeType("application/pdf");
      setIsViewerOpen(true);
    } catch (err: any) {
      toast.error(err.message || "Error al ver documento.");
    }
  };

  const handleSyncDocument = async (doc: DocumentoList) => {
    try {
      await syncDocument(doc.id);
      toast.success("Documento sincronizado correctamente.");
      refresh();
    } catch (err: any) {
      toast.error(err.message || "Error al sincronizar documento.");
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <PageHeader title="Documentos No Enviados">
        <div className="flex gap-2 items-center">
          <SearchBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            placeholder="Buscar documentos no enviados..."
          />
        </div>
      </PageHeader>

      <ContentContainer>
        <GenericList
          items={filteredDocuments}
          isLoading={loading}
          emptyMessage="No hay documentos no enviados."
          renderItem={(doc) => (
            <DocumentCard
              key={doc.id}
              {...doc}
              onView={() => handleViewDocument(doc)}
              onSync={() => handleSyncDocument(doc)}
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
    </div>
  );
};

export default DocumentosNoEnviados;

