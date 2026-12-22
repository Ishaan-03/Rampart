import type { Metadata } from "next";
import { Search } from "./Search";

export const metadata: Metadata = { title: "Search" };
export default function SearchPage() {
  return <div className="prose"><h1>Search</h1><Search /></div>;
}
