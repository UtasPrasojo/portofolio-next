import type { Metadata } from "next";
import { projects } from "@/utils/datas";
import assessmentImage from "@images/v2/projects/psychological-assessment-by-jenjang.png";
import { artwork } from "../_components/artwork";
import ProjectGallery from "./project-gallery";
import styles from "../v2.module.css";
import detail from "../pages.module.css";
export const metadata: Metadata = {
  title: "Projects — Utas Prasojo",
  description:
    "Explore Utas Prasojo’s projects: web platforms, healthcare tools, mobile applications, games, and computer vision.",
};
export default function ProjectsV2() {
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
  const entries = archive.sort((a, b) => b.id - a.id).map((project) => ({
    ...project,
    image:
      artwork(
        "projects",
        project.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/-$/, "")
      ) || project.image,
  }));
  return (
    <>
      <section
        className={detail.archiveHero}
        aria-labelledby="projects-heading"
      >
        <p className={styles.eyebrow}>AN ARCHIVE OF IDEAS MADE REAL</p>
        <h1 id="projects-heading">
          Made with thought.
          <br />
          <em>Built with purpose.</em>
        </h1>
        <div className={detail.archiveIntro}>
          <p>
            From everyday experiences to complex platforms. A collection of
            projects in web, mobile, and beyond.
          </p>
          <span>{entries.length} PROJECTS / ONE CURIOUS MIND</span>
        </div>
      </section>
      <ProjectGallery projects={entries} />
    </>
  );
}
