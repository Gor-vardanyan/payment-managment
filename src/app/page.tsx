import { getSession } from "@/lib/session";
import { getUserById } from "@/lib/user";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  const user = getUserById(session.userId);
  if (!user) {
    redirect("/login");
  }
  
  return (
    <>
      <h1>Welcome back to the Payment Tracking Manager {user.email}</h1>
    </>
  );
}
