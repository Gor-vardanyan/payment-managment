"use client";

import { useEffect } from "react";
import { useSessionStore, usePaymentStore } from "@/store";
import { AuthUser, User } from "@/types";

interface StoreInitializerProps {
  userData: User;
  children: React.ReactNode;
}

export default function StoreInitializer({
  userData,
  children,
}: StoreInitializerProps) {
  useEffect(() => {
    const user: AuthUser = {
      id: userData.id,
      email: userData.email,
      name: userData.name,
    };

    useSessionStore.getState().login(user);

    const paymentStore = usePaymentStore.getState();
    paymentStore.setBalance(userData.balance);
    paymentStore.setHistory(userData.transactions);

  }, [userData]);

  return <>{children}</>;
}
