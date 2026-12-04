import { Container, Row, Col } from "react-bootstrap";
import ProductCard from "./ProductCard";

const ProductGrid = ({ productos }) => {
  return (
    <Container className="my-4">
      <Row className="g-4">
        {productos.map((producto) => (
          <Col key={producto.id} xs={12} md={6} lg={4}>
            <ProductCard producto={producto} />
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default ProductGrid;
