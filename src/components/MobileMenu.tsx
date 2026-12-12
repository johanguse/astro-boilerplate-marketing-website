import { ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export interface NavSubItem {
  label: string;
  description: string;
  href: string;
}

export interface NavGroup {
  title: string;
  items: NavSubItem[];
}

export interface NavItem {
  href: string;
  url: string;
  label: string;
  overviewLabel?: string;
  groups?: NavGroup[];
}

interface MobileMenuProps {
  navLinks: NavItem[];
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
      <SheetContent
        side="right"
        className="mobile-navigation flex flex-col overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle>Navigation</SheetTitle>
        </SheetHeader>
        <nav
          aria-label="Mobile navigation"
          className="mt-4 flex flex-1 flex-col gap-1"
        >
          {navLinks.map((link) =>
            link.groups ? (
              <details
                key={link.href}
                className="border-b border-border/70 pb-1"
              >
                <summary className="flex min-h-11 cursor-pointer items-center justify-between rounded-lg px-3 text-base font-medium text-foreground transition-colors focus-outline hover:bg-secondary">
                  <span>{link.label}</span>
                  <span aria-hidden="true" className="disclosure-mark">
                    <ChevronDown className="size-4" />
                  </span>
                </summary>
                <div className="mt-1 space-y-3 pb-3 pl-2">
                  {link.overviewLabel && (
                    <a
                      href={link.url}
                      className="flex min-h-10 items-center justify-between rounded-md px-3 text-sm font-semibold text-accent focus-outline hover:bg-secondary"
                    >
                      <span>{link.overviewLabel}</span>
                      <span aria-hidden="true">&rarr;</span>
                    </a>
                  )}
                  {link.groups.map((group) => (
                    <div key={group.title} className="space-y-0.5">
                      <p className="nav-group-title">{group.title}</p>
                      {group.items.map((item) => (
                        <a
                          key={`${group.title}-${item.label}`}
                          href={item.href}
                          className="nav-item focus-outline"
                        >
                          <span className="font-semibold text-foreground">
                            {item.label}
                          </span>
                          <span className="text-xs leading-relaxed text-muted-foreground">
                            {item.description}
                          </span>
                        </a>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
            ) : (
              <a
                key={link.href}
                href={link.url}
                className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-foreground transition-colors focus-outline hover:bg-secondary"
              >
                {link.label}
              </a>
            )
          )}
          <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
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
