import { Container, Row, Col } from "react-bootstrap";
import ProductCard from "./ProductCard";

const ProductGrid = ({ productos = [] }) => {
  if (productos.length === 0) {
    return (
      <Container className="my-4 text-center text-muted">
        <p>No se han encontrado productos.</p>
      </Container>
    );
  }

  return (
    <Container fluid className="px-4 my-4">
      <Row xs={1} sm={2} md={3} lg={4} xl={5} className="g-3">
        {productos.map((producto) => (
          <Col key={producto.id}>
            <ProductCard producto={producto} />
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default ProductGrid;
