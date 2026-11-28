import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: [
    { path: "../../fonts/TitilliumWeb-Regular.ttf", weight: "400" },
    { path: "../../fonts/TitilliumWeb-SemiBold.ttf", weight: "600" },
    { path: "../../fonts/TitilliumWeb-Bold.ttf", weight: "700" },
  ],
  variable: "--font-titillium",
});
const mono = localFont({
  src: [
    { path: "../../fonts/SpaceMono-Regular.ttf", weight: "400" },
    { path: "../../fonts/SpaceMono-Bold.ttf", weight: "700" },
  ],
  variable: "--font-space-mono",
});

export const metadata: Metadata = {
  title: "Cronmap · Every scheduled GitHub Action, on one week, in your time zone",
  description: "Paste a GitHub repo. Cronmap reads every scheduled workflow, shows when each really runs in your time zone, and flags what GitHub's docs warn about: runs on the hour, pile-ups, schedules faster than 5 minutes. Then it makes the schedule map, the team digest and a card. Built with Hyper Elements.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
