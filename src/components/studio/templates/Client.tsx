"use client";

import { Device, Stamp, Ticket, useSize } from "../kit";
import { fitFrame } from "../geometry";
import type { Post } from "../model";
import { Head, Shell, shotAt } from "./parts";

/**
 * Client project: what was built and the result. The client is only named when the permission
 * box is ticked; until then the post says "client work" and hides the site's address.
 */
export function Client({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const shot = shotAt(post);
  const named = post.clientPermission && post.clientName.trim();
  const ticket = post.result.trim() ? <Ticket label={post.result} className="mt-[1.2em]" style={{ maxWidth: 640 * k }} /> : null;
  return (
    <Shell
      post={post}
      textRatio={s.id === "landscape" ? 0.48 : 0.42}
      head={<Head kicker={named ? `Client work · ${post.clientName.trim()}` : "Client work"} title={post.title} sub={post.subtitle} lines={post.body} after={ticket} scale={0.96} />}
      visual={(box) => {
        if (!shot) return null;
        const f = fitFrame(post.frame, box, { shot, maxW: post.frame === "phone" ? box.w * 0.7 : undefined });
        const stamp = s.id === "landscape" ? 190 : 220;
        return (
          <>
            <Device frame={post.frame} rect={f} shot={shot} post={post} hideUrl={!named} />
            <Stamp text={post.stamp} size={stamp} rotate={-7} style={{ left: Math.min(f.x + f.w - stamp * k * 0.6, box.w - stamp * k), top: Math.max(f.y - stamp * k * 0.3, 0) }} />
          </>
        );
      }}
    />
  );
}
