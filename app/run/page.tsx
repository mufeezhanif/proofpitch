import { Suspense } from "react";
import { RunScreen } from "@/components/RunScreen";

export const metadata = { title: "Leads | ProofPitch" };

export default function Page() {
  return <Suspense><RunScreen /></Suspense>;
}
