
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const clubImages = {
    "Dance Club": "/clubs/dance.jpg",
    "Music Club": "/clubs/music.jpg",
    "Badminton Club": "/clubs/badminton.jpg",
    "Basketball Club": "/clubs/basketball.jpg",
    "Coding Club": "/clubs/coding.jpg",
    "Volunteer Club": "/clubs/volunteer.jpg",
};

export default function ClubsPage() {
    const [clubs, setClubs] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchClubs() {
            try {
                const res = await fetch("/api/clubs", {
                    cache: "no-store",
                });

                if (!res.ok) {
                    throw new Error("Failed to load clubs");
                }

                const data = await res.json();
                setClubs(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchClubs();
    }, []);

    const categories = [
        "All",
        ...new Set(clubs.map((club) => club.category)),
    ];

    const filteredClubs = clubs.filter((club) => {
        const keyword = search.toLowerCase();

        const matchesSearch =
            club.club_name.toLowerCase().includes(keyword) ||
            club.category.toLowerCase().includes(keyword);

        const matchesCategory =
            category === "All" || club.category === category;

        return matchesSearch && matchesCategory;
    });

    return (
        <main className="min-h-screen bg-[#F7F8FF]">

            {/* Blue and Pink Header */}
            <header className="bg-gradient-to-r from-[#1745B8] via-[#465EE3] to-[#EC4899] px-6 py-12 text-white">
                <div className="mx-auto max-w-7xl">
                    <Link
                        href="/admin"
                        className="inline-flex items-center rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/30"
                    >
                        ← Back to Admin Dashboard
                    </Link>

                    <h1 className="mt-5 text-4xl font-bold md:text-5xl">
                        Discover University Clubs
                    </h1>

                    <p className="mt-2 text-sm text-white/90">
                        Explore student communities, discover your
                        interests, and connect with university clubs.
                    </p>

                    <div className="mt-6 inline-flex rounded-full bg-white/20 px-4 py-2 text-sm">
                        UniClub | Rangsit University
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-7xl px-6 py-10">

                {/* Page Heading */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">
                            Explore Our Clubs
                        </h2>
                        <p className="mt-2 text-slate-500">
                            Find a club that matches your passion.
                        </p>
                    </div>
                </div>

                {/* Search */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Search clubs by name or category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm outline-none focus:border-pink-400"
                    />
                </div>

                {/* Category Filters */}
                <div className="mb-8 flex flex-wrap gap-3">
                    {categories.map((item) => (
                        <button
                            key={item}
                            onClick={() => setCategory(item)}
                            className={`rounded-full px-5 py-2 text-sm font-medium transition ${category === item
                                ? "bg-[#1745B8] text-white shadow-md"
                                : "bg-white text-slate-600 hover:bg-pink-100 hover:text-pink-600"
                                }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                {loading && (
                    <p className="text-slate-600">Loading clubs...</p>
                )}

                {error && (
                    <p className="text-red-600">{error}</p>
                )}

                {!loading && !error && (
                    <>
                        <p className="mb-6 text-sm text-slate-500">
                            Showing {filteredClubs.length} clubs
                        </p>

                        {/* Club Cards */}
                        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                            {filteredClubs.map((club) => (
                                <div
                                    key={club.club_id}
                                    className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                                >
                                    {/* Club Image */}
                                    <div className="h-52 overflow-hidden bg-blue-100">
                                        {(() => {
                                            const image =
                                                club.image_url?.trim() ||
                                                clubImages[club.club_name];

                                            return image ? (
                                                <img
                                                    src={image}
                                                    alt={club.club_name}
                                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500 via-indigo-500 to-pink-500">
                                                    <span className="text-2xl font-bold text-white">
                                                        {club.club_name}
                                                    </span>
                                                </div>
                                            );
                                        })()}
                                    </div>

                                    {/* Club Information */}
                                    <div className="p-6">
                                        <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-600">
                                            {club.category}
                                        </span>

                                        <h3 className="mt-4 text-xl font-bold text-slate-900">
                                            {club.club_name}
                                        </h3>

                                        <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
                                            {club.description || "No description available."}
                                        </p>

                                        <p className="mt-4 text-sm text-slate-700">
                                            <span className="font-semibold">
                                                Club President:
                                            </span>{" "}
                                            {club.president || "Not assigned"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {filteredClubs.length === 0 && (
                            <div className="rounded-xl bg-white p-10 text-center text-slate-500">
                                No clubs match your search.
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Footer */}
            <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
                UniClub – University Club Management System
            </footer>
        </main>
    );
}
