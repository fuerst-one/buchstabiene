"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";

export function AdminNavigation() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Admin sections"
      className="flex gap-2 border-b border-white/10 pb-4"
    >
      {[
        { href: "/admin", label: "Word review" },
        { href: "/admin/dictionary", label: "Dictionary" },
      ].map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          aria-current={pathname === href ? "page" : undefined}
          className={buttonVariants({
            variant: pathname === href ? "secondary" : "ghost",
          })}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
