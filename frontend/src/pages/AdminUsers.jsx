import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import {
  listUsers,
  createAdminUser,
  updateUserRole,
  deleteAdminUser,
} from "../api/admin";
import { validateRegister } from "../utils/validators";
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
  const [deletingId, setDeletingId] = useState(null);

  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "traveler",
    acceptTerms: true,
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [creating, setCreating] = useState(false);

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

  async function handleDeleteUser(targetUser) {
    setError("");
    setDeletingId(targetUser.id);
    try {
      await deleteAdminUser(targetUser.id);
      setUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
      toast(`Deleted account ${targetUser.name}`, "info");
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCreateUser(e) {
    e.preventDefault();
    const requireAvatar = createForm.role !== "admin";
    const nextErrors = validateRegister({
      ...createForm,
      avatarFile,
      requireAvatar,
    });
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setCreating(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("name", createForm.name.trim());
      fd.append("email", createForm.email.trim());
      fd.append("password", createForm.password);
      fd.append("role", createForm.role);
      if (avatarFile) {
        fd.append("avatar", avatarFile);
      }

      const data = await createAdminUser(fd);
      setUsers((prev) => [...prev, data.user]);
      setCreateForm({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "traveler",
        acceptTerms: true,
      });
      setAvatarFile(null);
      toast(`Created ${data.user.role} account for ${data.user.name}`);
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setCreating(false);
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
    <section className="min-h-[calc(100vh-8rem)] bg-[#faf7f2] py-8 sm:py-12">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-700">
              Admin Console · RBAC User CRUD
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold text-stone-900 sm:text-4xl">
              Manage Users &amp; Roles
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Create accounts, enforce mandatory user avatars (optional for admin),
              assign roles, or delete accounts.
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or role..."
            aria-label="Search users"
            className="min-h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm sm:w-80"
          />
        </div>

        <div className="mt-6">
          <Alert>{error}</Alert>
        </div>

        <div className="mt-4 grid gap-8 lg:grid-cols-12">
          {/* Admin Create User Card */}
          <Card className="lg:col-span-4">
            <h2 className="font-display text-xl font-bold text-stone-900">
              Create User / Admin
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Profile picture is required for <strong>traveler</strong> &amp;{" "}
              <strong>guide</strong>, optional for <strong>admin</strong>.
            </p>

            <form onSubmit={handleCreateUser} className="mt-4 space-y-3">
              <Input
                id="admin-create-name"
                label="Full name"
                value={createForm.name}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, name: e.target.value }))
                }
                error={formErrors.name}
              />
              <Input
                id="admin-create-email"
                type="email"
                label="Email"
                value={createForm.email}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, email: e.target.value }))
                }
                error={formErrors.email}
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-create-role"
                  className="text-sm font-medium text-stone-700"
                >
                  Role
                </label>
                <select
                  id="admin-create-role"
                  value={createForm.role}
                  onChange={(e) => {
                    setCreateForm((p) => ({ ...p, role: e.target.value }));
                    setFormErrors((p) => ({ ...p, avatar: "" }));
                  }}
                  className="min-h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm capitalize"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <PasswordInput
                id="admin-create-pw"
                label="Password"
                value={createForm.password}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, password: e.target.value }))
                }
                error={formErrors.password}
              />
              <PasswordInput
                id="admin-create-cpw"
                label="Confirm password"
                value={createForm.confirmPassword}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    confirmPassword: e.target.value,
                  }))
                }
                error={formErrors.confirmPassword}
              />
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="admin-create-avatar"
                  className="text-sm font-medium text-stone-700"
                >
                  Profile Picture{" "}
                  <span className="text-xs font-semibold text-brand-700">
                    {createForm.role === "admin" ? "(Optional for Admin)" : "(Required)"}
                  </span>
                </label>
                <input
                  id="admin-create-avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    setAvatarFile(e.target.files?.[0] || null);
                    setFormErrors((p) => ({ ...p, avatar: "" }));
                  }}
                  className="w-full text-xs text-stone-600 file:mr-2 file:rounded-md file:border-0 file:bg-stone-900 file:px-3 file:py-2 file:font-semibold file:text-white"
                />
                {formErrors.avatar && (
                  <p className="text-xs text-red-600">{formErrors.avatar}</p>
                )}
              </div>
              <Button type="submit" disabled={creating} className="w-full">
                {creating ? "Creating..." : "Create Account"}
              </Button>
            </form>
          </Card>

          {/* Users Table */}
          <Card className="overflow-x-auto lg:col-span-8">
            {loading ? (
              <p className="py-8 text-center text-sm text-stone-500">
                Loading users...
              </p>
            ) : filteredUsers.length === 0 ? (
              <p className="py-8 text-center text-sm text-stone-500">
                No matching users found.
              </p>
            ) : (
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
                    <th className="py-3 pr-4">User</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Joined</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <Avatar user={u} size="sm" />
                          <span className="font-medium text-stone-900">
                            {u.name}
                            {u.id === currentUser.id && (
                              <span className="ml-1.5 text-xs text-stone-500">
                                (you)
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-stone-600">{u.email}</td>
                      <td className="py-3 pr-4">
                        <select
                          value={u.role}
                          disabled={updatingId === u.id || u.id === currentUser.id}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          aria-label={`Role for ${u.name}`}
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize text-stone-800 disabled:opacity-50"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 pr-4 text-stone-500">
                        {u.created_at
                          ? new Date(u.created_at).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="py-3 text-right">
                        {u.id === currentUser.id ? (
                          <span className="text-xs text-stone-400">Active</span>
                        ) : (
                          <button
                            type="button"
                            disabled={deletingId === u.id}
                            onClick={() => handleDeleteUser(u)}
                            className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === u.id ? "Removing..." : "Delete"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      </Container>
    </section>
  );
}
