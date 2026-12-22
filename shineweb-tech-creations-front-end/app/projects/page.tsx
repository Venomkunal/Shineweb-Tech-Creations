
import type { Metadata } from "next";
import ProjectsPage from "@/components/pages/projects/ProjectsPage/ProjectsPage";

export const metadata: Metadata = {
  title: "Our Projects | Shineweb Tech Creations",
  description:
    "Explore website development, business software and IT infrastructure projects by Shineweb Tech Creations.",
  alternates: {
    canonical: "/projects",
  },
};

export default function Page() {
  return <ProjectsPage />;
}
