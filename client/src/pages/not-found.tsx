import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6 text-center text-foreground">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-wide text-muted-foreground">Hata 404</p>
        <h1 className="text-3xl font-semibold">Sayfa bulunamadı</h1>
        <p className="text-sm text-muted-foreground">
          Aradığın sayfaya ulaşılamadı. Ana sayfaya dönüp tekrar deneyebilirsin.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Ana sayfaya dön</Link>
      </Button>
    </div>
  );
}
