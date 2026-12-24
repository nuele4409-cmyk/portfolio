"use client";

import { Device, Links, Stamp, useSize } from "../kit";
import { fitFrame } from "../geometry";
import type { Post } from "../model";
import { Head, Shell, shotAt } from "./parts";

/** Shipped: the product big on its device, the name, the problem it solves in one line, stamped. */
export function Shipped({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const shot = shotAt(post);
  const links = post.showLinks ? <Links post={post} className="mt-[1.1em]" /> : null;
  return (
    <Shell
      post={post}
      textRatio={0.42}
      head={<Head kicker={`${post.label.trim() || "Shipped"} · ${post.name}`} title={post.title} sub={post.subtitle} lines={post.body} scale={1.08} after={links} />}
      visual={(box) => {
        if (!shot) return null;
        const f = fitFrame(post.frame, box, { shot, maxW: post.frame === "phone" ? box.w * 0.7 : undefined });
        const stamp = s.id === "landscape" ? 190 : 230;
        return (
          <>
            <Device frame={post.frame} rect={f} shot={shot} post={post} />
            <Stamp
              text={post.stamp}
              size={stamp}
              rotate={-10}
              style={{ left: Math.min(f.x + f.w - stamp * k * 0.6, box.w - stamp * k), top: Math.max(f.y - stamp * k * 0.3, 0) }}
            />
          </>
        );
      }}
    />
  );
}
