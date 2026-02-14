import { Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "../../components/ui/Toast";
import "./globals.scss";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "DemoForge — Launch-ready demos from screen recordings",
  description:
    "Record your product once. We turn it into a launch-ready motion demo automatically.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
