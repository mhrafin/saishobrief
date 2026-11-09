import { Newsreader } from "next/font/google";
import Header from "./components/Header";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-family-display",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={newsreader.variable}>
        <Header />
        {children}
      </body>
    </html>
  );
}
