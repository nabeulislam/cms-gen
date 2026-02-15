import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/components/auth-provider";

export const metadata: Metadata = {
  title: "CMS Problem Generator",
  description: "Create and export problems for CMS (Contest Management System)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'rgba(15, 16, 41, 0.9)',
                backdropFilter: 'blur(20px)',
                color: '#f0f0f5',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
              },
              success: { iconTheme: { primary: '#34d399', secondary: '#0a0b1a' } },
              error: { iconTheme: { primary: '#f87171', secondary: '#0a0b1a' } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
