"use client";

import { AuthProvider } from "@/contexts/AuthContext";
import AuthErrorHandler from "./AuthErrorHandler";
import { Toaster } from "react-hot-toast";

export default function AuthProviderClient({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <AuthErrorHandler>
        <Toaster position="top-center" />
        {children}
      </AuthErrorHandler>
    </AuthProvider>
  );
} 