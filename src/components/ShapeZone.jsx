import { useEffect, useId, useRef } from "react";
import { useInView, useIsPresent } from "framer-motion";
import { sceneStore } from "../lib/sceneStore.js";

/**
 * While this element crosses the middle of the viewport, the particle field
 * morphs into `shape`. Scrolling past a series of zones = scroll-driven morphing.
 */
export default function ShapeZone({ shape, align = "right", tint = null, as: Tag = "section", className = "", children, ...rest }) {
  const ref = useRef(null);
  const id = useId();
  const present = useIsPresent();
  const inView = useInView(ref, { margin: "-48% 0px -48% 0px" });

  useEffect(() => {
    if (!present) return;
    if (inView) sceneStore.set({ section: { shape, align, tint, id } });
    else if (sceneStore.get().section?.id === id) sceneStore.set({ section: null });
  }, [inView, present, shape, align, tint, id]);

  useEffect(
    () => () => {
      if (sceneStore.get().section?.id === id) sceneStore.set({ section: null });
    },
    [id]
  );

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
