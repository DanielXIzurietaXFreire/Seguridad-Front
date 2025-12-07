import { useState } from "react";
import PageHeader from "../components/ui/PageHeader";
import ContentContainer from "../components/ui/ContentContainer";
import CreateDocumentModal from "../components/ui/CreateDocumentModal";
import SendDocumentModal from "../components/ui/SendDocumentModal";
import UploadFileModal from "../components/ui/UploadFileModal";
import Button from "../components/ui/Button";
import { toast } from "react-toastify";
import { useDocumentActions } from "../hooks/useDocuments";
import { useAES } from "../hooks/useAES";
import type { CreateDocumentoParams, EnviarDocumentoParams } from "../services/documentService";

const EnviarDocumento = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [currentDocumentId, setCurrentDocumentId] = useState<number | null>(null);
  const [createdDocument, setCreatedDocument] = useState<any | null>(null);
  const [step, setStep] = useState<"create" | "attach" | "send">("create");

  const {
    createDocument,
    attachPDF,
    generateQR,
    sendDocument,
    loading,
  } = useDocumentActions();
  const { encrypt: encryptAES } = useAES();

  const handleCreateDocument = async (data: CreateDocumentoParams) => {
    try {
      const document = await createDocument(data);
      setCreatedDocument(document);
      setCurrentDocumentId(document.id);
      setIsCreateModalOpen(false);
      
      if (data.categoria === "NORMAL") {
        setStep("attach");
        setIsAttachModalOpen(true);
        toast.success("Documento creado. Ahora puedes adjuntar el PDF.");
      } else {
        setStep("send");
        toast.success("Documento creado. Continúa con el envío.");
      }
    } catch (err: any) {
      throw err;
    }
  };

  const handleAttachPDF = async (file: File) => {
    if (!currentDocumentId) {
      toast.error("No hay documento seleccionado.");
      return;
    }

    try {
      let fileToUpload = file;
      
      if (createdDocument?.categoria === "CIFRADO") {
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
        
        await attachPDF(currentDocumentId, fileToUpload, claveInput);
        toast.success("PDF cifrado con AES (frontend) y DES (backend), adjuntado correctamente.");
      } else {
        await attachPDF(currentDocumentId, fileToUpload);
        toast.success("PDF adjuntado correctamente.");
      }
      
      setIsAttachModalOpen(false);
      setStep("send");
    } catch (err: any) {
      toast.error(err.message || "Error al adjuntar PDF.");
    }
  };

  const handleSendDocument = async (data: EnviarDocumentoParams) => {
    if (!currentDocumentId) {
      toast.error("No hay documento seleccionado.");
      return;
    }

    try {
      await generateQR(currentDocumentId);
      await sendDocument(currentDocumentId, data);
      toast.success("Documento enviado correctamente.");
      setIsSendModalOpen(false);
      resetForm();
    } catch (err: any) {
      throw err;
    }
  };

  const resetForm = () => {
    setCurrentDocumentId(null);
    setCreatedDocument(null);
    setStep("create");
  };

  return (
    <div className="flex flex-col flex-1">
      <PageHeader title="Enviar Documento">
        <div className="flex gap-2 items-center">
          {!createdDocument && (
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
          )}
          {createdDocument && step === "attach" && (
            <Button
              label="Adjuntar PDF"
              onClick={() => setIsAttachModalOpen(true)}
              variant="primary"
            />
          )}
          {createdDocument && step === "send" && (
            <Button
              label="Enviar Documento"
              onClick={() => setIsSendModalOpen(true)}
              variant="primary"
            />
          )}
        </div>
      </PageHeader>

      <ContentContainer>
        <div className="bg-white rounded-lg shadow p-6">
          {!createdDocument ? (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">
                Crea un nuevo documento para comenzar
              </p>
              <Button
                label="Crear Documento"
                onClick={() => setIsCreateModalOpen(true)}
                variant="primary"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">{createdDocument.titulo}</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Tipo:</span> {createdDocument.tipo}
                </div>
                <div>
                  <span className="font-medium">Categoría:</span> {createdDocument.categoria}
                </div>
                <div>
                  <span className="font-medium">Estado:</span> {createdDocument.estado}
                </div>
              </div>

              {step === "attach" && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-yellow-800">
                    Debes adjuntar un PDF antes de enviar el documento.
                  </p>
                </div>
              )}

              {step === "send" && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
                  <p className="text-green-800">
                    El documento está listo para ser enviado. Selecciona los destinatarios.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </ContentContainer>

      <CreateDocumentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateDocument}
      />

      <UploadFileModal
        isOpen={isAttachModalOpen}
        onClose={() => setIsAttachModalOpen(false)}
        onUpload={handleAttachPDF}
        accept="application/pdf"
        title="Adjuntar PDF"
      />

      {currentDocumentId && (
        <SendDocumentModal
          isOpen={isSendModalOpen}
          onClose={() => setIsSendModalOpen(false)}
          onSubmit={handleSendDocument}
          documentId={currentDocumentId}
          loading={loading}
        />
      )}
    </div>
  );
};

export default EnviarDocumento;

