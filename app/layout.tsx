import { Newsreader, Plus_Jakarta_Sans } from "next/font/google"
import Header from "../components/Header"
import "./globals.css"

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-family-display",
})

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-family-body",
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body
        className={`${newsreader.variable} ${plusJakartaSans.variable} font-sans`}
      >
        <Header />
        {children}
      </body>
    </html>
  )
}
