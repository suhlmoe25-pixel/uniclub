"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Save,
  Building2,
  UserRound,
  ImagePlus,
} from "lucide-react";

export default function NewClubPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    club_name: "",
    category: "",
    description: "",
    president: "",
    image_url: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/clubs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to create club"
        );
      }

      router.push("/admin/clubs");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F8FF]">

      {/* HEADER */}
      <header className="bg-gradient-to-r from-[#1745B8] via-[#565AE1] to-[#EC4899] px-6 py-7 text-white">
        <div className="mx-auto max-w-5xl">

          <Link
            href="/admin/clubs"
            className="inline-flex items-center gap-2 text-sm text-white/90 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Club Management
          </Link>

          <h1 className="mt-4 text-3xl font-bold">
            Add New Club
          </h1>

          <p className="mt-2 text-sm text-white/90">
            Register a new university club in the UniClub
            Management System.
          </p>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-5xl px-6 py-10">

        <div className="grid gap-8 lg:grid-cols-3">

          {/* LEFT INFORMATION CARD */}
          <div className="lg:col-span-1">

            <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100">
                <Building2
                  size={28}
                  className="text-[#1745B8]"
                />
              </div>

              <h2 className="text-xl font-bold text-[#111A46]">
                Club Registration
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter the information for the new university
                club. The club will be saved to the TiDB
                database.
              </p>

              <div className="mt-6 rounded-xl bg-pink-50 p-4">
                <p className="text-sm font-semibold text-pink-600">
                  Administrator Access
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-600">
                  This form is intended for authorized
                  university administrators.
                </p>
              </div>

            </div>

          </div>

          {/* FORM */}
          <div className="lg:col-span-2">

            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-2xl border border-slate-100 bg-white p-7 shadow-md md:p-9"
            >

              <div>
                <h2 className="text-2xl font-bold text-[#111A46]">
                  Club Information
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Complete the details below to create a club.
                </p>
              </div>

              {/* CLUB NAME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Club Name *
                </label>

                <div className="relative">
                  <Building2
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    type="text"
                    name="club_name"
                    value={form.club_name}
                    onChange={handleChange}
                    placeholder="e.g. Photography Club"
                    maxLength={100}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-900 outline-none focus:border-pink-400"
                  />
                </div>
              </div>

              {/* CATEGORY */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category *
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-pink-400"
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

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Club Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the club and its activities..."
                  rows={4}
                  maxLength={500}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-pink-400"
                />
              </div>

              {/* PRESIDENT */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Club President
                </label>

                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    type="text"
                    name="president"
                    value={form.president}
                    onChange={handleChange}
                    placeholder="Enter president's name"
                    maxLength={100}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-900 outline-none focus:border-pink-400"
                  />
                </div>
              </div>

              {/* IMAGE URL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Club Image URL
                </label>

                <div className="relative">
                  <ImagePlus
                    size={18}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    type="text"
                    name="image_url"
                    value={form.image_url}
                    onChange={handleChange}
                    placeholder="/clubs/photography.jpg"
                    maxLength={500}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-900 outline-none focus:border-pink-400"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Optional: Enter an image URL or a path to
                  an existing image in the public folder.
                </p>
              </div>

              {/* ERROR */}
              {error && (
                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* BUTTONS */}
              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6">

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1745B8] px-6 py-3 font-semibold text-white transition hover:bg-[#EC4899] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    "Creating..."
                  ) : (
                    <>
                      <Plus size={18} />
                      Create Club
                    </>
                  )}
                </button>

                <Link
                  href="/admin/clubs"
                  className="inline-flex items-center rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </Link>

              </div>

            </form>

          </div>

        </div>
      </div>

    </main>
  );
}