import { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Adventure Works Client",
};

export default function Page() {
  return redirect("/auth");
}
