import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Container, Tabs, Tab, Table, Spinner, Alert } from "react-bootstrap";
import ProductGrid from "../components/ProductGrid";
import PaginationBasic from "../components/PaginationBasic";
import { useAuth } from "../context/AuthContext";

const PAGE_SIZE = 8;

// Extrae el array venga como HATEOAS (_embedded.*), Page (content) o array directo
const extraerLista = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (data?._embedded) {
    const primeraLista = Object.values(data._embedded).find(Array.isArray);
    if (primeraLista) return primeraLista;
  }
  return [];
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

const MyProductsPage = () => {
  const { user, token } = useAuth();
  const authToken = token || user?.token;

  const [activeTab, setActiveTab] = useState("en-venta");
  const [items, setItems] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.id) return;

    const cargarDatos = async () => {
      setLoading(true);
      setError(null);

      const pageParam = `page=${currentPage - 1}&size=${PAGE_SIZE}`;
      let url = "";

      if (activeTab === "en-venta") {
        url = `/api/productos/vendedor/${user.id}?${pageParam}`;
      } else if (activeTab === "vendidos") {
        url = `/api/compraventas/vendedor/${user.id}?${pageParam}`;
      } else {
        url = `/api/compraventas/comprador/${user.id}?${pageParam}`;
      }

      try {
        const response = await fetch(url, {
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        });

        if (!response.ok) {
          throw new Error(`Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        setItems(extraerLista(data));
        setTotalPages(
          Math.max(1, data.page?.totalPages ?? data.totalPages ?? 1),
        );
      } catch (err) {
        setError("No se pudieron cargar los datos de esta sección.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, [activeTab, currentPage, user?.id, authToken]);

  const handleSelectTab = (tab) => {
    if (tab && tab !== activeTab) {
      setLoading(true);
      setItems([]);
      setCurrentPage(1);
      setActiveTab(tab);
    }
  };

  return (
    <Container fluid className="px-4 my-3">
      <h3 className="mb-3">Mis productos</h3>

      <Tabs activeKey={activeTab} onSelect={handleSelectTab} className="mb-3">
        <Tab eventKey="en-venta" title="Puestos a la venta" />
        <Tab eventKey="vendidos" title="Vendidos" />
        <Tab eventKey="comprados" title="Comprados" />
      </Tabs>

      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" role="status" />
          <p className="mt-2">Cargando...</p>
        </div>
      ) : error ? (
        <Alert variant="danger">{error}</Alert>
      ) : activeTab === "en-venta" ? (
        <ProductGrid productos={items} />
      ) : items.length === 0 ? (
        <p className="text-muted text-center my-4">
          {activeTab === "vendidos"
            ? "Todavía no has vendido ningún producto."
            : "Todavía no has comprado ningún producto."}
        </p>
      ) : (
        <Table responsive striped hover bordered className="align-middle">
          <thead className="table-light">
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th>{activeTab === "vendidos" ? "Comprador" : "Vendedor"}</th>
              <th>Recogida</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {items.map((cv) => (
              <tr key={cv.id}>
                <td>
                  <Link to={`/productos/${cv.idProducto}`}>{cv.titulo}</Link>
                </td>
                <td>{formatearPrecio(cv.precio)}</td>
                <td>
                  {activeTab === "vendidos"
                    ? cv.nombreComprador
                    : cv.nombreVendedor}
                </td>
                <td>{cv.recogida || "—"}</td>
                <td>{formatearFecha(cv.fecha)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {!loading && !error && (
        <PaginationBasic
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </Container>
  );
};

export default MyProductsPage;
