import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { googleEnabled } from "@/lib/config";
import { getSessionUser } from "@/lib/session";

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/dashboard");
  return <AuthForm mode="login" google={googleEnabled} demo={process.env.LOCAL_DEMO === "1"} />;
}
