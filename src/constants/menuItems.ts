import { FiEdit, FiSend, FiInbox, FiXCircle, FiFile } from "react-icons/fi";
import type { SidebarItemProps } from "../components/ui/types/SidebarItemProps";

export const menuItems: SidebarItemProps[] = [
  {
    id: "documentos-elaboracion",
    path: "/documentos/elaboracion",
    icon: FiEdit,
    iconColor: "text-yellow-500",
    title: "Documentos en Elaboración",
    description: "Gestiona tus borradores",
  },
  {
    id: "documentos-enviados",
    path: "/documentos/enviados",
    icon: FiFile,
    iconColor: "text-blue-600",
    title: "Documentos Enviados",
    description: "Documentos que has enviado",
  },
  {
    id: "documentos-recibidos",
    path: "/documentos/recibidos",
    icon: FiInbox,
    iconColor: "text-purple-500",
    title: "Documentos Recibidos",
    description: "Documentos recibidos",
  },
  {
    id: "documentos-no-enviados",
    path: "/documentos/no-enviados",
    icon: FiXCircle,
    iconColor: "text-red-500",
    title: "Documentos No Enviados",
    description: "Documentos pendientes de envío",
  },
  {
    id: "documentos-enviar",
    path: "/documentos/enviar",
    icon: FiSend,
    iconColor: "text-green-500",
    title: "Enviar Documento",
    description: "Crea y envía documentos",
  },
];