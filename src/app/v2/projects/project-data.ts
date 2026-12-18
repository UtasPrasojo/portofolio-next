import { projects } from "@/utils/datas";
import assessmentImage from "@images/v2/projects/psychological-assessment-by-jenjang.png";
import { artwork } from "../_components/artwork";

export function getProjects() {
  const archive = [
    ...projects,
    {
      id: Math.max(...projects.map((project) => project.id)) + 1,
      name: "Psychological Assessment By Jenjang",
      desc: "An online psychological assessment platform to explore interests, talents, personality, and thinking abilities, with results available after completion.",
      image: assessmentImage,
      web: "https://asesmen.jenjang.com/",
      stack: "Web application",
    },
  ];
  // Existing projects use increasing IDs and have no project dates.
  return archive
    .sort((a, b) => b.id - a.id)
    .map((project) => ({
      ...project,
      slug: project.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-$/, ""),
      image:
        artwork(
          "projects",
          project.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/-$/, "")
        ) || project.image,
    }));
}
