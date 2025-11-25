import "./globals.css";
import { Atkinson_Hyperlegible } from "next/font/google";

const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
});

export const metadata = {
  title: "Readable • Simplified Learning",
  description: "Kid-friendly, dyslexia-aware reading assistant",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${atkinson.variable}`}>
        {children}
      </body>
    </html>
  );
}
