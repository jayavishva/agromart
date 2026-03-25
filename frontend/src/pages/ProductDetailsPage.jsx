import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Badge, Form, Spinner } from "react-bootstrap";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client";
import { useCart } from "../state/cart";
import { toast } from "react-toastify";
import { placeholder, resolveImageSrc } from "../utils/images";

export function ProductDetailsPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/api/products/${id}`)
      .then((res) => setProduct(res.data.product))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" />
      </Container>
    );
  }

  if (!product) {
    return (
      <Container className="py-5">
        <Card className="amz-card">
          <Card.Body>
            <div className="mb-2">Product not found.</div>
            <Button as={Link} to="/products" variant="warning">
              Back to products
            </Button>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  const img = resolveImageSrc(product.imageUrl);
  const inStock = (product.quantity ?? 0) > 0;

  return (
    <Container fluid className="px-3 py-4">
      <Row className="g-3">
        <Col lg={7}>
          <Card className="amz-card">
            <img
              src={img}
              alt={product.name}
              style={{ width: "100%", height: 420, objectFit: "cover", borderRadius: 12 }}
              onError={(e) => {
                e.currentTarget.src = placeholder;
              }}
            />
          </Card>
        </Col>
        <Col lg={5}>
          <Card className="amz-card">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center justify-content-between">
                <Badge bg="secondary">{product.category || "General"}</Badge>
                {product.location ? <div className="text-muted small">{product.location}</div> : null}
              </div>
              <h3 className="mt-2 mb-2">{product.name}</h3>
              <div className="text-muted mb-3">{product.description || "Fresh product from local farms."}</div>

              <Card className="border-0 bg-light">
                <Card.Body>
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <div className="fs-4 fw-bold">₹{Number(product.price || 0).toFixed(0)}</div>
                    <div className="text-muted">Stock: {product.quantity ?? 0}</div>
                  </div>
                  <Row className="g-2 align-items-end">
                    <Col xs={5}>
                      <Form.Label className="small text-muted">Qty</Form.Label>
                      <Form.Control
                        type="number"
                        min={1}
                        max={product.quantity ?? 1}
                        value={qty}
                        onChange={(e) => setQty(Math.max(1, Number(e.target.value || 1)))}
                      />
                    </Col>
                    <Col xs={7}>
                      <div className="d-grid">
                        <Button
                          variant="warning"
                          disabled={!inStock}
                          onClick={() => {
                            addItem(product, Number(qty || 1));
                            toast.success("Added to cart");
                          }}
                        >
                          Add to Cart
                        </Button>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              <div className="mt-3 d-grid">
                <Button as={Link} to="/cart" variant="outline-dark">
                  Go to Cart
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

