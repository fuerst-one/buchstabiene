import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { SignupForm } from "./SignupForm";

export default async function SignupPage() {
  const session = await auth();
  if (session) {
    redirect("/");
  }

  return (
    <div className="flex h-full w-full items-center justify-center">
      <Card className="w-[350px]">
        <CardHeader>
          <CardTitle>Registrierung</CardTitle>
          <CardDescription>
            Gib deine Daten ein, um ein kostenloses Konto zu erstellen.
          </CardDescription>
        </CardHeader>
        <SignupForm />
      </Card>
    </div>
  );
}
