import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-brand to-brand-2 text-white">S</span>
          SmartBuyX
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/search" className="text-muted-foreground hover:text-foreground">Browse shops</Link>
        </nav>

        <div className="flex items-center gap-3">
          <SignedOut>
            <Button variant="ghost" asChild><Link href="/sign-in">Log in</Link></Button>
            <Button variant="gradient" asChild><Link href="/onboarding/plan">List your shop</Link></Button>
          </SignedOut>
          <SignedIn>
            <Button variant="outline" asChild><Link href="/dashboard">Dashboard</Link></Button>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>
      </div>
    </header>
  );
}
