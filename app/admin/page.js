import Link from "next/link";
import { db } from "@/utils/db";

import {
  House,
  Layers3,
  UsersRound,
  CalendarDays,
  UserRoundCog,
  CalendarCog,
  ExternalLink,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  let totalClubs = 0;
  let totalMembers = 0;
  let totalEvents = 0;
  let error = "";

  try {
    const [[clubs], [members], [events]] = await Promise.all([
      db.query("SELECT COUNT(*) AS total FROM clubs"),
      db.query("SELECT COUNT(*) AS total FROM members"),
      db.query("SELECT COUNT(*) AS total FROM events"),
    ]);

    totalClubs = clubs[0].total;
    totalMembers = members[0].total;
    totalEvents = events[0].total;

  } catch (err) {
    console.error("Dashboard Error:", err);
    error = "Unable to load dashboard statistics.";
  }

  const statistics = [
    {
      title: "Total Clubs",
      value: totalClubs,
      description: "Active university clubs",
      icon: Layers3,
      color: "text-blue-600",
      background: "bg-blue-100",
      border: "border-blue-500",
    },
    {
      title: "Total Members",
      value: totalMembers,
      description: "Registered club members",
      icon: UsersRound,
      color: "text-pink-500",
      background: "bg-pink-100",
      border: "border-pink-500",
    },
    {
      title: "Total Events",
      value: totalEvents,
      description: "Scheduled club events",
      icon: CalendarDays,
      color: "text-purple-600",
      background: "bg-purple-100",
      border: "border-purple-500",
    },
  ];

  const management = [
    {
      title: "Manage Clubs",
      description: "Add, edit, and manage university clubs.",
      icon: Layers3,
      link: "/admin/clubs",
      color: "text-blue-600",
      button: "bg-blue-600 hover:bg-blue-700",
    },
    {
      title: "Manage Members",
      description: "Manage student memberships and records.",
      icon: UserRoundCog,
      link: "/admin/members",
      color: "text-pink-500",
      button: "bg-pink-500 hover:bg-pink-600",
    },
    {
      title: "Manage Events",
      description: "Create and manage club activities and schedules.",
      icon: CalendarCog,
      link: "/admin/events",
      color: "text-purple-600",
      button: "bg-purple-600 hover:bg-purple-700",
    },
  ];

  const navigation = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: House,
      active: true,
    },
    {
      name: "Clubs",
      href: "/admin/clubs",
      icon: Layers3,
    },
    {
      name: "Members",
      href: "/admin/members",
      icon: UsersRound,
    },
    {
      name: "Events",
      href: "/admin/events",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FF] lg:flex">

      {/* SIDEBAR */}
      <aside className="w-full bg-gradient-to-b from-[#102B79] to-[#3455BA] text-white lg:min-h-screen lg:w-64 lg:shrink-0">

        {/* Logo */}
        <div className="border-b border-white/10 p-7">
          <h1 className="text-3xl font-extrabold tracking-tight">
            <span className="text-pink-400">U</span>niClub
          </h1>

          <p className="mt-1 text-sm text-blue-100">
            Rangsit University
          </p>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 p-4">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-4 rounded-xl px-5 py-3 transition ${
                  item.active
                    ? "bg-white/20 font-semibold text-white"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={21} strokeWidth={1.8} />
                <span>{item.name}</span>
              </Link>
            );
          })}

          <div className="my-5 border-t border-white/20" />

          <Link
            href="/clubs"
            className="flex items-center gap-4 rounded-xl px-5 py-3 text-blue-100 transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={21} />
            <span>View Student Site</span>
          </Link>
        </nav>

        <div className="hidden px-7 pt-12 text-xs text-blue-200 lg:block">
          UniClub Management System
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1">

        {/* HEADER */}
        <header className="bg-gradient-to-r from-[#2855CB] via-[#6461E5] to-[#EC4899] px-6 py-8 text-white md:px-10">

          <div className="flex flex-wrap items-center justify-between gap-5">

            <div>
              <h1 className="text-2xl font-bold md:text-3xl">
                UniClub Admin Dashboard
              </h1>

              <p className="mt-2 text-sm text-white/90">
                Rangsit University Club Management System
              </p>
            </div>
          </div>
        </header>

        {/* DASHBOARD CONTENT */}
        <div className="mx-auto max-w-7xl px-6 py-10 md:px-10">

          {/* Welcome */}
          <section className="mb-9">

            <h2 className="text-3xl font-bold text-[#111A46]">
              Welcome, Administrator
            </h2>

            <p className="mt-2 text-slate-500">
              Here is an overview of your university clubs.
            </p>

          </section>

          {/* Error */}
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-red-600">
              {error}
            </div>
          )}

          {/* STATISTICS */}
          {!error && (
            <section className="mb-12 grid gap-6 md:grid-cols-3">

              {statistics.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className={`rounded-2xl border-t-4 ${item.border} bg-white p-6 shadow-md transition hover:-translate-y-1 hover:shadow-lg`}
                  >

                    <div className="flex items-center gap-5">

                      <div
                        className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${item.background}`}
                      >
                        <Icon
                          size={31}
                          strokeWidth={1.8}
                          className={item.color}
                        />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-slate-600">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-4xl font-bold text-[#111A46]">
                          {item.value}
                        </p>
                      </div>

                    </div>

                    <p className="mt-5 text-sm text-slate-500">
                      {item.description}
                    </p>

                  </div>
                );
              })}

            </section>
          )}

          {/* MANAGEMENT CENTER */}
          <section>

            <div className="mb-7">
              <h2 className="text-3xl font-bold text-[#111A46]">
                Management Center
              </h2>

              <p className="mt-2 text-slate-500">
                Manage all university club activities in one place.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">

              {management.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex flex-col rounded-2xl border border-slate-100 bg-white p-7 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
                  >

                    <Icon
                      size={38}
                      strokeWidth={1.8}
                      className={item.color}
                    />

                    <h3 className="mt-6 text-xl font-bold text-[#111A46]">
                      {item.title}
                    </h3>

                    <p className="mt-3 flex-1 text-sm leading-6 text-slate-500">
                      {item.description}
                    </p>

                    <Link
                      href={item.link}
                      className={`mt-7 flex items-center justify-center gap-3 rounded-xl px-5 py-3 text-sm font-semibold text-white transition ${item.button}`}
                    >
                      Open Management
                      <ArrowRight size={18} />
                    </Link>

                  </div>
                );
              })}

            </div>

          </section>

        </div>

        {/* FOOTER */}
        <footer className="mt-10 border-t border-slate-200 bg-white px-6 py-6 text-center text-sm text-slate-500">
          UniClub © 2026 | University Club Management System
        </footer>

      </main>
    </div>
  );
}