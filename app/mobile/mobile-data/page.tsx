
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

const API = "https://www.crytponews.fun/mobile";

type Article = {
  id: number;
  slug: string;
  title: string;
  category?: string;
  source?: string;
  author?: string;
  description?: string;
  full_text?: string;
  published_at?: string;
  source_url?: string;
  url?: string;
  image?: string;
  featured_image?: string;
  content_json?: string;
  meta_title?: string;
  meta_description?: string;
  tags?: string | string[];
  sources_json?: string;
  status?: "draft" | "published";
};

type FormState = {
  title: string;
  slug: string;
  category: string;
  author: string;
  source: string;
  description: string;
  full_text: string;
  image: string;
  source_url: string;
  meta_title: string;
  meta_description: string;
  tags: string;
  status: "draft" | "published";
  published_at: string;
};

const emptyForm: FormState = {
  title: "",
  slug: "",
  category: "markets",
  author: "",
  source: "",
  description: "",
  full_text: "",
  image: "",
  source_url: "",
  meta_title: "",
  meta_description: "",
  tags: "",
  status: "draft",
  published_at: "",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseTags(value: Article["tags"]): string[] {
  if (Array.isArray(value)) return value;

  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Support comma-separated tags too.
  }

  return value.split(",").map((tag) => tag.trim()).filter(Boolean);
}

function dateForInput(value?: string) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return local.toISOString().slice(0, 16);
}

