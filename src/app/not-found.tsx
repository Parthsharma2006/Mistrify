import { Home } from "lucide-react";
import { MistrifyLogo } from "@/components/shared/MistrifyLogo";
import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center space-y-5">
      <MistrifyLogo size="md" />
      <div className="space-y-1.5">
        <h1 className="font-heading text-2xl font-extrabold text-[#17152B]">
          Page not found
        </h1>
        <p className="text-sm text-[#77738B] max-w-[260px]">
          The screen you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
      </div>
      <LinkButton href="/" variant="primary">
        <Home className="w-4 h-4" />
        Back to Mistrify
      </LinkButton>
    </main>
  );
}
