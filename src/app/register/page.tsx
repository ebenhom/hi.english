import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { googleEnabled } from "@/lib/config";
import { getSessionUser } from "@/lib/session";

export default async function RegisterPage() {
  if (await getSessionUser()) redirect("/dashboard");
  return <AuthForm mode="register" google={googleEnabled} />;
}
