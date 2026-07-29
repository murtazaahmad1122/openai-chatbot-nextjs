import "./globals.css";

export const metadata = {
  title: "OpenAI Chat",
  description: "A simple AI chat built with Next.js and the OpenAI Responses API.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
