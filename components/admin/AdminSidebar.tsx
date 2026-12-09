"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookMarked,
  ClipboardCheck,
  Award,
  BarChart3,
  Languages,
  Send,
  BookOpen,
  Calendar,
  ClipboardList,
  GraduationCap,
  Handshake,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Quote,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { signOut } from "@/lib/actions/admin-auth";
import type { StaffUser } from "@/lib/admin/auth";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const NAV_GROUPS: ReadonlyArray<{ label: string; items: readonly NavItem[] }> =
  [
    {
      label: "Content",
      items: [
        { href: "/admin/programmes", label: "Programmes", icon: GraduationCap },
        { href: "/admin/courses", label: "Courses", icon: BookMarked },
        { href: "/admin/grading", label: "Marking", icon: ClipboardCheck },
        { href: "/admin/certificates", label: "Certificates", icon: Award },
        { href: "/admin/reporting", label: "Reporting", icon: BarChart3 },
        { href: "/admin/translations", label: "Translations", icon: Languages },
        { href: "/admin/newsletter-sync", label: "Newsletter sync", icon: Send },
        { href: "/admin/events", label: "Events", icon: Calendar },
        { href: "/admin/news", label: "Blog & news", icon: Newspaper },
        { href: "/admin/resources", label: "Resources", icon: BookOpen },
      ],
    },
    {
      label: "People & community",
      items: [
        { href: "/admin/team", label: "Team", icon: Users },
        { href: "/admin/partners", label: "Partners", icon: Handshake },
        { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
      ],
    },
    {
      label: "Library",
      items: [
        { href: "/admin/media", label: "Media library", icon: ImageIcon },
      ],
    },
    {
      label: "Operations",
      items: [
        {
          href: "/admin/operations",
          label: "Registrations & submissions",
          icon: ClipboardList,
        },
      ],
    },
  ];

function isActivePath(pathname: string, href: string, exact?: boolean) {
  return exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = isActivePath(pathname, item.href, item.exact);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`text-small flex items-center gap-3 border-l-2 font-medium transition-colors ${
        "px-3 py-2.5"
      } ${
        active
          ? "border-evidence bg-paper/10 text-paper"
          : "text-paper/70 hover:bg-paper/5 hover:text-paper border-transparent"
      }`}
    >
      <Icon icon={item.icon} size="sm" color="current" />
      {item.label}
    </Link>
  );
}

function UserNav({ user, onNavigate }: { user: StaffUser; onNavigate?: () => void }) {
  if (user.role !== "admin") return null;
  return (
    <NavLink
      item={{ href: "/admin/users", label: "Staff access", icon: UserCog }}
      onNavigate={onNavigate}
    />
  );
}

export function AdminSidebar({ user }: { user: StaffUser }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <aside className="bg-ink hidden h-full w-64 shrink-0 flex-col lg:flex">
        <div className="px-6 py-6">
          <Link
            href="/admin"
            className="text-display-tight text-paper text-[1.25rem] tracking-[-0.02em]"
          >
            SRN Admin
          </Link>
          <p className="text-paper/55 mt-1 text-[0.75rem]">Content workspace</p>
        </div>

        <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 pb-4">
          <div className="mb-3">
            <NavLink
              item={{
                href: "/admin",
                label: "Overview",
                icon: LayoutDashboard,
                exact: true,
              }}
            />
          </div>
          {NAV_GROUPS.map((group) => (
            <section
              key={group.label}
              className="mb-5"
              aria-label={group.label}
            >
              <h2 className="text-paper/40 px-3 pb-1 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase">
                {group.label}
              </h2>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <NavLink item={item} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {user.role === "admin" ? (
            <section aria-label="Administration">
              <h2 className="text-paper/40 px-3 pb-1 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase">
                Administration
              </h2>
              <UserNav user={user} />
            </section>
          ) : null}
        </nav>

        <div className="border-paper/10 border-t px-3 py-4">
          <Link
            href="/admin/account"
            className="hover:bg-paper/5 block px-3 pb-3 transition-colors"
          >
            <p className="text-paper text-small truncate font-medium">
              {user.full_name || user.email}
            </p>
            <p className="text-paper/50 text-[0.8125rem] capitalize">
              {user.role} · Account settings
            </p>
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="text-small text-paper/70 hover:bg-paper/5 hover:text-paper flex w-full items-center gap-3 px-3 py-2 font-medium transition-colors"
            >
              <Icon icon={LogOut} size="sm" color="current" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <header className="bg-ink lg:hidden">
        <div className="flex items-center justify-between px-5 py-4">
          <Link href="/admin" className="text-display-tight text-paper text-lg">
            SRN Admin
          </Link>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="admin-mobile-menu"
            onClick={() => setMobileOpen(true)}
            className="text-paper hover:bg-paper/10 inline-flex h-11 w-11 items-center justify-center"
          >
            <Icon icon={Menu} size="lg" label="Open admin menu" />
          </button>
        </div>
      </header>

      {mobileOpen ? (
        <div
          id="admin-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Admin menu"
          className="bg-ink fixed inset-0 z-[60] flex flex-col lg:hidden"
        >
          <div className="border-paper/10 flex items-center justify-between border-b px-5 py-4">
            <span className="text-display-tight text-paper text-lg">SRN Admin</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="text-paper hover:bg-paper/10 inline-flex h-11 w-11 items-center justify-center"
            >
              <Icon icon={X} size="lg" label="Close admin menu" />
            </button>
          </div>
          <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-5">
            <div className="mb-3">
              <NavLink
                onNavigate={() => setMobileOpen(false)}
                item={{ href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true }}
              />
            </div>
            {NAV_GROUPS.map((group) => (
              <section key={group.label} className="mb-5" aria-label={group.label}>
                <h2 className="text-paper/40 px-3 pb-1 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase">
                  {group.label}
                </h2>
                <ul className="space-y-0.5">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <NavLink item={item} onNavigate={() => setMobileOpen(false)} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {user.role === "admin" ? (
              <section aria-label="Administration">
                <h2 className="text-paper/40 px-3 pb-1 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase">
                  Administration
                </h2>
                <UserNav user={user} onNavigate={() => setMobileOpen(false)} />
              </section>
            ) : null}
          </nav>
          <div className="border-paper/10 border-t p-4">
            <Link
              href="/admin/account"
              onClick={() => setMobileOpen(false)}
              className="text-paper hover:bg-paper/5 block px-3 py-2 text-small"
            >
              Account settings
            </Link>
            <form action={signOut}>
              <button type="submit" className="text-paper/70 hover:bg-paper/5 mt-1 flex w-full items-center gap-3 px-3 py-2 text-small font-medium">
                <Icon icon={LogOut} size="sm" color="current" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
