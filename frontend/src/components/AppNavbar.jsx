import React, { useMemo, useState } from "react";
import { Container, Form, Nav, Navbar, NavDropdown, Button, InputGroup, Badge } from "react-bootstrap";
import { Link, NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../state/auth";
import { useCart } from "../state/cart";

const CATEGORIES = ["All", "Vegetables", "Fruits", "Grains", "Dairy", "Spices", "Seeds"];

export function AppNavbar() {
  const { user, isAuthed, logout } = useAuth();
  const { items } = useCart();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialQ = searchParams.get("q") || "";
  const [q, setQ] = useState(initialQ);
  const [category, setCategory] = useState(searchParams.get("category") || "All");

  const cartCount = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items]);

  const submitSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category && category !== "All") params.set("category", category);
    navigate(`/products?${params.toString()}`);
  };

  const dashboardLink =
    user?.role === "farmer"
      ? "/dashboard/farmer"
      : user?.role === "customer"
        ? "/dashboard/customer"
        : user?.role === "admin"
          ? "/admin"
          : "/";

  return (
    <>
      <Navbar className="amz-header" variant="dark" expand="lg" sticky="top">
        <Container fluid className="px-3">
          <Navbar.Brand as={Link} to="/" className="fw-bold">
            AgroMart
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="amz-navbar" />
          <Navbar.Collapse id="amz-navbar">
            <Form className="d-flex flex-grow-1 mx-lg-3 my-2 my-lg-0" onSubmit={submitSearch}>
              <InputGroup>
                <Form.Select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ maxWidth: 180 }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search fresh produce, grains, dairy…"
                />
                <Button type="submit" variant="warning">
                  <i className="bi bi-search" />
                </Button>
              </InputGroup>
            </Form>

            <Nav className="ms-auto align-items-lg-center">
              <Nav.Link as={NavLink} to="/products">
                Products
              </Nav.Link>
              <Nav.Link as={NavLink} to="/cart" className="position-relative">
                <i className="bi bi-cart3 me-1" />
                Cart
                {cartCount > 0 && (
                  <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle">
                    {cartCount}
                  </Badge>
                )}
              </Nav.Link>

              {isAuthed ? (
                <NavDropdown
                  title={
                    <span>
                      <i className="bi bi-person-circle me-1" />
                      {user?.name || "Account"}
                    </span>
                  }
                  align="end"
                >
                  <NavDropdown.Item as={Link} to={dashboardLink}>
                    Dashboard
                  </NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                  >
                    Logout
                  </NavDropdown.Item>
                </NavDropdown>
              ) : (
                <>
                  <Nav.Link as={NavLink} to="/login">
                    Login
                  </Nav.Link>
                  <Nav.Link as={NavLink} to="/register">
                    Register
                  </Nav.Link>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <div className="amz-subheader text-white py-2">
        <Container fluid className="px-3 d-flex gap-3 small">
          <span className="opacity-75">
            <i className="bi bi-geo-alt me-1" />
            Location filters in Products
          </span>
          <span className="opacity-75">
            <i className="bi bi-shield-check me-1" />
            Manual QR payment with screenshot
          </span>
        </Container>
      </div>
    </>
  );
}

