import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import {
  listDocuments,
  uploadDocumentApi,
  updateDocumentApi,
  deleteDocumentApi,
} from "../api/documents";
import { DISTRICTS } from "../data/bagmatiData";
import { uploadUrl } from "../utils/urls";

const DOC_TYPES = [
  { id: "permit", label: "TIMS / Park Entry Permit" },
  { id: "passport", label: "Passport / ID Scan" },
  { id: "guide-license", label: "Nepal Guide License" },
  { id: "insurance", label: "Trekking Insurance" },
  { id: "brochure", label: "Official Province Brochure" },
];

const EMPTY_DOC = {
  title: "",
  docType: "permit",
  district: "rasuwa",
  notes: "",
  isOfficial: false,
};

export default function TravelDocuments() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [scope, setScope] = useState(isAdmin ? "all" : "mine");
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_DOC);
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    listDocuments(scope)
      .then((data) => {
        if (!cancelled && Array.isArray(data?.documents)) {
          setDocuments(data.documents);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load documents");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [scope]);

  function startEdit(doc) {
    setEditingId(doc.id);
    setForm({
      title: doc.title || "",
      docType: doc.doc_type || "permit",
      district: doc.district || "all",
      notes: doc.notes || "",
      isOfficial: Boolean(doc.is_official),
    });
    setFile(null);
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_DOC);
    setFile(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.title.trim().length < 3) {
      setError("Document title must be at least 3 characters.");
      return;
    }
    if (!editingId && !file) {
      setError("Choose a PDF, JPG, PNG, or WebP document file to upload.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("docType", form.docType);
      fd.append("district", form.district);
      fd.append("notes", form.notes.trim());
      if (isAdmin) {
        fd.append("isOfficial", String(form.isOfficial));
      }
      if (file) {
        fd.append("file", file);
      }

      if (editingId) {
        const res = await updateDocumentApi(editingId, fd);
        setDocuments((prev) =>
          prev.map((d) => (d.id === editingId ? res.document : d))
        );
        toast("Document updated");
        cancelEdit();
      } else {
        const res = await uploadDocumentApi(fd);
        setDocuments((prev) => [res.document, ...prev]);
        toast("Document uploaded");
        setForm(EMPTY_DOC);
        setFile(null);
      }
    } catch (err) {
      setError(err.message || "Unable to upload document");
      toast(err.message || "Unable to upload document", "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerify(doc, nextStatus) {
    try {
      const res = await updateDocumentApi(doc.id, {
        status: nextStatus,
        adminNote:
          nextStatus === "verified"
            ? "Verified by Bagmati Tourism Desk"
            : "Please re-upload clearer permit scan",
      });
      setDocuments((prev) =>
        prev.map((d) => (d.id === doc.id ? res.document : d))
      );
      toast(`Document marked ${nextStatus}`);
    } catch (err) {
      toast(err.message || "Verification failed", "error");
    }
  }

  async function handleDelete(id) {
    try {
      await deleteDocumentApi(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      if (editingId === id) cancelEdit();
      toast("Document deleted", "info");
    } catch (err) {
      toast(err.message || "Delete failed", "error");
    }
  }

  return (
    <section className="min-h-[calc(100vh-8rem)] bg-[#faf7f2] py-8 sm:py-12">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-700">
              User &amp; Admin File Upload CRUD
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold text-stone-900 sm:text-4xl">
              Travel Permits &amp; Documents Vault
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Upload trekking permits, licenses, or IDs (PDF/JPG/PNG/WebP up to 5 MB).
              Admins verify submissions or publish official brochures.
            </p>
          </div>

          {isAdmin && (
            <div className="flex gap-2">
              <Button
                variant={scope === "all" ? "primary" : "outline"}
                onClick={() => {
                  setLoading(true);
                  setScope("all");
                }}
              >
                All Submissions (Admin)
              </Button>
              <Button
                variant={scope === "mine" ? "primary" : "outline"}
                onClick={() => {
                  setLoading(true);
                  setScope("mine");
                }}
              >
                My &amp; Official Docs
              </Button>
            </div>
          )}
        </div>

        <Alert>{error}</Alert>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Upload / Edit Form */}
          <Card className="lg:col-span-5">
            <h2 className="font-display text-xl font-bold text-stone-900">
              {editingId ? "Edit Uploaded Document" : "Upload New Document"}
            </h2>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-stone-700">
                  Document Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="e.g. Langtang National Park Entry Permit"
                  className="mt-1 min-h-10 w-full rounded-lg border border-stone-300 px-3 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-stone-700">
                    Document Category
                  </label>
                  <select
                    value={form.docType}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, docType: e.target.value }))
                    }
                    className="mt-1 min-h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  >
                    {DOC_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700">
                    District
                  </label>
                  <select
                    value={form.district}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, district: e.target.value }))
                    }
                    className="mt-1 min-h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700">
                  Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, notes: e.target.value }))
                  }
                  placeholder="Entry checkpoint or issue number..."
                  className="mt-1 w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                />
              </div>

              {isAdmin && (
                <label className="flex items-center gap-2 text-xs font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={form.isOfficial}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, isOfficial: e.target.checked }))
                    }
                    className="h-4 w-4 accent-brand-600"
                  />
                  Publish as Official Province Brochure / Notice (visible to all users)
                </label>
              )}

              <div>
                <label className="text-xs font-semibold text-stone-700">
                  {editingId
                    ? "Replace File (optional, PDF/JPG/PNG/WebP)"
                    : "Choose File (PDF, JPG, PNG, WebP · max 5 MB)"}
                </label>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="mt-1 w-full text-xs text-stone-600 file:mr-2 file:rounded-md file:border-0 file:bg-stone-900 file:px-3 file:py-2 file:font-semibold file:text-white"
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting
                    ? "Uploading..."
                    : editingId
                      ? "Save Changes"
                      : "Upload Document"}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={cancelEdit}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </Card>

          {/* Documents List */}
          <Card className="lg:col-span-7">
            <h2 className="font-display border-b border-stone-200 pb-3 text-xl font-bold text-stone-900">
              Stored Files ({documents.length})
            </h2>

            {loading ? (
              <p className="py-10 text-center text-sm text-stone-500">
                Loading vault...
              </p>
            ) : documents.length === 0 ? (
              <p className="py-10 text-center text-sm text-stone-500">
                No documents uploaded yet. Upload your first permit or official file.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-xl border border-stone-200 bg-[#faf7f2] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-stone-900">
                            {doc.title}
                          </h3>
                          {doc.is_official && (
                            <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                              Official Notice
                            </span>
                          )}
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                              doc.status === "verified"
                                ? "bg-emerald-100 text-emerald-800"
                                : doc.status === "rejected"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {doc.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-stone-500">
                          {doc.original_name} • {doc.doc_type} • Uploaded by{" "}
                          {doc.owner_name}
                        </p>
                      </div>

                      <a
                        href={uploadUrl(doc.file_path)}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
                      >
                        Open File
                      </a>
                    </div>

                    {doc.notes && (
                      <p className="mt-2 text-xs text-stone-600">{doc.notes}</p>
                    )}
                    {doc.admin_note && (
                      <p className="mt-1 text-xs font-medium text-brand-700">
                        Desk note: {doc.admin_note}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-stone-200 pt-3">
                      <button
                        type="button"
                        onClick={() => startEdit(doc)}
                        className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                      >
                        Edit
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleVerify(doc, "verified")}
                            className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVerify(doc, "rejected")}
                            className="rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id)}
                        className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </Container>
    </section>
  );
}
