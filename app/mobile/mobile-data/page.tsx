
"use client";

import { useEffect, useState } from "react";

const API = "https://www.crytponews.fun/mobile";
type Article = {
  id: number;
  slug: string;
  title: string;
  category?: string;
  author?: string;
  source?: string;
  description?: string;
  full_text?: string;
  image?: string;
  meta_title?: string;
  meta_description?: string;
  tags?: any;
  content_json?: any;
  status: "draft" | "published";
};

const emptyArticle = {
  slug: "",
  title: "",
  category: "bitcoin",
  author: "Editorial Desk",
  source: "CryptoNestNews",
  description: "",
  full_text: "",
  image: "",
  meta_title: "",
  meta_description: "",
  tags: "[]",
  content_json: "{}",
  status: "draft" as "draft" | "published",
};

export default function MobileDataPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginKey, setLoginKey] = useState("");
  const [csrf, setCsrf] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyArticle);

  const [total, setTotal] = useState(0);

  function readCsrf() {
    const match = document.cookie.match(/(?:^|; )mobile_csrf=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : "";
  }

  async function request(path: string, options: RequestInit = {}) {
    const headers = new Headers(options.headers);

    headers.set("Content-Type", "application/json");

    if (options.method && options.method !== "GET") {
      const token = csrf || readCsrf();
      headers.set("X-CSRF-Token", token);
    }

    const response = await fetch(`${API}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.detail || `Request failed (${response.status})`);
    }

    if (response.status === 204) return null;

    return response.json();
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ key: loginKey }),
      });

      setCsrf(result.csrf_token);
      setLoggedIn(true);
      setLoginKey("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadArticles() {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: "1",
        page_size: "100",
      });

      if (search.trim()) params.set("q", search.trim());

      const result = await request(`/articles?${params}`);

      setArticles(result.items || []);
      setTotal(result.total || 0);
    } catch (err: any) {
      setError(err.message);

      if (err.message.includes("Login required")) {
        setLoggedIn(false);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const result = await fetch(`${API}/auth/me`, {
          credentials: "include",
        });

        if (result.ok && active) {
          setCsrf(readCsrf());
          setLoggedIn(true);
        }
      } catch {
        // User remains on login screen.
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loggedIn) loadArticles();
  }, [loggedIn]);

  function newArticle() {
    setEditing(null);
    setForm({ ...emptyArticle });
    setShowForm(true);
  }

  function editArticle(article: Article) {
    setEditing(article.id);

    setForm({
      slug: article.slug || "",
      title: article.title || "",
      category: article.category || "",
      author: article.author || "",
      source: article.source || "",
      description: article.description || "",
      full_text: article.full_text || "",
      image: article.image || "",
      meta_title: article.meta_title || "",
      meta_description: article.meta_description || "",
      tags: JSON.stringify(article.tags ?? [], null, 2),
      content_json: JSON.stringify(article.content_json ?? {}, null, 2),
      status: article.status,
    });

    setShowForm(true);
  }

  async function saveArticle(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      let tags;
      let content_json;

      try {
        tags = JSON.parse(form.tags || "[]");
        content_json = JSON.parse(form.content_json || "{}");
      } catch {
        throw new Error("Tags aur Content JSON ka format check karein.");
      }

      const payload = {
        ...form,
        tags,
        content_json,
      };

      await request(
        editing ? `/articles/${editing}` : "/articles",
        {
          method: editing ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setShowForm(false);
      setEditing(null);
      setForm({ ...emptyArticle });

      await loadArticles();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteArticle(id: number) {
    if (!confirm("Are you sure you want to delete this article?")) return;

    try {
      await request(`/articles/${id}`, { method: "DELETE" });
      await loadArticles();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function logout() {
    try {
      await request("/auth/logout", { method: "POST" });
    } catch (err: any) {
      setError(err.message);
    }

    setLoggedIn(false);
    setCsrf("");
    setArticles([]);
  }

  const visibleArticles = articles.filter((article) => {
    if (filter === "all") return true;
    return article.status === filter;
  });

  const drafts = articles.filter((a) => a.status === "draft").length;
  const published = articles.filter((a) => a.status === "published").length;

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #303746",
    borderRadius: "9px",
    background: "#111827",
    color: "#fff",
    fontSize: "14px",
    boxSizing: "border-box" as const,
  };

  const labelStyle = {
    display: "block",
    marginBottom: "7px",
    fontSize: "13px",
    fontWeight: 600,
    color: "#cbd5e1",
  };

  if (!loggedIn) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "#080d18",
        color: "white",
        display: "grid",
        placeItems: "center",
        padding: "20px",
      }}>
        <form onSubmit={login} style={{
          width: "100%",
          maxWidth: "390px",
          padding: "28px",
          background: "#111827",
          border: "1px solid #263246",
          borderRadius: "18px",
          boxSizing: "border-box",
        }}>
          <h1 style={{ fontSize: "25px", marginBottom: "8px" }}>
            CryptoNestNews
          </h1>

          <p style={{ color: "#94a3b8", marginBottom: "28px" }}>
            Mobile Publishing Panel
          </p>

          <label style={labelStyle}>Login Key</label>

          <input
            type="password"
            value={loginKey}
            onChange={(e) => setLoginKey(e.target.value)}
            placeholder="Enter your login key"
            required
            style={inputStyle}
          />

          {error && (
            <p style={{ color: "#fb7185", fontSize: "13px" }}>
              {error}
            </p>
          )}

          <button disabled={loading} style={primaryButton}>
            {loading ? "Logging in..." : "Secure Login"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080d18",
      color: "#f8fafc",
      padding: "18px",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{ maxWidth: "1050px", margin: "auto" }}>

        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "25px",
        }}>
          <div>
            <h1 style={{ fontSize: "23px", margin: 0 }}>
              CryptoNestNews
            </h1>
            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              Mobile Article Manager
            </p>
          </div>

          <button onClick={logout} style={secondaryButton}>
            Logout
          </button>
        </header>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "10px",
          marginBottom: "22px",
        }}>
          <Stat title="Total" value={total} />
          <Stat title="Published" value={published} />
          <Stat title="Drafts" value={drafts} />
        </div>

        <div style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginBottom: "18px",
        }}>
          <button onClick={newArticle} style={primaryButton}>
            + Add Article
          </button>

          <button onClick={loadArticles} style={secondaryButton}>
            Refresh
          </button>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") loadArticles();
          }}
          placeholder="Search articles..."
          style={{ ...inputStyle, marginBottom: "12px" }}
        />

        <div style={{
          display: "flex",
          gap: "8px",
          marginBottom: "18px",
          flexWrap: "wrap",
        }}>
          {["all", "published", "draft"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              style={{
                ...secondaryButton,
                background: filter === item ? "#2563eb" : "#172033",
              }}
            >
              {item.toUpperCase()}
            </button>
          ))}
        </div>

        {error && (
          <p style={{ color: "#fb7185", fontSize: "14px" }}>{error}</p>
        )}

        {loading && <p style={{ color: "#94a3b8" }}>Loading...</p>}

        <div style={{ display: "grid", gap: "12px" }}>
          {visibleArticles.map((article) => (
            <article key={article.id} style={{
              background: "#111827",
              border: "1px solid #263246",
              borderRadius: "12px",
              padding: "16px",
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "10px",
              }}>
                <span style={{
                  fontSize: "11px",
                  color: article.status === "published" ? "#4ade80" : "#fbbf24",
                  fontWeight: "bold",
                }}>
                  {article.status.toUpperCase()}
                </span>
                <span style={{ color: "#64748b", fontSize: "12px" }}>
                  ID: {article.id}
                </span>
              </div>

              <h3 style={{ fontSize: "16px", lineHeight: 1.5 }}>
                {article.title}
              </h3>

              <p style={{ color: "#94a3b8", fontSize: "12px" }}>
                {article.category} · {article.author}
              </p>

              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  onClick={() => editArticle(article)}
                  style={secondaryButton}
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteArticle(article.id)}
                  style={deleteButton}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}

          {!loading && visibleArticles.length === 0 && (
            <p style={{ color: "#94a3b8", textAlign: "center" }}>
              No articles found.
            </p>
          )}
        </div>

        {showForm && (
          <div style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.85)",
            zIndex: 100,
            overflowY: "auto",
            padding: "15px",
          }}>
            <form onSubmit={saveArticle} style={{
              maxWidth: "750px",
              margin: "20px auto",
              padding: "22px",
              background: "#111827",
              border: "1px solid #334155",
              borderRadius: "16px",
            }}>
              <h2 style={{ fontSize: "21px", marginTop: 0 }}>
                {editing ? "Edit Article" : "Create Article"}
              </h2>

              <Field label="Article Title">
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  style={inputStyle}
                />
              </Field>

              <Field label="Slug">
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="article-url-slug"
                  style={inputStyle}
                />
              </Field>

              <Field label="Category">
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  style={inputStyle}
                />
              </Field>

              <Field label="Author">
                <input
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  style={inputStyle}
                />
              </Field>

              <Field label="Source">
                <input
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  style={inputStyle}
                />
              </Field>

              <Field label="Short Description / Excerpt">
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  style={inputStyle}
                />
              </Field>

              <Field label="Article Content">
                <textarea
                  value={form.full_text}
                  onChange={(e) => setForm({ ...form, full_text: e.target.value })}
                  rows={10}
                  style={inputStyle}
                  placeholder="Write article content..."
                />
              </Field>

              <Field label="Featured Image URL">
                <input
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  style={inputStyle}
                  placeholder="https://..."
                />
              </Field>

              <Field label="SEO Meta Title">
                <input
                  value={form.meta_title}
                  onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                  style={inputStyle}
                />
              </Field>

              <Field label="SEO Meta Description">
                <textarea
                  value={form.meta_description}
                  onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                  rows={3}
                  style={inputStyle}
                />
              </Field>

              <Field label="Tags (JSON array)">
                <textarea
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  rows={3}
                  style={inputStyle}
                  placeholder='["Bitcoin", "Crypto"]'
                />
              </Field>

              <Field label="Content JSON">
                <textarea
                  value={form.content_json}
                  onChange={(e) => setForm({ ...form, content_json: e.target.value })}
                  rows={6}
                  style={inputStyle}
                  placeholder="Rich content metadata JSON"
                />
              </Field>

              <Field label="Article Status">
                <select
                  value={form.status}
                  onChange={(e) => setForm({
                    ...form,
                    status: e.target.value as "draft" | "published",
                  })}
                  style={inputStyle}
                >
                  <option value="draft">Save as Draft</option>
                  <option value="published">Publish Article</option>
                </select>
              </Field>

              <div style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                marginTop: "20px",
              }}>
                <button disabled={saving} style={primaryButton}>
                  {saving ? "Saving..." : editing ? "Update Article" : "Save Article"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={secondaryButton}
                >
                  Cancel
                </button>
              </div>

              {error && (
                <p style={{ color: "#fb7185" }}>{error}</p>
              )}
            </form>
          </div>
        )}
      </div>
    </main>
  );
}

function Field({ label, children }: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: "17px" }}>
      <label style={{
        display: "block",
        marginBottom: "7px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#cbd5e1",
      }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <div style={{
      background: "#111827",
      border: "1px solid #263246",
      borderRadius: "12px",
      padding: "15px 10px",
    }}>
      <p style={{ color: "#94a3b8", fontSize: "12px", margin: 0 }}>
        {title}
      </p>
      <strong style={{ fontSize: "23px" }}>{value}</strong>
    </div>
  );
}

const primaryButton: React.CSSProperties = {
  padding: "12px 17px",
  border: 0,
  borderRadius: "9px",
  background: "#2563eb",
  color: "white",
  fontWeight: 600,
  cursor: "pointer",
};

const secondaryButton: React.CSSProperties = {
  padding: "11px 14px",
  border: "1px solid #334155",
  borderRadius: "9px",
  background: "#172033",
  color: "white",
  cursor: "pointer",
};

const deleteButton: React.CSSProperties = {
  ...secondaryButton,
  background: "#7f1d1d",
  borderColor: "#991b1b",
};
