"use client";
import dynamic from "next/dynamic";
import { MapLoading } from "@/components/MapLoading";
import { usePageTitle } from "@/lib/page-title";

const Stellarium = dynamic(() => import("@/components/stellarium"), { ssr: false, loading: MapLoading });

export default function StellariumPage() {
  usePageTitle("Star map - SpaceMonkey");

  return (
    <>
      <h1 className="sr-only">Star map</h1>
      <Stellarium />
    </>
  );
}
