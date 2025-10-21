import Navbar from "@/components/navbar";
import StoreInitializer from "@/components/store-initializer";
import { getSession } from "@/lib/file-session";
import { getUserById } from "@/lib/file-user";
import { redirect } from "next/navigation";
import { Toaster } from "react-hot-toast";

export default async function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  const user = await getUserById(session.userId);
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex flex-col min-h-screen">
      <StoreInitializer userData={user}>
        <Navbar />
        <main className="flex-grow mt-35 mb-2">
          {children}
        </main>
        <Toaster position="bottom-right" toastOptions={{
          duration: 3000,
          style: {
            background: '#333',
            color: '#fff',
          },
        }} />
      </StoreInitializer>
    </div>
  );
}
