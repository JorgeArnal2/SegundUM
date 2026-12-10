import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Tabs,
  Tab,
  Table,
  Form,
  Row,
  Col,
  Button,
  Spinner,
  Alert,
} from "react-bootstrap";
import PaginationBasic from "../components/PaginationBasic";
import { useAuth } from "../context/AuthContext";

const PAGE_SIZE = 10;

const extraerLista = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (data?._embedded) {
    const primeraLista = Object.values(data._embedded).find(Array.isArray);
    if (primeraLista) return primeraLista;
  }
  return [];
};

const etiquetaUsuario = (u) => {
  const nombre = [u.nombre, u.apellidos].filter(Boolean).join(" ");
  return nombre ? `${nombre} (${u.email})` : u.email;
};

const formatearPrecio = (precio) =>
  typeof precio === "number"
    ? precio.toLocaleString("es-ES", { style: "currency", currency: "EUR" })
    : `${precio ?? 0} €`;

const formatearFecha = (fecha) => {
  if (!fecha) return "—";
  const d = new Date(fecha);
  return isNaN(d.getTime())
    ? fecha
    : d.toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const AdminPage = () => {
  const { user, token } = useAuth();
  const authToken = token || user?.token;

  const [activeTab, setActiveTab] = useState("usuarios");

  const [usuarios, setUsuarios] = useState([]);
  const [loadingUsuarios, setLoadingUsuarios] = useState(true);
  const [errorUsuarios, setErrorUsuarios] = useState(null);
  const [pageUsuarios, setPageUsuarios] = useState(1);

  const [compradorInput, setCompradorInput] = useState("");
  const [vendedorInput, setVendedorInput] = useState("");
  const [busqueda, setBusqueda] = useState(null); // { idComprador, idVendedor }
  const [compraventas, setCompraventas] = useState([]);
  const [pageCompraventas, setPageCompraventas] = useState(1);
  const [totalPagesCompraventas, setTotalPagesCompraventas] = useState(1);
  const [loadingCompraventas, setLoadingCompraventas] = useState(false);
  const [errorCompraventas, setErrorCompraventas] = useState(null);

  useEffect(() => {
    const cargarUsuarios = async () => {
      setLoadingUsuarios(true);
      setErrorUsuarios(null);
      try {
        const response = await fetch("/api/usuarios", {
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        });
        if (!response.ok) {
          throw new Error(`Error al cargar usuarios (${response.status})`);
        }
        const data = await response.json();
        setUsuarios(extraerLista(data));
      } catch (err) {
        setErrorUsuarios(
          err.message || "No se pudo cargar el listado de usuarios.",
        );
      } finally {
        setLoadingUsuarios(false);
      }
    };

    cargarUsuarios();
  }, [authToken]);

  useEffect(() => {
    if (!busqueda) return;

    const cargarCompraventas = async () => {
      setLoadingCompraventas(true);
      setErrorCompraventas(null);
      try {
        const params = new URLSearchParams({
          idComprador: busqueda.idComprador,
          idVendedor: busqueda.idVendedor,
          page: pageCompraventas - 1,
          size: PAGE_SIZE,
        });

        const response = await fetch(`/api/compraventas?${params.toString()}`, {
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        });

        if (!response.ok) {
          let detalle = `Error ${response.status}`;
          try {
            const errJson = await response.json();
            if (errJson?.mensaje || errJson?.error) {
              detalle = `${detalle}: ${errJson.mensaje || errJson.error}`;
            }
          } catch {
            // Sin cuerpo JSON
          }
          throw new Error(detalle);
        }

        const data = await response.json();
        setCompraventas(extraerLista(data));
        setTotalPagesCompraventas(
          Math.max(1, data.page?.totalPages ?? data.totalPages ?? 1),
        );
      } catch (err) {
        setCompraventas([]);
        setErrorCompraventas(
          err.message || "No se pudieron cargar las compraventas.",
        );
      } finally {
        setLoadingCompraventas(false);
      }
    };

    cargarCompraventas();
  }, [busqueda, pageCompraventas, authToken]);

  const buscarUsuarioPorTexto = (texto) => {
    const limpio = texto.trim().toLowerCase();
    return usuarios.find(
      (u) =>
        etiquetaUsuario(u).toLowerCase() === limpio ||
        u.email?.toLowerCase() === limpio ||
        u.id?.toLowerCase() === limpio,
    );
  };

  const handleBuscarCompraventas = (e) => {
    e.preventDefault();
    setErrorCompraventas(null);

    const comprador = buscarUsuarioPorTexto(compradorInput);
    const vendedor = buscarUsuarioPorTexto(vendedorInput);

    if (!comprador || !vendedor) {
      setErrorCompraventas(
        "Selecciona un comprador y un vendedor válidos de la lista de usuarios.",
      );
      return;
    }

    setPageCompraventas(1);
    setBusqueda({ idComprador: comprador.id, idVendedor: vendedor.id });
  };

  const handleLimpiar = () => {
    setCompradorInput("");
    setVendedorInput("");
    setBusqueda(null);
    setCompraventas([]);
    setErrorCompraventas(null);
    setPageCompraventas(1);
    setTotalPagesCompraventas(1);
  };

  const totalPagesUsuarios = Math.max(
    1,
    Math.ceil(usuarios.length / PAGE_SIZE),
  );
  const inicioUsuarios = (pageUsuarios - 1) * PAGE_SIZE;
  const usuariosPaginados = usuarios.slice(
    inicioUsuarios,
    inicioUsuarios + PAGE_SIZE,
  );

  return (
    <Container fluid className="px-4 my-3">
      <h3 className="mb-3">Panel de gestión</h3>

      <Tabs
        activeKey={activeTab}
        onSelect={(tab) => tab && setActiveTab(tab)}
        className="mb-3"
      >
        <Tab
          eventKey="usuarios"
          title={`Usuarios registrados (${usuarios.length})`}
        />
        <Tab eventKey="compraventas" title="Compraventas realizadas" />
      </Tabs>

      {activeTab === "usuarios" ? (
        loadingUsuarios ? (
          <div className="text-center my-5">
            <Spinner animation="border" role="status" />
            <p className="mt-2">Cargando usuarios...</p>
          </div>
        ) : errorUsuarios ? (
          <Alert variant="danger">{errorUsuarios}</Alert>
        ) : usuarios.length === 0 ? (
          <p className="text-muted text-center my-4">
            No hay usuarios registrados.
          </p>
        ) : (
          <>
            <Table responsive striped hover bordered className="align-middle">
              <thead className="table-light">
                <tr>
                  <th>Nombre</th>
                  <th>Apellidos</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {usuariosPaginados.map((u) => (
                  <tr key={u.id}>
                    <td>{u.nombre || "—"}</td>
                    <td>{u.apellidos || "—"}</td>
                    <td>{u.email || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <PaginationBasic
              currentPage={pageUsuarios}
              totalPages={totalPagesUsuarios}
              onPageChange={setPageUsuarios}
            />
          </>
        )
      ) : (
        <>
          <Form
            onSubmit={handleBuscarCompraventas}
            className="p-3 bg-light border rounded shadow-sm mb-3"
          >
            <datalist id="lista-usuarios-admin">
              {usuarios.map((u) => (
                <option key={u.id} value={etiquetaUsuario(u)} />
              ))}
            </datalist>

            <Row className="g-2 align-items-end">
              <Col xs={12} md={4}>
                <Form.Group controlId="adminComprador">
                  <Form.Label className="small fw-semibold mb-1">
                    Comprador
                  </Form.Label>
                  <Form.Control
                    type="text"
                    list="lista-usuarios-admin"
                    placeholder="Escribe o selecciona comprador..."
                    value={compradorInput}
                    onChange={(e) => setCompradorInput(e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>

              <Col xs={12} md={4}>
                <Form.Group controlId="adminVendedor">
                  <Form.Label className="small fw-semibold mb-1">
                    Vendedor
                  </Form.Label>
                  <Form.Control
                    type="text"
                    list="lista-usuarios-admin"
                    placeholder="Escribe o selecciona vendedor..."
                    value={vendedorInput}
                    onChange={(e) => setVendedorInput(e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>

              <Col xs={12} md={4} className="d-flex gap-2">
                <Button
                  variant="primary"
                  type="submit"
                  className="flex-grow-1"
                  disabled={loadingCompraventas}
                >
                  {loadingCompraventas ? "Buscando..." : "Buscar compraventas"}
                </Button>
                <Button
                  variant="outline-secondary"
                  type="button"
                  onClick={handleLimpiar}
                >
                  Limpiar
                </Button>
              </Col>
            </Row>
          </Form>

          {errorCompraventas && (
            <Alert variant="danger">{errorCompraventas}</Alert>
          )}

          {loadingCompraventas ? (
            <div className="text-center my-5">
              <Spinner animation="border" role="status" />
              <p className="mt-2">Cargando compraventas...</p>
            </div>
          ) : !busqueda ? (
            <p className="text-muted text-center my-4">
              Selecciona un comprador y un vendedor para consultar sus
              compraventas.
            </p>
          ) : compraventas.length === 0 ? (
            <p className="text-muted text-center my-4">
              No se encontraron compraventas entre estos dos usuarios.
            </p>
          ) : (
            <>
              <Table responsive striped hover bordered className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Producto</th>
                    <th>Precio</th>
                    <th>Vendedor</th>
                    <th>Comprador</th>
                    <th>Recogida</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {compraventas.map((cv) => (
                    <tr key={cv.id}>
                      <td>
                        <Link to={`/productos/${cv.idProducto}`}>
                          {cv.titulo}
                        </Link>
                      </td>
                      <td>{formatearPrecio(cv.precio)}</td>
                      <td>{cv.nombreVendedor || "—"}</td>
                      <td>{cv.nombreComprador || "—"}</td>
                      <td>{cv.recogida || "—"}</td>
                      <td>{formatearFecha(cv.fecha)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              <PaginationBasic
                currentPage={pageCompraventas}
                totalPages={totalPagesCompraventas}
                onPageChange={setPageCompraventas}
              />
            </>
          )}
        </>
      )}
    </Container>
  );
};

export default AdminPage;
