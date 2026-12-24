"use client";

import { MotionConfig } from "framer-motion";
import { SafeGuide, SizeProvider, ThemeProvider } from "../kit";
import { SIZES, type Post } from "../model";
import { BeforeAfter } from "./BeforeAfter";
import { Behind } from "./Behind";
import { allSlides, CarouselSlide, carouselSlides, orderedSlides } from "./Carousel";
import { Client } from "./Client";
import { NowBuilding } from "./NowBuilding";
import { Shipped } from "./Shipped";
import { Board } from "./Board";
import { Showcase } from "./Showcase";
import { SketchFinal } from "./SketchFinal";
import { Spotlight } from "./Spotlight";

export { allSlides, carouselSlides, orderedSlides };

/** How many images a post exports: one per carousel slide switched on, one otherwise. */
export const slideCount = (post: Post) => (post.template === "carousel" ? carouselSlides(post).length : 1);

/**
 * One post image at its real size. Motion is set to "already drawn" so arrows, ticks and stamps
 * look the same in the preview and the export.
 */
export function PostImage({ post, slide = 0, guide = false }: { post: Post; slide?: number; guide?: boolean }) {
  const size = SIZES[post.size];
  return (
    <MotionConfig reducedMotion="always">
      <SizeProvider value={size}>
        <ThemeProvider value={post.theme ?? "paper"}>
        {post.template === "now-building" && <NowBuilding post={post} />}
        {post.template === "shipped" && <Shipped post={post} />}
        {post.template === "spotlight" && <Spotlight post={post} />}
        {post.template === "before-after" && <BeforeAfter post={post} />}
        {post.template === "behind" && <Behind post={post} />}
        {post.template === "client" && <Client post={post} />}
        {post.template === "showcase" && <Showcase post={post} />}
        {post.template === "board" && <Board post={post} />}
        {post.template === "sketch-final" && <SketchFinal post={post} />}
        {post.template === "carousel" && <CarouselSlide post={post} index={slide} />}
        {guide && <SafeGuide />}
        </ThemeProvider>
      </SizeProvider>
    </MotionConfig>
  );
}
