import React from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";

export function AdminDashboard() {
  return (
    <Container className="py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h3 className="mb-0">Admin Dashboard</h3>
      </div>

      <Row className="g-3">
        <Col md={6} lg={4}>
          <Card className="amz-card h-100">
            <Card.Body className="d-flex flex-column">
              <h5 className="mb-1">Manage Users</h5>
              <div className="text-muted small mb-3">Block/unblock or delete accounts.</div>
              <div className="mt-auto">
                <Button as={Link} to="/admin/users" variant="warning">
                  Open
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4}>
          <Card className="amz-card h-100">
            <Card.Body className="d-flex flex-column">
              <h5 className="mb-1">Manage Products</h5>
              <div className="text-muted small mb-3">Approve/reject farmer product listings.</div>
              <div className="mt-auto">
                <Button as={Link} to="/admin/products" variant="warning">
                  Open
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={4}>
          <Card className="amz-card h-100">
            <Card.Body className="d-flex flex-column">
              <h5 className="mb-1">Orders</h5>
              <div className="text-muted small mb-3">View orders and payment screenshots.</div>
              <div className="mt-auto">
                <Button as={Link} to="/admin/orders" variant="outline-dark">
                  Coming next
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

