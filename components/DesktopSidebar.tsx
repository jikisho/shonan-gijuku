import SidebarContent from "@/components/SidebarContent";

interface DesktopSidebarProps {
  isTeacher?: boolean;
}

export default function DesktopSidebar({ isTeacher }: DesktopSidebarProps) {
  return (
    <div className="hidden md:flex sticky top-0 h-screen w-64 flex-col shrink-0">
      <SidebarContent isTeacher={isTeacher} />
    </div>
  );
}
