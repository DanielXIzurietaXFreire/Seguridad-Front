import type { DocumentoList } from "../../../services/documentService";

export interface DocumentCardProps extends DocumentoList {
  onView?: () => void;
  onDownload?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onRespond?: () => void;
  onSync?: () => void;
  onAttachPDF?: () => void;
  canRespond?: boolean;
}

