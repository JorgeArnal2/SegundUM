import Button from "react-bootstrap/Button";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Offcanvas from "react-bootstrap/Offcanvas";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const Header = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  const handleLogout = async () => {
    cerrarMenu();
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <Navbar
      key="md"
      expand="md"
      expanded={menuAbierto}
      onToggle={(abierto) => setMenuAbierto(abierto)}
      className="bg-primary mb-3"
      data-bs-theme="dark"
    >
      <Container fluid>
        <Navbar.Brand
          as={Link}
          to={isAdmin ? "/admin" : "/"}
          onClick={cerrarMenu}
        >
          SegundUM
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="offcanvasNavbar-expand-md" />

        <Navbar.Offcanvas
          id="offcanvasNavbar-expand-md"
          aria-labelledby="offcanvasNavbarLabel-expand-md"
          placement="end"
          onHide={cerrarMenu}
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
                <Nav.Link as={Link} to="/" onClick={cerrarMenu}>
                  Inicio
                </Nav.Link>
              )}

              {isAuthenticated && !isAdmin && (
                <>
                  <Nav.Link as={Link} to="/publicar" onClick={cerrarMenu}>
                    Publicar
                  </Nav.Link>
                  <Nav.Link as={Link} to="/mis-productos" onClick={cerrarMenu}>
                    Mis productos
                  </Nav.Link>
                </>
              )}

              {isAuthenticated && isAdmin && (
                <Nav.Link as={Link} to="/admin" onClick={cerrarMenu}>
                  Panel de gestión
                </Nav.Link>
              )}
            </Nav>

            <div className="d-grid d-md-block mt-auto mt-md-0 ms-md-3">
              {isAuthenticated ? (
                <Button variant="danger" onClick={handleLogout}>
                  Cerrar sesión
                </Button>
              ) : (
                <Button
                  variant="success"
                  as={Link}
                  to="/login"
                  onClick={cerrarMenu}
                >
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
