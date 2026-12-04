import { useState } from "react";
import "./App.css";
import Header from "./components/Header.jsx";
import ProductCard from "./components/ProductCard.jsx";
import PaginationBasic from "./components/PaginationBasic.jsx";
import FilterForm from "./components/FilterForm.jsx";
import ProductGrid from "./components/ProductGrid.jsx";
import mockProductos from "./data/mockProductos.json";

function App() {
  const [count, setCount] = useState(0);
  const [paginaActual, setPaginaActual] = useState(1);

  // Exactamente la misma extracción que harás luego tras el fetch
  const productos = mockProductos._embedded?.productoDtoList || [];
  const totalPages = mockProductos.page?.totalPages || 1;
  const currentPage = (mockProductos.page?.number || 0) + 1; // Spring empieza en 0, UI en 1

  return (
    <>
      <Header />
      <FilterForm />
      <ProductGrid productos={productos} />
      <PaginationBasic currentPage={currentPage} totalPages={totalPages} />
    </>
  );
}

export default App;
