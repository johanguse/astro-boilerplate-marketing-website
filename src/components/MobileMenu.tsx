import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface MobileMenuProps {
  navLinks: Array<{ href: string; label: string }>;
  contactHref: string;
  contactLabel: string;
  ctaHref: string;
  ctaLabel: string;
  menuLabel: string;
}

export function MobileMenu({
  navLinks,
  contactHref,
  contactLabel,
  ctaHref,
  ctaLabel,
  menuLabel,
}: MobileMenuProps) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="size-11 md:hidden"
            aria-label={menuLabel}
          />
        }
      >
        <Menu aria-hidden="true" className="size-5" />
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Navigation</SheetTitle>
        </SheetHeader>
        <nav
          aria-label="Mobile navigation"
          className="mt-4 flex flex-col gap-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-foreground transition-colors focus-outline hover:bg-secondary"
            >
              {link.label}
            </a>
          ))}
          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            <a href={contactHref} className="w-full btn-outline">
              {contactLabel}
            </a>
            <a href={ctaHref} className="w-full btn-primary">
              {ctaLabel}
            </a>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
