import type { FC } from "react";
import { useState, useEffect } from "react";
import Modal from "./Modal";
import Button from "./Button";
import { getAllUsers } from "../../services/userService";
import { useAuth } from "../../Context/AuthContext";
import type { EnviarDocumentoParams } from "../../services/documentService";

interface SendDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: EnviarDocumentoParams) => Promise<void>;
  documentId: number;
  loading?: boolean;
}

const SendDocumentModal: FC<SendDocumentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  documentId,
  loading = false,
}) => {
  const { token, logout } = useAuth();
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && token) {
      fetchUsers();
    }
  }, [isOpen, token]);

  const fetchUsers = async () => {
    if (!token) return;
    try {
      setLoadingUsers(true);
      const users = await getAllUsers(token, logout);
      setAvailableUsers(users);
    } catch (err: any) {
      setError("Error al cargar usuarios.");
    } finally {
      setLoadingUsers(false);
    }
  };

  const filteredUsers = availableUsers.filter(
    (user) =>
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${user.first_name} ${user.last_name}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  const toggleUser = (userId: number) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUsers.length === 0) {
      setError("Debe seleccionar al menos un destinatario.");
      return;
    }

    try {
      setError(null);
      await onSubmit({ destinatarios: selectedUsers });
      onClose();
      setSelectedUsers([]);
      setSearchTerm("");
    } catch (err: any) {
      setError(err.message || "Error al enviar documento.");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Enviar Documento"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Buscar destinatarios
          </label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre o email..."
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="max-h-60 overflow-y-auto border border-gray-300 rounded-md p-2">
          {loadingUsers ? (
            <p className="text-center text-gray-500 py-4">Cargando usuarios...</p>
          ) : filteredUsers.length === 0 ? (
            <p className="text-center text-gray-500 py-4">
              No se encontraron usuarios.
            </p>
          ) : (
            filteredUsers.map((user) => (
              <label
                key={user.id}
                className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedUsers.includes(user.id)}
                  onChange={() => toggleUser(user.id)}
                  className="rounded border-gray-300"
                />
                <div className="flex-1">
                  <p className="font-medium">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </label>
            ))
          )}
        </div>

        {selectedUsers.length > 0 && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-800">
              {selectedUsers.length} destinatario(s) seleccionado(s)
            </p>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button
            label="Cancelar"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            label={loading ? "Enviando..." : "Enviar"}
            variant="primary"
            type="submit"
            disabled={loading || selectedUsers.length === 0}
          />
        </div>
      </form>
    </Modal>
  );
};

export default SendDocumentModal;

