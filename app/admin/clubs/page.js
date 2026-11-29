"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Plus,
    Search,
    Pencil,
    Trash2,
    Layers3,
    Filter,
    RefreshCw,
    ArrowUpRight,
} from "lucide-react";

// Actual university club logos
const clubLogos = {
    "Dance Club": "/clubs/dance-logo.jpg",
    "Music Club": "/clubs/music-logo.jpg",
    "Badminton Club": "/clubs/badminton-logo.jpg",
    "Basketball Club": "/clubs/basketball-logo.jpg",
    "Coding Club": "/clubs/coding-logo.jpg",
    "Volunteer Club": "/clubs/volunteer-logo.jpg",
};

const presidentImages = {
    Lukas: "/presidents/lukas.jpg",
    Han: "/presidents/han.jpg",
    Kaung: "/presidents/kaung.jpg",
    Jack: "/presidents/jack.jpg",
    Molly: "/presidents/molly.jpg",
    Emma: "/presidents/emma.jpg",
};

export default function AdminClubsPage() {
    const [clubs, setClubs] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    // GET - Fetch all clubs from TiDB
    async function fetchClubs() {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("/api/clubs", {
                cache: "no-store",
            });

            if (!response.ok) {
                throw new Error("Failed to load clubs");
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error("Unexpected response from clubs API");
            }

            setClubs(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchClubs();
    }, []);

    // DELETE - Remove a club
    async function handleDelete(club) {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${club.club_name}?`
        );

        if (!confirmed) return;

        setDeletingId(club.club_id);
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `/api/clubs/${club.club_id}`,
                {
                    method: "DELETE",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to delete club");
            }

            setMessage(`${club.club_name} deleted successfully.`);

            await fetchClubs();
        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    }

    // Categories
    const categories = [
        "All",
        ...new Set(clubs.map((club) => club.category)),
    ];

    // Search and filter
    const filteredClubs = clubs.filter((club) => {
        const keyword = search.trim().toLowerCase();

        const matchesSearch =
            club.club_name.toLowerCase().includes(keyword) ||
            club.category.toLowerCase().includes(keyword) ||
            (club.president || "").toLowerCase().includes(keyword);

        const matchesCategory =
            category === "All" || club.category === category;

        return matchesSearch && matchesCategory;
    });

    const totalCategories = new Set(
        clubs.map((club) => club.category)
    ).size;

    return (
        <main className="min-h-screen bg-[#F7F8FF]">

            {/* HEADER */}
            <header className="bg-gradient-to-r from-[#1745B8] via-[#565AE1] to-[#EC4899] px-6 py-7 text-white">
                <div className="mx-auto max-w-7xl">

                    <Link
                        href="/admin"
                        className="inline-flex items-center gap-2 text-sm text-white/90 hover:text-white"
                    >
                        <ArrowLeft size={17} />
                        Admin Dashboard
                    </Link>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-5">

                        <div>
                            <h1 className="text-3xl font-bold md:text-4xl">
                                Club Management
                            </h1>

                            <p className="mt-2 text-sm text-white/90">
                                Manage university clubs, presidents, and club information.
                            </p>
                        </div>

                        <Link
                            href="/clubs/new"
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1745B8] shadow-md transition hover:bg-pink-50"
                        >
                            <Plus size={19} />
                            Add New Club
                        </Link>

                    </div>
                </div>
            </header>

            {/* MAIN CONTENT */}
            <div className="mx-auto max-w-7xl px-6 py-9">

                {/* STATISTICS */}
                <div className="mb-9 grid gap-5 sm:grid-cols-3">

                    {/* Total Clubs */}
                    <div className="rounded-2xl border-t-4 border-blue-500 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-slate-500">
                                Total Clubs
                            </p>
                            <Layers3 className="text-blue-500" size={22} />
                        </div>

                        <h2 className="mt-3 text-4xl font-bold text-[#111A46]">
                            {clubs.length}
                        </h2>

                        <p className="mt-2 text-xs text-slate-400">
                            Registered university clubs
                        </p>
                    </div>

                    {/* Categories */}
                    <div className="rounded-2xl border-t-4 border-pink-500 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-slate-500">
                                Club Categories
                            </p>
                            <Filter className="text-pink-500" size={22} />
                        </div>

                        <h2 className="mt-3 text-4xl font-bold text-[#111A46]">
                            {totalCategories}
                        </h2>

                        <p className="mt-2 text-xs text-slate-400">
                            Different club categories
                        </p>
                    </div>

                    {/* Displayed Clubs */}
                    <div className="rounded-2xl border-t-4 border-purple-500 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-slate-500">
                                Displayed Clubs
                            </p>
                            <Search className="text-purple-500" size={22} />
                        </div>

                        <h2 className="mt-3 text-4xl font-bold text-[#111A46]">
                            {filteredClubs.length}
                        </h2>

                        <p className="mt-2 text-xs text-slate-400">
                            Matching current filters
                        </p>
                    </div>

                </div>

                {/* MANAGEMENT SECTION */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-[#111A46]">
                            University Clubs
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            View and manage all registered clubs.
                        </p>
                    </div>

                    <button
                        onClick={fetchClubs}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {/* SEARCH */}
                <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
                    <Search size={20} className="text-blue-500" />

                    <input
                        type="text"
                        placeholder="Search by club name, category, or president..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent text-sm text-slate-900 outline-none"
                    />
                </div>

                {/* CATEGORY FILTERS */}
                <div className="mb-7 flex flex-wrap gap-3">
                    {categories.map((item) => (
                        <button
                            key={item}
                            onClick={() => setCategory(item)}
                            className={`rounded-full px-5 py-2 text-sm font-medium transition ${category === item
                                ? "bg-[#1745B8] text-white shadow-md"
                                : "border border-slate-200 bg-white text-slate-600 hover:bg-pink-50 hover:text-pink-600"
                                }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                {/* SUCCESS MESSAGE */}
                {message && (
                    <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                        {message}
                    </div>
                )}

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* CLUB MANAGEMENT TABLE */}
                {loading ? (
                    <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
                        Loading clubs...
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-md">

                        <table className="w-full min-w-[850px] text-left">

                            <thead className="bg-[#EEF2FF] text-sm text-[#1745B8]">
                                <tr>
                                    <th className="px-6 py-5">Club Information</th>
                                    <th className="px-6 py-5">Category</th>
                                    <th className="px-6 py-5">Club President</th>
                                    <th className="px-6 py-5 text-center">
                                        Management
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredClubs.map((club) => {
                                    const logo =
                                        club.image_url?.trim() ||
                                        clubLogos[club.club_name] ||
                                        null;

                                    return (
                                        <tr
                                            key={club.club_id}
                                            className="border-t border-slate-100 transition hover:bg-[#F9FAFF]"
                                        >

                                            {/* CLUB INFORMATION */}
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-4">

                                                    {/* CIRCULAR CLUB LOGO */}
                                                    {logo ? (
                                                        <img
                                                            src={logo}
                                                            alt={`${club.club_name} logo`}
                                                            className="h-16 w-16 shrink-0 rounded-full border-2 border-blue-100 bg-white object-contain p-1 shadow-sm"
                                                        />
                                                    ) : (
                                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-blue-100 bg-blue-50">
                                                            <Layers3 size={26} className="text-blue-500" />
                                                        </div>
                                                    )}

                                                    <div>
                                                        <p className="text-base font-bold text-[#111A46]">
                                                            {club.club_name}
                                                        </p>

                                                        <p className="mt-1 text-xs text-slate-400">
                                                            Club ID: {club.club_id}
                                                        </p>
                                                    </div>

                                                </div>
                                            </td>

                                            {/* CATEGORY */}
                                            <td className="px-6 py-5">
                                                <span className="rounded-full bg-pink-50 px-4 py-2 text-xs font-semibold text-pink-600">
                                                    {club.category}
                                                </span>
                                            </td>

                                            {/* PRESIDENT */}
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">

                                                    {presidentImages[club.president] ? (
                                                        <img
                                                            src={presidentImages[club.president]}
                                                            alt={`${club.president} profile`}
                                                            className="h-12 w-12 shrink-0 rounded-full border-2 border-pink-200 object-cover shadow-sm"
                                                        />
                                                    ) : (
                                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-pink-500 font-bold text-white">
                                                            {(club.president || "?").charAt(0).toUpperCase()}
                                                        </div>
                                                    )}

                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-800">
                                                            {club.president || "Not Assigned"}
                                                        </p>

                                                        <p className="text-xs text-slate-400">
                                                            Club President
                                                        </p>
                                                    </div>

                                                </div>
                                            </td>

                                            {/* EDIT AND DELETE */}
                                            <td className="px-6 py-5">
                                                <div className="flex justify-center gap-3">

                                                    <Link
                                                        href={`/admin/clubs/${club.club_id}/edit`}
                                                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                                                    >
                                                        <Pencil size={16} />
                                                        Edit
                                                    </Link>

                                                    <button
                                                        onClick={() => handleDelete(club)}
                                                        disabled={deletingId !== null}
                                                        className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                                                    >
                                                        <Trash2 size={16} />

                                                        {deletingId === club.club_id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {filteredClubs.length === 0 && (
                            <div className="p-10 text-center text-slate-500">
                                No clubs match your search.
                            </div>
                        )}

                    </div>
                )}
            </div>
        </main>
    );
}