import type { FC } from "react";
import { useState } from "react";
import Modal from "./Modal";
import Button from "./Button";
import { useAES } from "../../hooks/useAES";
import type { CreateDocumentoParams } from "../../services/documentService";

interface CreateDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateDocumentoParams) => Promise<void>;
  initialData?: Partial<CreateDocumentoParams>;
  isEdit?: boolean;
}

const CreateDocumentModal: FC<CreateDocumentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isEdit = false,
}) => {
  const [formData, setFormData] = useState<CreateDocumentoParams>({
    titulo: initialData?.titulo || "",
    contenido: initialData?.contenido || "",
    tipo: initialData?.tipo || "OFICIO",
    categoria: initialData?.categoria || "NORMAL",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { encrypt: encryptAES } = useAES();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log("==========================================");
    console.log("BOTON CREAR PRESIONADO - INICIO");
    console.log("==========================================");
    console.log("Datos del formulario:", formData);
    
    if (!formData.titulo.trim() || !formData.contenido.trim()) {
      console.warn("Validación fallida: título o contenido vacío");
      setError("El título y contenido son requeridos.");
      alert("Error: El título y contenido son requeridos.");
      return;
    }

    console.log("Validación pasada, iniciando creación...");
    
    let datosParaEnviar = { ...formData };
    
    if (formData.categoria === "CIFRADO") {
      const claveInput = prompt("Ingresa la clave de cifrado DES (8 caracteres):");
      if (!claveInput) {
        setError("Se requiere una clave para documentos cifrados.");
        return;
      }
      if (claveInput.length !== 8) {
        setError("La clave debe tener exactamente 8 caracteres.");
        return;
      }
      datosParaEnviar.clave = claveInput;
      
      try {
        console.log("Cifrando título y contenido con AES...");
        
        const encoder = new TextEncoder();
        
        const tituloBytes = encoder.encode(datosParaEnviar.titulo);
        const contenidoBytes = encoder.encode(datosParaEnviar.contenido);
        
        const tituloEncrypted = await encryptAES(tituloBytes);
        const contenidoEncrypted = await encryptAES(contenidoBytes);
        
        if (!tituloEncrypted || !contenidoEncrypted) {
          setError("Error al cifrar el contenido con AES.");
          return;
        }
        
        // Convertir los bytes cifrados a base64 para evitar problemas de codificación
        const tituloBase64 = btoa(String.fromCharCode(...tituloEncrypted));
        const contenidoBase64 = btoa(String.fromCharCode(...contenidoEncrypted));
        
        datosParaEnviar.titulo = tituloBase64;
        datosParaEnviar.contenido = contenidoBase64;
        
        console.log("Contenido cifrado con AES correctamente");
      } catch (err: any) {
        console.error("Error al cifrar con AES:", err);
        setError("Error al cifrar el contenido con AES.");
        return;
      }
    }
    
    try {
      setIsSubmitting(true);
      setError(null);
      
      console.log("CreateDocumentModal - Estado: Enviando datos al servidor...");
      console.log("CreateDocumentModal - Datos completos:", JSON.stringify({...datosParaEnviar, contenido: datosParaEnviar.contenido.substring(0, 50) + "..."}, null, 2));
      
      await onSubmit(datosParaEnviar);
      
      console.log("==========================================");
      console.log("DOCUMENTO CREADO EXITOSAMENTE");
      console.log("==========================================");
      
      setFormData({
        titulo: "",
        contenido: "",
        tipo: "OFICIO",
        categoria: "NORMAL",
      });
      
      alert("¡Documento creado correctamente!");
      onClose();
    } catch (err: any) {
      console.error("==========================================");
      console.error("ERROR AL CREAR DOCUMENTO EN MODAL");
      console.error("==========================================");
      console.error("CreateDocumentModal - Error completo:", err);
      console.error("CreateDocumentModal - Error type:", typeof err);
      console.error("CreateDocumentModal - Error details:", {
        message: err?.message,
        error: err?.error,
        stack: err?.stack,
        name: err?.name,
      });
      const errorMessage = err?.message || err?.error || "Error al crear documento.";
      setError(errorMessage);
      alert(`Error al crear documento: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
      console.log("CreateDocumentModal - Proceso finalizado");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Editar Documento" : "Crear Nuevo Documento"}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Título
          </label>
          <input
            type="text"
            value={formData.titulo}
            onChange={(e) =>
              setFormData({ ...formData, titulo: e.target.value })
            }
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de Documento
          </label>
          <select
            value={formData.tipo}
            onChange={(e) =>
              setFormData({
                ...formData,
                tipo: e.target.value as "OFICIO" | "MEMORANDO",
              })
            }
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="OFICIO">Oficio</option>
            <option value="MEMORANDO">Memorando</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoría
          </label>
          <select
            value={formData.categoria}
            onChange={(e) =>
              setFormData({
                ...formData,
                categoria: e.target.value as "NORMAL" | "CIFRADO",
              })
            }
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="NORMAL">Normal</option>
            <option value="CIFRADO">Cifrado</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Normal: se almacena en el servidor con clave (editable). Cifrado:
            se descargará en PDF cifrado.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contenido
          </label>
          <textarea
            value={formData.contenido}
            onChange={(e) =>
              setFormData({ ...formData, contenido: e.target.value })
            }
            rows={6}
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {isSubmitting && (
          <div className="p-4 bg-blue-50 border-2 border-blue-400 text-blue-800 rounded-lg flex items-center gap-3">
            <svg className="animate-spin h-6 w-6 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <div>
              <strong>Creando documento...</strong>
              <p className="text-sm text-blue-600">Por favor espera, esto puede tardar unos segundos.</p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-100 border-2 border-red-400 text-red-700 rounded-lg">
            <strong>Error:</strong> {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button
            label="Cancelar"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          />
          <Button
            label={isSubmitting ? "Creando..." : isEdit ? "Actualizar" : "Crear"}
            variant="primary"
            type="submit"
            disabled={isSubmitting}
            loading={isSubmitting}
          />
        </div>
      </form>
    </Modal>
  );
};

export default CreateDocumentModal;

