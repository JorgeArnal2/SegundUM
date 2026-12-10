import Button from "react-bootstrap/Button";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Offcanvas from "react-bootstrap/Offcanvas";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Header = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <Navbar
      key="md"
      expand="md"
      className="bg-primary mb-3"
      data-bs-theme="dark"
    >
      <Container fluid>
        <Navbar.Brand as={Link} to={isAdmin ? "/admin" : "/"}>
          SegundUM
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="offcanvasNavbar-expand-md" />

        <Navbar.Offcanvas
          id="offcanvasNavbar-expand-md"
          aria-labelledby="offcanvasNavbarLabel-expand-md"
          placement="end"
        >
          <Offcanvas.Header closeButton>
            <Offcanvas.Title id="offcanvasNavbarLabel-expand-md">
              SegundUM
            </Offcanvas.Title>
          </Offcanvas.Header>

          <Offcanvas.Body className="d-flex flex-column flex-md-row align-items-md-center">
            {isAuthenticated && (
              <>
                <Navbar.Text className="mb-1 mb-md-0">
                  Bienvenido, {user?.nombreCompleto || user?.email}
                </Navbar.Text>
              </>
            )}

            <Nav className="ms-md-auto align-items-md-center flex-grow-1 flex-md-grow-0">
              {!isAdmin && (
                <Nav.Link as={Link} to="/">
                  Inicio
                </Nav.Link>
              )}

              {isAuthenticated && !isAdmin && (
                <>
                  <Nav.Link as={Link} to="/publicar">
                    Publicar
                  </Nav.Link>
                  <Nav.Link as={Link} to="/mis-productos">
                    Mis productos
                  </Nav.Link>
                </>
              )}

              {isAuthenticated && isAdmin && (
                <Nav.Link as={Link} to="/admin">
                  Panel de gestión
                </Nav.Link>
              )}
            </Nav>

            <div className="d-grid d-md-block mt-auto mt-md-0 ms-md-3">
              {isAuthenticated ? (
                <Button variant="dark" onClick={handleLogout}>
                  Cerrar sesión
                </Button>
              ) : (
                <Button variant="dark" as={Link} to="/login">
                  Login
                </Button>
              )}
            </div>
          </Offcanvas.Body>
        </Navbar.Offcanvas>
      </Container>
    </Navbar>
  );
};

export default Header;
