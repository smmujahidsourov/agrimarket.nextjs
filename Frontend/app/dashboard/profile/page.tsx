"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Loading from "@/app/loading";

export default function ProfilePage() {
  const router = useRouter();

  useEffect(() => {

    router.replace("/dashboard/profile/me");
  }, [router]);

  return (
    // <div className="min-h-screen flex items-center justify-center bg-gray-50">
    //   <div className="text-center">
    //     <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto"></div>
    //     <p className="mt-4 text-gray-600">Redirecting...</p>
    //   </div>
    // </div>

    <Loading />
  );
}
