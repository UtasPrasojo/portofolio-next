import type { Metadata } from "next";
import { getProjects } from "./project-data";
import ProjectGallery from "./project-gallery";
import styles from "../v2.module.css";
import detail from "../pages.module.css";
export const metadata: Metadata = {
  title: "Projects — Utas Prasojo",
  description:
    "Explore Utas Prasojo’s projects: web platforms, healthcare tools, mobile applications, games, and computer vision.",
};
export default function ProjectsV2() {
  const entries = getProjects();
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
