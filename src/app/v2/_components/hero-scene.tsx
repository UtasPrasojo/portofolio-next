import Image from "next/image";
import heroImage from "@images/v2/hero/Frame 28.png";
import styles from "../v2.module.css";

export default function HeroScene({ detail = false }: { detail?: boolean }) {
  const Title = detail ? "div" : "h1";
  const Action = detail ? "span" : "a";
  return (
    <div className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>
          <span className={styles.shortLine} /> SOFTWARE ENGINEER & CREATIVE
          THINKER
        </p>
        <p className={styles.greeting}>Hi, my name is</p>
        <Title
          className={styles.heroTitle}
          id={detail ? undefined : "hero-title"}
        >
          Utas
          <br />
          <em>Prasojo.</em>
        </Title>
        <p className={styles.heroDescription}>
          A little imagination.
          <br />A lot of thoughtful engineering.
        </p>
        <p className={styles.bodyCopy}>
          I build modern, intuitive web experiences with Vue, React, and
          TypeScript. Turning complex ideas into something beautifully simple.
        </p>
        <div className={styles.actions}>
          <Action
            href={detail ? undefined : "/v2/projects"}
            className={styles.primaryButton}
          >
            Explore my work
          </Action>
        </div>
      </div>
      <div className={styles.heroArt}>
        <div className={styles.heroScrollLayer}>
          <div className={styles.heroArtLayer}>
            <Image
              className={detail ? styles.lensDetail : styles.statue}
              src={heroImage}
              alt={
                detail
                  ? ""
                  : "Greek sculpture wearing a blindfold, surrounded by radiating lines"
              }
              fill
              sizes="(max-width: 760px) 78vw, (max-width: 1236px) 38vw, 470px"
              priority={!detail}
            />
            <canvas className={styles.statuePixels} aria-hidden="true" />
          </div>
        </div>
        <p className={styles.artCaption}>
          ANCIENT INSPIRATION. MODERN CREATION.
        </p>
      </div>
      <div className={styles.heroBottom}>
        <span>BUILT WITH INTENTION</span>
        <span>
          SCROLL TO DISCOVER <span aria-hidden="true">⌄</span>
        </span>
        <span>PORTFOLIO / V2</span>
      </div>
    </div>
  );
}
