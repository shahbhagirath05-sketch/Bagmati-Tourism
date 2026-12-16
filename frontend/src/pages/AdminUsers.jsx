import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import { listUsers, updateUserRole } from "../api/admin";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useDebounce } from "../hooks/useDebounce";

const ROLES = ["traveler", "guide", "admin"];

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    listUsers()
      .then((data) => {
        if (!cancelled && Array.isArray(data?.users)) {
          setUsers(data.users);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRoleChange(userId, nextRole) {
    setError("");
    setUpdatingId(userId);
    try {
      const data = await updateUserRole(userId, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? data.user : u))
      );
      toast(`Updated ${data.user.name}'s role to ${data.user.role}`);
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setUpdatingId(null);
    }
  }

  const query = debouncedSearch.trim().toLowerCase();
  const filteredUsers = query
    ? users.filter(
        (u) =>
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query) ||
          u.role.toLowerCase().includes(query)
      )
    : users;

  return (
    <Container className="py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
            Admin Console
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Manage Users
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Only administrators can view accounts and update user roles.
          </p>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or role..."
          aria-label="Search users"
          className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm sm:w-72"
        />
      </div>

      <div className="mt-6">
        <Alert>{error}</Alert>
      </div>

      <Card className="mt-4 overflow-x-auto">
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Loading users...
          </p>
        ) : filteredUsers.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No matching users found.
          </p>
        ) : (
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-3 pr-4">User</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <Avatar user={u} size="sm" />
                      <span className="font-medium text-slate-900">
                        {u.name}
                        {u.id === currentUser.id && (
                          <span className="ml-1.5 text-xs text-slate-500">
                            (you)
                          </span>
                        )}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                  <td className="py-3 pr-4">
                    <select
                      value={u.role}
                      disabled={updatingId === u.id || u.id === currentUser.id}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      aria-label={`Role for ${u.name}`}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize text-slate-800 disabled:opacity-50"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 text-slate-500">
                    {u.created_at
                      ? new Date(u.created_at).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </Container>
  );
}
