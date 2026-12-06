"use client";
import { Button } from "@/components/ui/button";
export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="space-y-3 py-6">
      <p>Could not load this section. Please try again.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
