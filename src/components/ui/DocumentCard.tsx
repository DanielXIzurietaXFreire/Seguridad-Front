import type { FC } from "react";
import type { DocumentCardProps } from "./types/DocumentCardProps";
import Button from "./Button";
import pdfIcon from "../../assets/pdf.svg";

const DocumentCard: FC<DocumentCardProps> = ({
  id,
  titulo,
  tipo,
  categoria,
  estado,
  autor_username,
  fecha_creacion,
  fecha_envio,
  onView,
  onDownload,
  onEdit,
  onDelete,
  onRespond,
  onSync,
  onAttachPDF,
  canRespond = false,
}) => {
  const getEstadoBadge = (estado: string) => {
    const badges: Record<string, { text: string; className: string }> = {
      BORRADOR: { text: "Borrador", className: "bg-gray-500" },
      ELABORACION: { text: "En Elaboración", className: "bg-yellow-500" },
      ENVIADO: { text: "Enviado", className: "bg-green-500" },
      RECIBIDO: { text: "Recibido", className: "bg-blue-500" },
      NO_ENVIADO: { text: "No Enviado", className: "bg-red-500" },
    };
    const badge = badges[estado] || { text: estado, className: "bg-gray-500" };
    return (
      <span
        className={`px-2 py-1 text-xs font-semibold text-white rounded ${badge.className}`}
      >
        {badge.text}
      </span>
    );
  };

  const getTipoBadge = (tipo: string) => {
    return (
      <span className="px-2 py-1 text-xs font-semibold text-white rounded bg-purple-500">
        {tipo}
      </span>
    );
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleDateString("es-ES", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 flex-1">
          <img src={pdfIcon} alt="PDF" className="w-10 h-10" />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg text-gray-800 truncate">
              {titulo}
            </h3>
            <p className="text-sm text-gray-500">Por: {autor_username}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {getTipoBadge(tipo)}
        {getEstadoBadge(estado)}
        {categoria === "CIFRADO" && (
          <span className="px-2 py-1 text-xs font-semibold text-white rounded bg-orange-500">
            Cifrado
          </span>
        )}
      </div>

      <div className="text-xs text-gray-500 mb-3 space-y-1">
        <p>Creado: {formatDate(fecha_creacion)}</p>
        {fecha_envio && <p>Enviado: {formatDate(fecha_envio)}</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        {onView && (
          <Button
            label="Ver"
            variant="secondary"
            onClick={onView}
            className="text-sm"
          />
        )}
        {onAttachPDF && (
          <Button
            label="Adjuntar PDF"
            variant="outline"
            onClick={onAttachPDF}
            className="text-sm"
            iconLeft={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
            }
          />
        )}
        {onDownload && (
          <Button
            label="Descargar"
            variant="secondary"
            onClick={onDownload}
            className="text-sm"
          />
        )}
        {onEdit && estado === "BORRADOR" && (
          <Button
            label="Editar"
            variant="secondary"
            onClick={onEdit}
            className="text-sm"
          />
        )}
        {onRespond && canRespond && tipo === "OFICIO" && (
          <Button
            label="Responder"
            variant="primary"
            onClick={onRespond}
            className="text-sm"
          />
        )}
        {onSync && estado === "NO_ENVIADO" && (
          <Button
            label="Sincronizar"
            variant="primary"
            onClick={onSync}
            className="text-sm"
          />
        )}
        {onDelete && (
          <Button
            label="Eliminar"
            variant="danger"
            onClick={onDelete}
            className="text-sm"
          />
        )}
      </div>
    </div>
  );
};

export default DocumentCard;

