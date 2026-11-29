import { domMax } from "motion/react";

/**
 * The Motion features the interactions use: animation, gestures, layout (layoutId) and drag.
 * MotionProvider loads this module later (dynamic import), so it stays out of the first load.
 */
export default domMax;
