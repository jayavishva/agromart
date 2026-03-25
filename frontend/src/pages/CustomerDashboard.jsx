import React, { useEffect, useState } from "react";
import { Container, Card, Badge, Button, Spinner } from "react-bootstrap";
import { api } from "../api/client";
import { Link } from "react-router-dom";

function statusVariant(status) {
  if (status === "paid") return "success";
  if (status === "payment_submitted") return "warning";
  if (status === "delivered") return "primary";
  return "secondary";
}

export function CustomerDashboard() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    setLoading(true);
    api
      .get("/api/orders/my")
      .then((res) => setOrders(res.data.orders || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Container className="py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h3 className="mb-0">My Orders</h3>
        <Button as={Link} to="/products" variant="warning">
          Shop more
        </Button>
      </div>
      {loading ? (
        <div className="py-5 text-center">
          <Spinner animation="border" />
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((o) => (
            <Card key={o._id} className="amz-card">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-semibold">Order #{String(o._id).slice(-6).toUpperCase()}</div>
                    <div className="text-muted small">
                      {new Date(o.createdAt).toLocaleString()} · {o.items?.length || 0} items
                    </div>
                  </div>
                  <div className="text-end">
                    <Badge bg={statusVariant(o.status)} className="mb-2">
                      {o.status}
                    </Badge>
                    <div className="fw-bold">₹{Number(o.totalAmount || 0).toFixed(0)}</div>
                  </div>
                </div>
                {o.payment?.screenshotUrl ? (
                  <div className="mt-3">
                    <div className="text-muted small mb-1">Payment screenshot</div>
                    <a href={o.payment.screenshotUrl} target="_blank" rel="noreferrer">
                      View uploaded screenshot
                    </a>
                  </div>
                ) : null}
              </Card.Body>
            </Card>
          ))}
          {!orders.length ? <div className="text-muted">No orders yet.</div> : null}
        </div>
      )}
    </Container>
  );
}

