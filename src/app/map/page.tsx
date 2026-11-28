import type { Metadata } from "next";
import { Board } from "@/components/Board";

export const metadata: Metadata = { title: "Map a repo · Cronmap" };

export default function MapPage() {
  return <Board />;
}
