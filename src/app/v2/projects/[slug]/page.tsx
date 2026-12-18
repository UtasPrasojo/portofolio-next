import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjects } from "../project-data";
import RevealCard from "../../_components/reveal-card";
import styles from "./project.module.css";

const keyboardRows = [
  [
    "esc",
    "F1",
    "F2",
    "F3",
    "F4",
    "F5",
    "F6",
    "F7",
    "F8",
    "F9",
    "F10",
    "F11",
    "F12",
    "⏻",
  ],
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "delete"],
  ["tab", ..."QWERTYUIOP".split(""), "[", "]", "\\"],
  ["caps", ..."ASDFGHJKL".split(""), ";", "'", "return"],
  ["shift", ..."ZXCVBNM".split(""), ",", ".", "/", "shift"],
  ["fn", "ctrl", "opt", "cmd", " ", "cmd", "opt", "←", "↑", "→"],
];

type Props = { params: { slug: string } };
export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}
export function generateMetadata({ params }: Props): Metadata {
  const project = getProjects().find(({ slug }) => slug === params.slug);
  return {
    title: project ? `${project.name} — Utas Prasojo` : "Project not found",
    description: project?.desc,
  };
}
export default function ProjectDetail({ params }: Props) {
  const projects = getProjects();
  const project = projects.find(({ slug }) => slug === params.slug);
  if (!project) notFound();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const links = Array.from(new Set([project.web, project.repo])).filter(
    (url): url is string => Boolean(url && /^https?:\/\//.test(url))
  );
  const description = project.desc
    .replace(")**", ")")
    .replace(/ Technologies used$/, "");
  const technologies = project.stack.split(/,\s*/).filter(Boolean);
  return (
    <article className={styles.page}>
      <Link className={styles.back} href="/v2/projects">
        ← All projects
      </Link>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>SELECTED PROJECT</p>
        <h1>{project.name}</h1>
      </header>
      <RevealCard className={styles.showcase}>
        <div className={styles.laptop}>
          <div className={styles.screen}>
            <div className={styles.camera} aria-hidden="true" />
            <div className={styles.display}>
              <Image
                src={project.image}
                alt={`${project.name} displayed in a laptop mockup`}
                fill
                priority
                sizes="(max-width: 760px) 82vw, 850px"
              />
            </div>
          </div>
          <div className={styles.base} aria-hidden="true">
            <div className={styles.keyboard}>
              {keyboardRows.map((keys, row) => (
                <div className={styles.keyRow} key={row}>
                  {keys.map((key, index) => (
                    <span
                      key={index}
                      data-size={
                        key === " "
                          ? "space"
                          : /^(delete|tab|caps|return|shift)$/.test(key)
                          ? "wide"
                          : undefined
                      }
                    >
                      {key}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <div className={styles.trackpad} />
          </div>
        </div>
      </RevealCard>
      <section className={styles.overview} aria-labelledby="overview-title">
        <div>
          <p className={styles.eyebrow}>THE PROJECT</p>
          <h2 id="overview-title">
            A closer <em>look.</em>
          </h2>
          <p className={styles.description}>{description}</p>
          <div className={styles.links}>
            {links.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                {url.includes("github.com")
                  ? "View repository"
                  : url.includes("drive.google.com")
                  ? "View project files"
                  : "Visit website"}{" "}
                ↗
              </a>
            ))}
          </div>
        </div>
        <aside className={styles.tools} aria-label="Project technologies">
          <p className={styles.eyebrow}>BUILT WITH</p>
          <ul>
            {technologies.map((technology) => (
              <li key={technology}>{technology}</li>
            ))}
          </ul>
        </aside>
      </section>
      <section className={styles.preview} aria-label="Full project screenshot">
        <div className={styles.previewHeading}>
          <h2>
            The <em>interface.</em>
          </h2>
          <a
            href={
              typeof project.image === "string"
                ? project.image
                : project.image.src
            }
            target="_blank"
            rel="noreferrer"
          >
            Open full image ↗
          </a>
        </div>
        <div className={styles.fullImage}>
          <Image
            src={project.image}
            alt={`Full screenshot of ${project.name}`}
            width={1600}
            height={1000}
            sizes="(max-width: 760px) 90vw, 1200px"
          />
        </div>
      </section>
      <Link className={styles.next} href={`/v2/projects/${next.slug}`}>
        <span className={styles.eyebrow}>NEXT PROJECT</span>
        <span>
          {next.name} <span aria-hidden="true">↗</span>
        </span>
      </Link>
    </article>
  );
}
