import "./globals.css";

import Providers from "@/components/Providers";

export const metadata = {
  title: "AI Pet Trainer: Live Arena",
  description: "Train your AI Pet using Reinforcement Learning and race them in the live arena.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
