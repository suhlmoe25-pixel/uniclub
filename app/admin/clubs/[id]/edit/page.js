"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";

export default function EditClubPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    club_name: "",
    category: "",
    description: "",
    president: "",
    image_url: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchClub() {
      try {
        const response = await fetch(`/api/clubs/${id}`);

        if (!response.ok) {
          throw new Error("Club not found");
        }

        const data = await response.json();

        setForm({
          club_name: data.club_name || "",
          category: data.category || "",
          description: data.description || "",
          president: data.president || "",
          image_url: data.image_url || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchClub();
  }, [id]);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/clubs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update club");
      }

      router.push("/admin/clubs");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-600">
        Loading club information...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F8FF]">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#1745B8] to-[#EC4899] px-6 py-7 text-white">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/admin/clubs"
            className="inline-flex items-center gap-2 text-sm text-white/90 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Club Management
          </Link>

          <h1 className="mt-4 text-3xl font-bold">
            Edit Club
          </h1>

          <p className="mt-2 text-sm text-white/90">
            Update university club information.
          </p>
        </div>
      </header>

      {/* Form */}
      <div className="mx-auto max-w-3xl px-6 py-10">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl bg-white p-8 shadow-md"
        >
          {/* Club Name */}
          <div>
            <label className="mb-2 block font-semibold text-slate-700">
              Club Name *
            </label>

            <input
              name="club_name"
              value={form.club_name}
              onChange={handleChange}
              maxLength={100}
              required
              className="w-full rounded-lg border border-slate-200 p-3 text-slate-900 outline-none focus:border-pink-400"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block font-semibold text-slate-700">
              Category *
            </label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-200 bg-white p-3 text-slate-900 outline-none focus:border-pink-400"
            >
              <option value="">Select Category</option>
              <option value="Arts">Arts</option>
              <option value="Sports">Sports</option>
              <option value="Technology">Technology</option>
              <option value="Community">Community</option>
              <option value="Academic">Academic</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block font-semibold text-slate-700">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              maxLength={500}
              className="w-full rounded-lg border border-slate-200 p-3 text-slate-900 outline-none focus:border-pink-400"
            />
          </div>

          {/* President */}
          <div>
            <label className="mb-2 block font-semibold text-slate-700">
              Club President
            </label>

            <input
              name="president"
              value={form.president}
              onChange={handleChange}
              maxLength={100}
              className="w-full rounded-lg border border-slate-200 p-3 text-slate-900 outline-none focus:border-pink-400"
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="mb-2 block font-semibold text-slate-700">
              Club Image URL
            </label>

            <input
              name="image_url"
              value={form.image_url}
              onChange={handleChange}
              maxLength={500}
              placeholder="/clubs/dance.jpg"
              className="w-full rounded-lg border border-slate-200 p-3 text-slate-900 outline-none focus:border-pink-400"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-red-600">
              {error}
            </p>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1745B8] px-6 py-3 font-semibold text-white transition hover:bg-[#EC4899] disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <Link
              href="/admin/clubs"
              className="rounded-lg border border-slate-200 px-6 py-3 font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}