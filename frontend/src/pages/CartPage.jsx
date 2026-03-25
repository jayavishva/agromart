import React from "react";
import { Container, Row, Col, Card, Button, Form, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../state/cart";
import { useAuth } from "../state/auth";
import { toast } from "react-toastify";
import { placeholder, resolveImageSrc } from "../utils/images";

export function CartPage() {
  const { items, removeItem, setQty, total, clear, singleSeller } = useCart();
  const { isAuthed, user } = useAuth();
  const navigate = useNavigate();

  return (
    <Container className="py-4">
      <Row className="g-3">
        <Col lg={8}>
          <Card className="amz-card">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h4 className="mb-0">Shopping Cart</h4>
                {items.length ? (
                  <Button variant="link" onClick={clear}>
                    Clear cart
                  </Button>
                ) : null}
              </div>

              {!items.length ? (
                <Alert variant="info">
                  Your cart is empty. <Alert.Link as={Link} to="/products">Browse products</Alert.Link>.
                </Alert>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {items.map((i) => (
                    <div key={i.productId} className="d-flex gap-3 align-items-center">
                      <img
                        src={resolveImageSrc(i.imageUrl)}
                        alt={i.name}
                        style={{ width: 86, height: 86, objectFit: "cover", borderRadius: 10 }}
                        onError={(e) => {
                          e.currentTarget.src = placeholder;
                        }}
                      />
                      <div className="flex-grow-1">
                        <div className="fw-semibold">{i.name}</div>
                        <div className="text-muted small">{i.location || ""}</div>
                        <div className="text-muted">₹{Number(i.price || 0).toFixed(0)}</div>
                      </div>
                      <div style={{ width: 110 }}>
                        <Form.Control
                          type="number"
                          min={1}
                          value={i.qty}
                          onChange={(e) => setQty(i.productId, Number(e.target.value))}
                        />
                      </div>
                      <div className="text-end" style={{ width: 110 }}>
                        <div className="fw-bold">₹{Number(i.price * i.qty).toFixed(0)}</div>
                        <Button variant="link" className="text-danger p-0" onClick={() => removeItem(i.productId)}>
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="amz-card">
            <Card.Body>
              <h5 className="mb-3">Summary</h5>
              <div className="d-flex justify-content-between mb-2">
                <div className="text-muted">Items</div>
                <div>{items.reduce((s, x) => s + x.qty, 0)}</div>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <div className="text-muted">Total</div>
                <div className="fw-bold">₹{Number(total).toFixed(0)}</div>
              </div>

              {!singleSeller && items.length ? (
                <Alert variant="warning" className="small">
                  Checkout supports <b>one farmer per order</b>. Remove items from other farmers and try again.
                </Alert>
              ) : null}

              <div className="d-grid gap-2">
                <Button
                  variant="warning"
                  disabled={!items.length || !singleSeller}
                  onClick={() => {
                    if (!isAuthed) {
                      toast.info("Please login to checkout");
                      return navigate("/login");
                    }
                    if (user?.role !== "customer") {
                      toast.error("Only customers can checkout");
                      return;
                    }
                    navigate("/checkout");
                  }}
                >
                  Proceed to Checkout
                </Button>
                <Button as={Link} to="/products" variant="outline-dark">
                  Continue Shopping
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

