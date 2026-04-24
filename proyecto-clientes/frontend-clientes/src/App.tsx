import { useEffect, useState } from "react";

type Cliente = {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
};

type AlertState = {
  type: "success" | "error" | "";
  message: string;
};

export default function App() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    type: "",
    message: "",
  });

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
  });

  const [editandoId, setEditandoId] = useState<number | null>(null);

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => {
      setAlert({ type: "", message: "" });
    }, 3000);
  };

  const obtenerClientes = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8000");
      const data = await res.json();
      setClientes(data);
    } catch {
      showAlert("error", "Error al cargar clientes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerClientes();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const limpiarFormulario = () => {
    setForm({
      nombre: "",
      email: "",
      telefono: "",
    });
    setEditandoId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const method = editandoId ? "PUT" : "POST";
      const url = editandoId
        ? `http://localhost:8000?id=${editandoId}`
        : "http://localhost:8000";

      await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      showAlert(
        "success",
        editandoId
          ? "Cliente actualizado correctamente"
          : "Cliente creado correctamente"
      );

      limpiarFormulario();
      obtenerClientes();
    } catch {
      showAlert("error", "Ocurrió un error al guardar");
    } finally {
      setLoading(false);
    }
  };

  const editarCliente = (cliente: Cliente) => {
    setForm({
      nombre: cliente.nombre,
      email: cliente.email,
      telefono: cliente.telefono,
    });
    setEditandoId(cliente.id);
  };

  const eliminarCliente = async (id: number) => {
    const confirmar = window.confirm(
      "¿Seguro que deseas eliminar este cliente?"
    );

    if (!confirmar) return;

    try {
      setLoading(true);
      await fetch(`http://localhost:8000?id=${id}`, {
        method: "DELETE",
      });

      showAlert("success", "Cliente eliminado correctamente");
      obtenerClientes();
    } catch {
      showAlert("error", "Error al eliminar cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">
          Sistema de Gestión de Clientes
        </h1>

        {alert.message && (
          <div className="mb-6 rounded-2xl border p-4 shadow-sm bg-white">
            <p className="font-medium">{alert.message}</p>
          </div>
        )}

        {loading && (
          <div className="mb-6 rounded-2xl border p-4 bg-white">
            Cargando...
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-6">
              {editandoId ? "Editar Cliente" : "Registrar Cliente"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="nombre"
                placeholder="Nombre"
                value={form.nombre}
                onChange={handleChange}
                className="w-full border rounded-xl px-4 py-3"
                required
              />

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                className="w-full border rounded-xl px-4 py-3"
                required
              />

              <input
                type="text"
                name="telefono"
                placeholder="Teléfono"
                value={form.telefono}
                onChange={handleChange}
                className="w-full border rounded-xl px-4 py-3"
              />

              <button
                type="submit"
                className="w-full rounded-xl py-3 font-semibold border shadow"
              >
                {editandoId ? "Actualizar" : "Guardar"}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-6">Lista de Clientes</h2>

            <div className="space-y-4">
              {clientes.length === 0 ? (
                <p>No hay clientes registrados.</p>
              ) : (
                clientes.map((cliente) => (
                  <div
                    key={cliente.id}
                    className="border rounded-2xl p-4 shadow-sm"
                  >
                    <p className="font-semibold text-lg">{cliente.nombre}</p>
                    <p>{cliente.email}</p>
                    <p>{cliente.telefono}</p>

                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => editarCliente(cliente)}
                        className="px-4 py-2 rounded-xl border"
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => eliminarCliente(cliente.id)}
                        className="px-4 py-2 rounded-xl border"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
