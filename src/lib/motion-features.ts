/**
 * Framer Motion's animation engine, loaded after the page has painted. Components use the light
 * `m.*` elements; <LazyMotion> in Providers fetches this chunk once React has started.
 * domMax (not domAnimation): the testimonial cards are draggable and the filter pills use layoutId.
 */
import { domMax } from "framer-motion";

export default domMax;
