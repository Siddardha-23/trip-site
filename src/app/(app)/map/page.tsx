import { SectionHeader } from "@/components/ui/SectionHeader";
import { MapSection } from "@/components/map/MapSection";
import { Scene3D } from "@/components/three/Scene3D";

export default function MapPage() {
  return (
    <div className="flex flex-col gap-6">
      <Scene3D type="route" color="#1f5f7a" className="h-44 sm:h-52" />
      <SectionHeader
        title="Map"
        subtitle="The route from Phoenix to San Francisco, with every stop."
      />
      <MapSection />
    </div>
  );
}
