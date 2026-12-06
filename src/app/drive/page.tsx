import type { Metadata } from "next";
import { DriveMode } from "@/components/drive/DriveMode";

export const metadata: Metadata = {
  title: "Drive mode",
  description: "Next stop, one big Navigate button, built for the car.",
};

export default function DrivePage() {
  return <DriveMode />;
}
