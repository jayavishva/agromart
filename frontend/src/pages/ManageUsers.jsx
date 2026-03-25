import React, { useEffect, useMemo, useState } from "react";
import { Container, Card, Table, Button, Spinner, Badge, InputGroup, Form } from "react-bootstrap";
import { toast } from "react-toastify";
import { api } from "../api/client";

function roleBadge(role) {
  if (role === "admin") return "dark";
  if (role === "farmer") return "success";
  return "secondary";
}

export function ManageUsers() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");

  const load = () => {
    setLoading(true);
    api
      .get("/api/admin/users")
      .then((res) => setUsers(res.data.users || []))
      .catch((e) => toast.error(e?.response?.data?.message || "Failed to load users"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return users;
    return users.filter((u) => String(u.email || "").toLowerCase().includes(term) || String(u.name || "").toLowerCase().includes(term));
  }, [users, q]);

  const block = async (id) => {
    try {
      await api.post(`/api/admin/block-user/${id}`);
      toast.success("User blocked");
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Block failed");
    }
  };

  const unblock = async (id) => {
    try {
      await api.post(`/api/admin/unblock-user/${id}`);
      toast.success("User unblocked");
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Unblock failed");
    }
  };

  const del = async (id, email) => {
    if (!confirm(`Delete user ${email || id}?`)) return;
    try {
      await api.delete(`/api/admin/delete-user/${id}`);
      toast.success("User deleted");
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Delete failed");
    }
  };

  return (
    <Container fluid className="px-3 py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h3 className="mb-0">Manage Users</h3>
      </div>

      <Card className="amz-card">
        <Card.Body>
          <InputGroup className="mb-3" style={{ maxWidth: 520 }}>
            <InputGroup.Text>Search</InputGroup.Text>
            <Form.Control value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or email…" />
          </InputGroup>

          {loading ? (
            <div className="py-5 text-center">
              <Spinner animation="border" />
            </div>
          ) : (
            <Table responsive hover className="align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u._id}>
                    <td className="fw-semibold">{u.name}</td>
                    <td className="text-muted">{u.email}</td>
                    <td>
                      <Badge bg={roleBadge(u.role)}>{u.role}</Badge>
                    </td>
                    <td>
                      {u.isBlocked ? (
                        <Badge bg="danger">blocked</Badge>
                      ) : (
                        <Badge bg="success" text="dark">
                          active
                        </Badge>
                      )}
                    </td>
                    <td className="text-end">
                      {u.isBlocked ? (
                        <Button size="sm" variant="outline-success" className="me-2" onClick={() => unblock(u._id)}>
                          Unblock
                        </Button>
                      ) : (
                        <Button size="sm" variant="warning" className="me-2" onClick={() => block(u._id)}>
                          Block
                        </Button>
                      )}
                      <Button size="sm" variant="outline-danger" onClick={() => del(u._id, u.email)}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
                {!filtered.length ? (
                  <tr>
                    <td colSpan={5} className="text-muted">
                      No users found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

