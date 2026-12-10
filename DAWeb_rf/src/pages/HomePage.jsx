import PaginationBasic from "../components/PaginationBasic.jsx";
import FilterForm from "../components/FilterForm.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import { useState, useEffect } from "react";
import { Spinner, Alert, Container } from "react-bootstrap";

function HomePage() {
  const [productos, setProductos] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filtros, setFiltros] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarProductos = async () => {
      setLoading(true);
      setError(null);

      try {
        // 2. Construimos los query params solo con lo que tenga valor
        const params = new URLSearchParams({
          page: currentPage - 1,
          size: 8,
        });

        if (filtros.descripcion) params.append("texto", filtros.descripcion);
        if (filtros.categoria) params.append("categoria", filtros.categoria);
        if (filtros.estado) params.append("estado", filtros.estado);
        if (filtros.precioMax) params.append("precioMaximo", filtros.precioMax);

        const response = await fetch(`/api/productos?${params.toString()}`);

        if (!response.ok) {
          throw new Error(`Error del servidor: ${response.status}`);
        }

        const data = await response.json();

        // 4. Desenvolver la respuesta HATEOAS
        const lista = data._embedded?.productoDtoList || [];
        const paginas = data.page?.totalPages || 1;

        setProductos(lista);
        setTotalPages(paginas);
      } catch (err) {
        setError("No se pudieron cargar productos.");
        console.error(err);
      } finally {
        // Pase lo que pase (éxito o error), dejamos de mostrar el estado de carga
        setLoading(false);
      }
    };

    cargarProductos();
  }, [currentPage, filtros]); // Se vuelve a ejecutar cada vez que cambia currentPage

  const handleFilter = (nuevosFiltros) => {
    setFiltros(nuevosFiltros);
    setCurrentPage(1);
  };

  // 5. Renderizado según el estado actual
  if (loading) {
    return (
      <Container className="text-center my-5">
        <Spinner animation="border" role="status" />
        <p className="mt-2">Cargando productos...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <>
      <FilterForm onFilter={handleFilter} />
      <ProductGrid productos={productos} />
      <PaginationBasic
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </>
  );
}

export default HomePage;