function readCookie(name: string) {
  if (typeof document === "undefined") return "";

  const item = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`));

  return item ? decodeURIComponent(item.split("=").slice(1).join("=")) : "";
}

async function request(
  path: string,
  options: RequestInit = {}
) {
  const method = (options.method || "GET").toUpperCase();

  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const csrf = readCookie("mobile_csrf");

    if (csrf) headers.set("X-CSRF-Token", csrf);
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    method,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  const text = await response.text();

  let data: any = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { detail: text };
  }

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || `Request failed (${response.status})`
    );
  }

  return data;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block space-y-2">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </span>

      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-[4px] border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block space-y-2">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </span>

      <textarea
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full resize-y rounded-[4px] border border-border bg-background px-3 py-3 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary"
      />
    </label>
  );
}

export default function MobileArticlePage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loginKey, setLoginKey] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const update = (key: keyof FormState, value: string) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await request("/articles?page=1&page_size=100");

      const list = Array.isArray(data)
        ? data
        : data.items || data.articles || data.results || [];

      setArticles(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load articles"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    request("/auth/me")
      .then(() => {
        if (!active) return;
        setLoggedIn(true);
      })
      .catch(() => {
        if (!active) return;
        setLoggedIn(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loggedIn) loadArticles();
  }, [loggedIn, loadArticles]);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();

    setLoginLoading(true);
    setError("");

    try {
      await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ login_key: loginKey }),
      });

      setLoggedIn(true);
      setLoginKey("");
      setMessage("Login successful");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoginLoading(false);
    }
  }

  async function logout() {
    try {
      await request("/auth/logout", { method: "POST" });
    } catch {
      // Clear the local panel state even if logout request fails.
    }

    setLoggedIn(false);
    setArticles([]);
    setShowForm(false);
    setEditingId(null);
  }

  function openNewArticle() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage("");
    setError("");
  }

  function openEdit(article: Article) {
    setEditingId(article.id);

    setForm({
      title: article.title || "",
      slug: article.slug || "",
      category: article.category || "markets",
      author: article.author || "",
      source: article.source || "",
      description: article.description || "",
      full_text: article.full_text || "",
      image: article.image || article.featured_image || "",
      source_url: article.source_url || "",
      meta_title: article.meta_title || "",
      meta_description: article.meta_description || "",
      tags: parseTags(article.tags).join(", "),
      status: article.status || "draft",
      published_at: dateForInput(article.published_at),
    });

    setShowForm(true);
    setMessage("");
    setError("");
  }

  function insertContent(marker: string) {
    const addition =
      marker === "## "
        ? "\n\n## Heading\n\n"
        : marker === "> "
          ? "\n\n> Quote text\n\n"
          : marker === "- "
            ? "\n\n- First item\n- Second item\n\n"
            : "\n\n";

    update(
      "full_text",
      form.full_text
        ? `${form.full_text}${addition}`
        : addition.trimStart()
    );
  }

  async function saveArticle(event: React.FormEvent) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const tags = form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        category: form.category.trim() || "markets",
        author: form.author.trim(),
        source: form.source.trim(),
        description: form.description.trim(),
        full_text: form.full_text,
        image: form.image.trim(),
        featured_image: form.image.trim(),
        source_url: form.source_url.trim(),
        url: form.source_url.trim(),
        meta_title: form.meta_title.trim(),
        meta_description: form.meta_description.trim(),
        tags: JSON.stringify(tags),
        sources_json: JSON.stringify(
          form.source_url.trim() ? [form.source_url.trim()] : []
        ),
        content_json: JSON.stringify({
          format: "article-body-text-v1",
          content: form.full_text,
        }),
        published_at: form.published_at
          ? new Date(form.published_at).toISOString()
          : null,
        status: form.status,
      };

      if (editingId !== null) {
        await request(`/articles/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setMessage("Article updated successfully");
      } else {
        await request("/articles", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setMessage("Article created successfully");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadArticles();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save article"
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteArticle(article: Article) {
    const confirmed = window.confirm(
      `Delete "${article.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await request(`/articles/${article.id}`, {
        method: "DELETE",
      });

      setMessage("Article deleted successfully");
      await loadArticles();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete article"
      );
    }
  }

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesSearch = [
        article.title,
        article.slug,
        article.category,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || article.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [articles, search, statusFilter]);

  const publishedCount = articles.filter(
    (article) => article.status === "published"
  ).length;

  const draftCount = articles.filter(
    (article) => article.status === "draft"
  ).length;

  if (checking) {
    return (
      <main className="mx-auto max-w-[1180px] px-4 py-12 sm:px-6">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
          Checking session...
        </p>
      </main>
    );
  }

  if (!loggedIn) {
    return (
      <main className="mx-auto flex min-h-screen max-w-[1180px] items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md rounded-[4px] border border-border bg-card p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
            CryptoNestNews
          </p>

          <h1 className="mt-3 font-display text-3xl text-foreground">
            Mobile Publishing
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Sign in to manage your articles.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <Field
              label="Login Key"
              value={loginKey}
              onChange={setLoginKey}
              type="password"
              placeholder="Enter your login key"
              required
            />

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-[4px] bg-primary px-4 py-3 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loginLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-[1180px] px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
            CryptoNestNews
          </p>

          <h1 className="mt-2 font-display text-3xl text-foreground">
            Article Publishing
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your articles and SEO content.
          </p>
        </div>

        <button
          onClick={logout}
          className="rounded-[4px] border border-border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Logout
        </button>
      </header>

      <section className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-[4px] border border-border bg-card p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Total
          </p>
          <p className="mt-2 font-display text-2xl text-foreground">
            {articles.length}
          </p>
        </div>

        <div className="rounded-[4px] border border-border bg-card p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Published
          </p>
          <p className="mt-2 font-display text-2xl text-foreground">
            {publishedCount}
          </p>
        </div>

        <div className="rounded-[4px] border border-border bg-card p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Drafts
          </p>
          <p className="mt-2 font-display text-2xl text-foreground">
            {draftCount}
          </p>
        </div>
      </section>

      {message && (
        <div className="mt-5 rounded-[4px] border border-border bg-card px-4 py-3 text-sm text-foreground">
          {message}
        </div>
      )}

      {error && (
        <div className="mt-5 rounded-[4px] border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-500">
          {error}
        </div>
      )}

      {showForm ? (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                {editingId ? "Edit Article" : "New Article"}
              </p>

              <h2 className="mt-2 font-display text-2xl text-foreground">
                Article Details
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={saveArticle} className="mt-6 space-y-8">
            <section className="space-y-5">
              <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                Basic Information
              </h3>

              <Field
                label="Article Title"
                value={form.title}
                onChange={(value) => {
                  setForm((previous) => ({
                    ...previous,
                    title: value,
                    slug:
                      editingId === null
                        ? slugify(value)
                        : previous.slug,
                  }));
                }}
                placeholder="Enter article title"
                required
              />

              <Field
                label="Slug"
                value={form.slug}
                onChange={(value) => update("slug", slugify(value))}
                placeholder="article-url-slug"
                required
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Category"
                  value={form.category}
                  onChange={(value) => update("category", value)}
                  placeholder="markets"
                />

                <Field
                  label="Author"
                  value={form.author}
                  onChange={(value) => update("author", value)}
                  placeholder="Editorial Desk"
                />

                <Field
                  label="Source"
                  value={form.source}
                  onChange={(value) => update("source", value)}
                  placeholder="News source"
                />

                <Field
                  label="Published At"
                  type="datetime-local"
                  value={form.published_at}
                  onChange={(value) => update("published_at", value)}
                />
              </div>

              <TextArea
                label="Description / Excerpt"
                value={form.description}
                onChange={(value) => update("description", value)}
                placeholder="Short article summary..."
                rows={4}
              />
            </section>

            <section className="space-y-5 border-t border-border pt-7">
              <div>
                <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                  Article Content
                </h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  Content format supported by your ArticleBody component.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Paragraph", marker: "\n\n" },
                  { label: "H2 Heading", marker: "## " },
                  { label: "Quote", marker: "> " },
                  { label: "Bullet List", marker: "- " },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => insertContent(item.marker)}
                    className="rounded-[4px] border border-border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    + {item.label}
                  </button>
                ))}
              </div>

              <TextArea
                label="Full Article Text"
                value={form.full_text}
                onChange={(value) => update("full_text", value)}
                placeholder={`Write your article here...

## Market Analysis

Your paragraph goes here.

> Important quote

- First point
- Second point`}
                rows={18}
              />

              <p className="text-xs leading-relaxed text-muted-foreground">
                Use blank lines between paragraphs. Start headings with ##,
                quotes with &gt; and bullet items with -.
              </p>
            </section>

            <section className="space-y-5 border-t border-border pt-7">
              <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                Featured Image & Sources
              </h3>

              <Field
                label="Image URL"
                value={form.image}
                onChange={(value) => update("image", value)}
                placeholder="https://example.com/image.jpg"
              />

              {form.image && (
                <div className="overflow-hidden rounded-[4px] border border-border">
                  <img
                    src={form.image}
                    alt="Article image preview"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}

              <Field
                label="Source URL"
                value={form.source_url}
                onChange={(value) => update("source_url", value)}
                placeholder="https://source-website.com/article"
              />

              <Field
                label="Tags (comma separated)"
                value={form.tags}
                onChange={(value) => update("tags", value)}
                placeholder="Bitcoin, Crypto, Markets"
              />
            </section>

            <section className="space-y-5 border-t border-border pt-7">
              <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                SEO Settings
              </h3>

              <Field
                label="Meta Title"
                value={form.meta_title}
                onChange={(value) => update("meta_title", value)}
                placeholder="SEO title"
              />

              <TextArea
                label="Meta Description"
                value={form.meta_description}
                onChange={(value) => update("meta_description", value)}
                placeholder="SEO description..."
                rows={3}
              />
            </section>

            <section className="space-y-5 border-t border-border pt-7">
              <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                Publishing
              </h3>

              <label className="block space-y-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  Article Status
                </span>

                <select
                  value={form.status}
                  onChange={(event) =>
                    update("status", event.target.value)
                  }
                  className="w-full rounded-[4px] border border-border bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-primary"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>
            </section>

            <div className="flex flex-wrap gap-3 border-t border-border pt-6">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-[4px] bg-primary px-5 py-3 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : form.status === "published"
                    ? "Publish Article"
                    : "Save Draft"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-[4px] border border-border px-5 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl text-foreground">
              Articles
            </h2>

            <button
              onClick={openNewArticle}
              className="rounded-[4px] bg-primary px-4 py-3 font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90"
            >
              + New Article
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_180px]">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title or slug..."
              className="w-full rounded-[4px] border border-border bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-primary"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-[4px] border border-border bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-primary"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          {loading ? (
            <p className="py-10 text-center font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
              Loading articles...
            </p>
          ) : filteredArticles.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No articles found.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="rounded-[4px] border border-border bg-card p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-primary">
                          {article.category || "Markets"}
                        </span>

                        <span className="text-muted-foreground">·</span>

                        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                          {article.status || "Unknown"}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-lg leading-snug text-foreground">
                        {article.title}
                      </h3>

                      <p className="mt-2 break-all font-mono text-[10px] text-muted-foreground">
                        /articles/{article.slug}
                      </p>

                      {article.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          {article.description}
                        </p>
                      )}
                    </div>

                    {article.image && (
                      <img
                        src={article.image}
                        alt=""
                        className="h-16 w-24 rounded-[4px] border border-border object-cover"
                      />
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                    <button
                      onClick={() => openEdit(article)}
                      className="rounded-[4px] border border-border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-foreground hover:border-primary hover:text-primary"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteArticle(article)}
                      className="rounded-[4px] border border-border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-red-500 hover:border-red-500"
                    >
                      Delete
                    </button>

                    <a
                      href={`/articles/${article.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-[4px] border border-border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground hover:border-primary hover:text-primary"
                    >
                      View Article
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}

          <button
            onClick={loadArticles}
            disabled={loading}
            className="mt-5 w-full rounded-[4px] border border-border px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:border-primary hover:text-primary disabled:opacity-50"
          >
            Refresh Articles
          </button>
        </section>
      )}
    </main>
  );
}
