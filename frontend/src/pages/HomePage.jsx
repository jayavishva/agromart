import React, { useEffect, useState } from "react";
import { Container, Row, Col, Button, Card, Placeholder } from "react-bootstrap";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { ProductCard } from "./_parts/ProductCard";
import { useAuth } from "../state/auth";

export function HomePage() {
  const { isAuthed } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthed) {
      setFeatured([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get("/api/products")
      .then((res) => setFeatured((res.data.products || []).slice(0, 8)))
      .finally(() => setLoading(false));
  }, [isAuthed]);

  const categories = [
    { label: "Vegetables", icon: "bi-basket2" },
    { label: "Fruits", icon: "bi-apple" },
    { label: "Grains", icon: "bi-flower2" },
    { label: "Dairy", icon: "bi-cup-straw" }
  ];

  return (
    <Container fluid className="px-3 py-4">
      <Row className="g-3 align-items-stretch">
        <Col lg={8}>
          <Card className="amz-card h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div>
                  <h2 className="mb-2">Fresh from farms. Delivered with trust.</h2>
                  <p className="text-muted mb-3">
                    AgroMart connects local farmers with customers using simple browsing, cart checkout, and manual QR
                    payments.
                  </p>
                  <Button as={Link} to="/products" variant="warning" className="me-2">
                    Shop Products
                  </Button>
                  <Button as={Link} to="/register" variant="outline-secondary">
                    Start Selling
                  </Button>
                </div>
                <div className="text-end">
                  <div className="display-6 fw-bold">AgroMart</div>
                  <div className="text-muted">Simple. Secure. Local.</div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="amz-card h-100">
            <Card.Body className="p-4">
              <h5 className="mb-3">Shop by category</h5>
              <Row className="g-2">
                {categories.map((c) => (
                  <Col xs={6} key={c.label}>
                    <Card className="border-0 bg-light h-100">
                      <Card.Body className="py-3">
                        <div className="d-flex align-items-center gap-2">
                          <i className={`bi ${c.icon} fs-4`} />
                          <div className="fw-semibold">{c.label}</div>
                        </div>
                        <div className="mt-2">
                          <Button
                            as={Link}
                            to={`/products?category=${encodeURIComponent(c.label)}`}
                            size="sm"
                            variant="outline-dark"
                          >
                            View
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <div className="mt-4">
        <div className="d-flex align-items-center justify-content-between">
          <h4 className="mb-0">Featured products</h4>
          {isAuthed ? (
            <Button as={Link} to="/products" variant="link">
              See all <i className="bi bi-arrow-right" />
            </Button>
          ) : (
            <Button as={Link} to="/login" variant="link">
              Login to browse <i className="bi bi-arrow-right" />
            </Button>
          )}
        </div>
        <Row className="g-3 mt-1">
          {!isAuthed ? (
            <Col>
              <Card className="amz-card">
                <Card.Body>
                  <div className="fw-semibold mb-1">Login required</div>
                  <div className="text-muted small">
                    Please <Link to="/login">login</Link> to browse approved products.
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ) : loading
            ? Array.from({ length: 8 }).map((_, idx) => (
                <Col key={idx} xs={12} sm={6} md={4} lg={3}>
                  <Card className="amz-card">
                    <Card.Body>
                      <Placeholder as="div" animation="glow">
                        <Placeholder xs={12} className="mb-2" />
                        <Placeholder xs={8} className="mb-2" />
                        <Placeholder xs={6} />
                      </Placeholder>
                    </Card.Body>
                  </Card>
                </Col>
              ))
            : featured.map((p) => (
                <Col key={p._id} xs={12} sm={6} md={4} lg={3}>
                  <ProductCard product={p} />
                </Col>
              ))}
        </Row>
      </div>
    </Container>
  );
}

