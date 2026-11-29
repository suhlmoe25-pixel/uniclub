"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  UsersRound,
  Layers3,
  Search,
  Plus,
  X,
  RefreshCw,
  Pencil,
  Trash2,
} from "lucide-react";

// Existing president profile pictures
const presidentImages = {
  Lukas: "/presidents/lukas.jpg",
  Han: "/presidents/han.jpg",
  Kaung: "/presidents/kaung.jpg",
  Jack: "/presidents/jack.jpg",
  Molly: "/presidents/molly.jpg",
  Emma: "/presidents/emma.jpg",
};

const emptyForm = {
  club_id: "",
  student_name: "",
  student_id: "",
  email: "",
  role: "Member",
};

export default function MembersPage() {
  const [members, setMembers] = useState([]);
  const [clubs, setClubs] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedClub, setSelectedClub] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState(emptyForm);

  // -------------------------------------
  // LOAD MEMBERS AND CLUBS FROM DATABASE
  // -------------------------------------

  async function loadData() {
    try {
      setLoading(true);

      const [membersRes, clubsRes] = await Promise.all([
        fetch("/api/members", { cache: "no-store" }),
        fetch("/api/clubs", { cache: "no-store" }),
      ]);

      if (!membersRes.ok || !clubsRes.ok) {
        throw new Error("Failed to load data");
      }

      const membersData = await membersRes.json();
      const clubsData = await clubsRes.json();

      setMembers(membersData);
      setClubs(clubsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // -------------------------------------
  // HANDLE FORM INPUT
  // -------------------------------------

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  // -------------------------------------
  // OPEN ADD MEMBER FORM
  // -------------------------------------

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });

    setShowForm(true);
    setError("");
    setMessage("");
  }

  // -------------------------------------
  // OPEN EDIT MEMBER FORM
  // -------------------------------------

  function openEditForm(member) {
    // Existing presidents are protected.
    if (member.role === "President") {
      setError("Club presidents cannot be edited in this demo.");
      return;
    }

    setEditingId(member.member_id);

    setForm({
      club_id: String(member.club_id),
      student_name: member.student_name || "",
      student_id: String(member.student_id || ""),
      email: member.email || "",
      role: member.role || "Member",
    });

    setShowForm(true);
    setError("");
    setMessage("");

    // Move to the form
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // -------------------------------------
  // CLOSE FORM
  // -------------------------------------

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  }

  // -------------------------------------
  // ADD OR UPDATE MEMBER
  // -------------------------------------

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const isEditing = editingId !== null;

      const url = isEditing
        ? `/api/members/${editingId}`
        : "/api/members";

      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            (isEditing
              ? "Failed to update member"
              : "Failed to add member")
        );
      }

      closeForm();

      await loadData();

      setMessage(
        isEditing
          ? "Member updated successfully!"
          : "Member added successfully!"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // -------------------------------------
  // DELETE MEMBER
  // -------------------------------------

  async function handleDelete(member) {
    if (member.role === "President") {
      setError("Club presidents cannot be deleted.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${member.student_name} from ${member.club_name}?`
    );

    if (!confirmed) return;

    setDeletingId(member.member_id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/members/${member.member_id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to delete member"
        );
      }

      await loadData();

      setMessage(
        `${member.student_name} was deleted successfully!`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  // -------------------------------------
  // SEARCH AND FILTER MEMBERS
  // -------------------------------------

  const filteredMembers = members.filter((member) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      String(member.student_name || "")
        .toLowerCase()
        .includes(keyword) ||
      String(member.student_id || "")
        .toLowerCase()
        .includes(keyword) ||
      String(member.club_name || "")
        .toLowerCase()
        .includes(keyword);

    const matchesClub =
      selectedClub === "All" ||
      String(member.club_id) === selectedClub;

    return matchesSearch && matchesClub;
  });

  // Group members by club, then position
  const roleOrder = {
    President: 1,
    "Vice President": 2,
    Secretary: 3,
    Treasurer: 4,
    Member: 5,
  };

  const sortedMembers = [...filteredMembers].sort((a, b) => {
    const clubDifference =
      Number(a.club_id) - Number(b.club_id);

    if (clubDifference !== 0) {
      return clubDifference;
    }

    const roleDifference =
      (roleOrder[a.role] || 6) -
      (roleOrder[b.role] || 6);

    if (roleDifference !== 0) {
      return roleDifference;
    }

    return a.student_name.localeCompare(b.student_name);
  });

  return (
    <main className="min-h-screen bg-[#F7F8FF]">

      {/* HEADER */}

      <header className="bg-gradient-to-r from-[#1745B8] via-[#565AE1] to-[#EC4899] px-6 py-7 text-white">
        <div className="mx-auto max-w-7xl">

          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm text-white/90"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

            <div>
              <h1 className="text-3xl font-bold">
                Members Management
              </h1>

              <p className="mt-2 text-sm text-white/90">
                Manage student memberships across university clubs.
              </p>
            </div>

            <button
              onClick={openAddForm}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-[#1745B8] hover:bg-pink-50"
            >
              <Plus size={19} />
              Add Member
            </button>

          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-9">

        {/* STATISTICS */}

        <div className="mb-8 grid gap-5 sm:grid-cols-3">

          {/* TOTAL MEMBERS */}

          <div className="rounded-2xl border-t-4 border-blue-500 bg-white p-6 shadow-sm">
            <UsersRound className="text-blue-500" />

            <p className="mt-4 text-sm text-slate-500">
              Total Members
            </p>

            <h2 className="mt-2 text-4xl font-bold text-[#111A46]">
              {members.length}
            </h2>
          </div>

          {/* TOTAL CLUBS */}

          <div className="rounded-2xl border-t-4 border-pink-500 bg-white p-6 shadow-sm">
            <Layers3 className="text-pink-500" />

            <p className="mt-4 text-sm text-slate-500">
              Total Clubs
            </p>

            <h2 className="mt-2 text-4xl font-bold text-[#111A46]">
              {clubs.length}
            </h2>
          </div>

          {/* DISPLAYED MEMBERS */}

          <div className="rounded-2xl border-t-4 border-purple-500 bg-white p-6 shadow-sm">
            <Search className="text-purple-500" />

            <p className="mt-4 text-sm text-slate-500">
              Displayed Members
            </p>

            <h2 className="mt-2 text-4xl font-bold text-[#111A46]">
              {filteredMembers.length}
            </h2>
          </div>

        </div>

        {/* ADD / EDIT MEMBER FORM */}

        {showForm && (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-md">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-xl font-bold text-[#111A46]">
                {editingId !== null
                  ? "Edit Member Information"
                  : "Register New Member"}
              </h2>

              <button
                onClick={closeForm}
                className="text-slate-500 hover:text-red-500"
              >
                <X size={22} />
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-5 md:grid-cols-2"
            >

              {/* SELECT CLUB */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Select Club *
                </label>

                <select
                  name="club_id"
                  value={form.club_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-slate-900"
                >
                  <option value="">
                    Choose a club
                  </option>

                  {clubs.map((club) => (
                    <option
                      key={club.club_id}
                      value={club.club_id}
                    >
                      {club.club_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* STUDENT NAME */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Student Name *
                </label>

                <input
                  name="student_name"
                  value={form.student_name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  placeholder="Enter student name"
                  className="w-full rounded-lg border border-slate-200 p-3 text-slate-900"
                />
              </div>

              {/* STUDENT ID */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Student ID *
                </label>

                <input
                  name="student_id"
                  value={form.student_id}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{7}"
                  title="Student ID must contain exactly 7 digits"
                  maxLength={7}
                  placeholder="e.g. 6708123"
                  className="w-full rounded-lg border border-slate-200 p-3 text-slate-900"
                />
              </div>

              {/* EMAIL */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="student@example.com"
                  className="w-full rounded-lg border border-slate-200 p-3 text-slate-900"
                />
              </div>

              {/* MEMBER ROLE */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Member Role
                </label>

                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-slate-900"
                >
                  {editingId === null && (
                    <option value="President">
                      President
                    </option>
                  )}

                  <option value="Vice President">
                    Vice President
                  </option>

                  <option value="Secretary">
                    Secretary
                  </option>

                  <option value="Treasurer">
                    Treasurer
                  </option>

                  <option value="Member">
                    Member
                  </option>
                </select>
              </div>

              {/* SAVE BUTTON */}

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-lg bg-[#1745B8] px-6 py-3 font-semibold text-white hover:bg-[#EC4899] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Member"
                    : "Save Member"}
                </button>
              </div>

            </form>

            {/* CANCEL EDIT */}

            {editingId !== null && (
              <button
                type="button"
                onClick={closeForm}
                className="mt-4 text-sm font-semibold text-slate-500 hover:text-red-500"
              >
                Cancel Editing
              </button>
            )}

          </div>
        )}

        {/* SEARCH AND FILTER */}

        <div className="mb-7 flex flex-wrap gap-4">

          {/* SEARCH */}

          <div className="flex min-w-[250px] flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">

            <Search
              size={20}
              className="text-blue-500"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members by name, ID, or club..."
              className="w-full bg-transparent text-sm text-slate-900 outline-none"
            />

          </div>

          {/* FILTER BY CLUB */}

          <select
            value={selectedClub}
            onChange={(e) => setSelectedClub(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm text-slate-900"
          >
            <option value="All">
              All Clubs
            </option>

            {clubs.map((club) => (
              <option
                key={club.club_id}
                value={String(club.club_id)}
              >
                {club.club_name}
              </option>
            ))}
          </select>

          {/* REFRESH */}

          <button
            onClick={() => {
              setError("");
              setMessage("");
              loadData();
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-600 hover:bg-slate-50"
            title="Refresh members"
          >
            <RefreshCw size={18} />
          </button>

        </div>

        {/* SUCCESS MESSAGE */}

        {message && (
          <p className="mb-5 rounded-xl bg-green-50 p-4 text-green-700">
            {message}
          </p>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <p className="mb-5 rounded-xl bg-red-50 p-4 text-red-600">
            {error}
          </p>
        )}

        {/* MEMBERS TABLE */}

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

          <table className="w-full min-w-[950px] text-left">

            {/* TABLE HEADER */}

            <thead className="bg-[#EEF2FF] text-sm text-[#1745B8]">
              <tr>
                <th className="px-6 py-5">
                  Student
                </th>

                <th className="px-6 py-5">
                  Club
                </th>

                <th className="px-6 py-5">
                  Role
                </th>

                <th className="px-6 py-5">
                  Email
                </th>

                <th className="px-6 py-5">
                  Actions
                </th>
              </tr>
            </thead>

            {/* TABLE BODY */}

            <tbody>
              {!loading &&
                sortedMembers.map((member) => {

                  const isPresident =
                    member.role === "President";

                  return (
                    <tr
                      key={member.member_id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >

                      {/* STUDENT PROFILE */}

                      <td className="px-6 py-5">

                        <div className="flex items-center gap-4">

                          {presidentImages[member.student_name] &&
                          isPresident ? (
                            <img
                              src={
                                presidentImages[
                                  member.student_name
                                ]
                              }
                              alt={member.student_name}
                              className="h-12 w-12 rounded-full border-2 border-pink-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-pink-500 font-bold text-white">
                              {member.student_name
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-slate-900">
                              {member.student_name}
                            </p>

                            <p className="text-xs text-slate-400">
                              {member.student_id}
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* CLUB */}

                      <td className="px-6 py-5 text-sm text-slate-700">
                        {member.club_name}
                      </td>

                      {/* ROLE */}

                      <td className="px-6 py-5">

                        <span className="rounded-full bg-pink-50 px-3 py-2 text-xs font-semibold text-pink-600">
                          {member.role}
                        </span>

                      </td>

                      {/* EMAIL */}

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {member.email || "Not provided"}
                      </td>

                      {/* EDIT AND DELETE */}

                      <td className="px-6 py-5">

                        {isPresident ? (
                          <span className="text-xs font-medium text-slate-400">
                            Protected
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">

                            {/* EDIT BUTTON */}

                            <button
                              type="button"
                              onClick={() =>
                                openEditForm(member)
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1745B8] hover:bg-blue-100"
                            >
                              <Pencil size={14} />
                              Edit
                            </button>

                            {/* DELETE BUTTON */}

                            <button
                              type="button"
                              disabled={
                                deletingId === member.member_id
                              }
                              onClick={() =>
                                handleDelete(member)
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                            >
                              <Trash2 size={14} />

                              {deletingId === member.member_id
                                ? "Deleting..."
                                : "Delete"}
                            </button>

                          </div>
                        )}

                      </td>

                    </tr>
                  );
                })}
            </tbody>

          </table>

          {/* LOADING MESSAGE */}

          {loading && (
            <p className="p-8 text-center text-slate-500">
              Loading members...
            </p>
          )}

          {/* EMPTY MESSAGE */}

          {!loading &&
            filteredMembers.length === 0 && (
              <p className="p-8 text-center text-slate-500">
                No members found.
              </p>
            )}

        </div>
      </div>
    </main>
  );
}