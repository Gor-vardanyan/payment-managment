"use client";

import { useSessionStore } from "@/store";
import { User, Settings, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { user, logout } = useSessionStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="bg-indigo-100 p-4 rounded-full mb-4">
                <User className="h-12 w-12 text-indigo-600" />
              </div>
              <h2 className="text-xl font-semibold">{user?.name || "User"}</h2>
              <p className="text-gray-500">
                {user?.email || "No email provided"}
              </p>
            </div>

            <div className="border-t pt-4 mt-4">
              <ul className="space-y-2">
                <li>
                  <button className="opacity-50 w-full flex items-center py-2 px-4 rounded-md hover:bg-gray-100 transition-colors">
                    <Settings className="h-5 w-5 mr-3 text-gray-500" />
                    <span>Edit (not Ready)</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center py-2 px-4 rounded-md hover:bg-red-50 text-red-600 transition-colors"
                  >
                    <LogOut className="h-5 w-5 mr-3" />
                    <span>Logout</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Account Details</h2>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={user?.name || ""}
                  readOnly
                  className="block w-full px-4 py-3 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={user?.email || ""}
                  readOnly
                  className="block w-full px-4 py-3 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>

              <div>
                <label
                  htmlFor="member-since"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Member Since
                </label>
                <input
                  type="text"
                  id="member-since"
                  value="Active Member"
                  readOnly
                  className="block w-full px-4 py-3 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>

              <div className="pt-4 mt-4 border-t">
                <button
                  disabled
                  className="opacity-50 cursor-not-allowed text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Change Password (not Ready)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
