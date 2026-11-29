"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  CalendarDays,
  Layers3,
  Search,
  Plus,
  X,
  RefreshCw,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";

const emptyForm = {
  club_id: "",
  event_name: "",
  event_date: "",
  location: "",
  description: "",
};

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({ ...emptyForm });

  const [search, setSearch] = useState("");
  const [selectedClub, setSelectedClub] = useState("All");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // -------------------------------------
  // LOAD EVENTS AND CLUBS
  // -------------------------------------

  async function loadData() {
    try {
      setLoading(true);

      const [eventsResponse, clubsResponse] =
        await Promise.all([
          fetch("/api/events", { cache: "no-store" }),
          fetch("/api/clubs", { cache: "no-store" }),
        ]);

      if (!eventsResponse.ok || !clubsResponse.ok) {
        throw new Error("Failed to load events or clubs.");
      }

      const eventsData = await eventsResponse.json();
      const clubsData = await clubsResponse.json();

      setEvents(eventsData);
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
  // HANDLE INPUT CHANGES
  // -------------------------------------

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  // -------------------------------------
  // FORMAT DATE FOR DISPLAY
  // -------------------------------------

  function formatDate(date) {
    if (!date) return "No date";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return String(date);
    }

    return parsed.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  // -------------------------------------
  // FORMAT DATE FOR EDIT FORM
  // -------------------------------------

  function formatInputDate(date) {
    if (!date) return "";

    // TiDB DATE values may be returned as ISO strings.
    const value = String(date);

    if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
      return value.slice(0, 10);
    }

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "";
    }

    return parsed.toISOString().slice(0, 10);
  }

  // -------------------------------------
  // OPEN ADD EVENT FORM
  // -------------------------------------

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });

    setShowForm(true);
    setError("");
    setMessage("");
  }

  // -------------------------------------
  // OPEN EDIT EVENT FORM
  // -------------------------------------

  function openEditForm(event) {
    setEditingId(event.event_id);

    setForm({
      club_id: String(event.club_id),
      event_name: event.event_name || "",
      event_date: formatInputDate(event.event_date),
      location: event.location || "",
      description: event.description || "",
    });

    setShowForm(true);
    setError("");
    setMessage("");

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
  // ADD OR UPDATE EVENT
  // -------------------------------------

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    const isEditing = editingId !== null;

    try {
      const url = isEditing
        ? `/api/events/${editingId}`
        : "/api/events";

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",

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
              ? "Failed to update event."
              : "Failed to add event.")
        );
      }

      closeForm();

      await loadData();

      setMessage(
        isEditing
          ? "Event updated successfully!"
          : "Event added successfully!"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // -------------------------------------
  // DELETE EVENT
  // -------------------------------------

  async function handleDelete(event) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.event_name}"?`
    );

    if (!confirmed) return;

    setDeletingId(event.event_id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/events/${event.event_id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to delete event."
        );
      }

      await loadData();

      setMessage(
        `"${event.event_name}" was deleted successfully!`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  // -------------------------------------
  // SEARCH AND FILTER EVENTS
  // -------------------------------------

  const filteredEvents = events.filter((event) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      String(event.event_name || "")
        .toLowerCase()
        .includes(keyword) ||
      String(event.club_name || "")
        .toLowerCase()
        .includes(keyword) ||
      String(event.location || "")
        .toLowerCase()
        .includes(keyword);

    const matchesClub =
      selectedClub === "All" ||
      String(event.club_id) === selectedClub;

    return matchesSearch && matchesClub;
  });

  return (
    <main className="min-h-screen bg-[#F7F8FF]">

      {/* HEADER */}

      <header className="bg-gradient-to-r from-[#1745B8] via-[#565AE1] to-[#EC4899] px-6 py-7 text-white">
        <div className="mx-auto max-w-7xl">

          {/* SINGLE BACK BUTTON */}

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
                Events Management
              </h1>

              <p className="mt-2 text-sm text-white/90">
                Manage activities organized by university clubs.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-[#1745B8] hover:bg-pink-50"
            >
              <Plus size={19} />
              Add Event
            </button>

          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-9">

        {/* STATISTICS */}

        <div className="mb-8 grid gap-5 sm:grid-cols-3">

          {/* TOTAL EVENTS */}

          <div className="rounded-2xl border-t-4 border-blue-500 bg-white p-6 shadow-sm">

            <CalendarDays className="text-blue-500" />

            <p className="mt-4 text-sm text-slate-500">
              Total Events
            </p>

            <h2 className="mt-2 text-4xl font-bold text-[#111A46]">
              {events.length}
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

          {/* DISPLAYED EVENTS */}

          <div className="rounded-2xl border-t-4 border-purple-500 bg-white p-6 shadow-sm">

            <Search className="text-purple-500" />

            <p className="mt-4 text-sm text-slate-500">
              Displayed Events
            </p>

            <h2 className="mt-2 text-4xl font-bold text-[#111A46]">
              {filteredEvents.length}
            </h2>

          </div>

        </div>

        {/* ADD / EDIT EVENT FORM */}

        {showForm && (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-md">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-xl font-bold text-[#111A46]">
                {editingId !== null
                  ? "Edit Event Information"
                  : "Create New Event"}
              </h2>

              <button
                type="button"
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

              {/* EVENT NAME */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Event Name *
                </label>

                <input
                  name="event_name"
                  value={form.event_name}
                  onChange={handleChange}
                  required
                  maxLength={150}
                  placeholder="e.g. Badminton Friendly Match"
                  className="w-full rounded-lg border border-slate-200 p-3 text-slate-900"
                />
              </div>

              {/* EVENT DATE */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Event Date *
                </label>

                <input
                  type="date"
                  name="event_date"
                  value={form.event_date}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-slate-900"
                />
              </div>

              {/* LOCATION */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Location *
                </label>

                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                  maxLength={150}
                  placeholder="e.g. RSU Sports Center"
                  className="w-full rounded-lg border border-slate-200 p-3 text-slate-900"
                />
              </div>

              {/* DESCRIPTION */}

              <div className="md:col-span-2">

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe the activity..."
                  className="w-full rounded-lg border border-slate-200 p-3 text-slate-900"
                />

              </div>

              {/* SAVE BUTTON */}

              <div className="md:col-span-2 flex flex-wrap items-center gap-4">

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#1745B8] px-6 py-3 font-semibold text-white hover:bg-[#EC4899] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Event"
                    : "Save Event"}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    onClick={closeForm}
                    className="text-sm font-semibold text-slate-500 hover:text-red-500"
                  >
                    Cancel Editing
                  </button>
                )}

              </div>

            </form>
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
              placeholder="Search events by name, club, or location..."
              className="w-full bg-transparent text-sm text-slate-900 outline-none"
            />

          </div>

          {/* CLUB FILTER */}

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
            type="button"
            onClick={() => {
              setMessage("");
              setError("");
              loadData();
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-600 hover:bg-slate-50"
            title="Refresh events"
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

        {/* EVENTS TABLE */}

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

          <table className="w-full min-w-[950px] text-left">

            {/* TABLE HEADER */}

            <thead className="bg-[#EEF2FF] text-sm text-[#1745B8]">
              <tr>
                <th className="px-6 py-5">
                  Event
                </th>

                <th className="px-6 py-5">
                  Club
                </th>

                <th className="px-6 py-5">
                  Date
                </th>

                <th className="px-6 py-5">
                  Location
                </th>

                <th className="px-6 py-5">
                  Actions
                </th>
              </tr>
            </thead>

            {/* TABLE BODY */}

            <tbody>

              {!loading &&
                filteredEvents.map((event) => (
                  <tr
                    key={event.event_id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >

                    {/* EVENT NAME */}

                    <td className="px-6 py-5">

                      <p className="font-semibold text-slate-900">
                        {event.event_name}
                      </p>

                      <p className="mt-1 max-w-[300px] text-xs text-slate-500">
                        {event.description || "No description"}
                      </p>

                    </td>

                    {/* CLUB */}

                    <td className="px-6 py-5 text-sm font-medium text-slate-700">
                      {event.club_name}
                    </td>

                    {/* DATE */}

                    <td className="px-6 py-5 text-sm text-slate-700">

                      <span className="inline-flex items-center gap-2">
                        <CalendarDays
                          size={16}
                          className="text-blue-500"
                        />

                        {formatDate(event.event_date)}
                      </span>

                    </td>

                    {/* LOCATION */}

                    <td className="px-6 py-5 text-sm text-slate-700">

                      <span className="inline-flex items-center gap-2">
                        <MapPin
                          size={16}
                          className="text-pink-500"
                        />

                        {event.location}
                      </span>

                    </td>

                    {/* EDIT / DELETE */}

                    <td className="px-6 py-5">

                      <div className="flex items-center gap-2">

                        {/* EDIT */}

                        <button
                          type="button"
                          onClick={() => openEditForm(event)}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1745B8] hover:bg-blue-100"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        {/* DELETE */}

                        <button
                          type="button"
                          disabled={
                            deletingId === event.event_id
                          }
                          onClick={() => handleDelete(event)}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={14} />

                          {deletingId === event.event_id
                            ? "Deleting..."
                            : "Delete"}
                        </button>

                      </div>

                    </td>

                  </tr>
                ))}

            </tbody>
          </table>

          {/* LOADING */}

          {loading && (
            <p className="p-8 text-center text-slate-500">
              Loading events...
            </p>
          )}

          {/* NO EVENTS */}

          {!loading && filteredEvents.length === 0 && (
            <p className="p-8 text-center text-slate-500">
              No events found.
            </p>
          )}

        </div>

      </div>
    </main>
  );
}