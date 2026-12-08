import { Container } from "react-bootstrap";
import { useParams } from "react-router-dom";

const ProductDetailPage = () => {
  const { id } = useParams();
  return (
    <Container className="my-4">
      <h2>Detalles del producto {id}</h2>
    </Container>
  );
};

export default ProductDetailPage;
