import type { LoadedTheanineModule } from "@/sdk/modules/types";
import { BmkgFullView } from "./FullView";
import { BmkgHomeOverlay } from "./HomeOverlay";
import { BmkgHomeTile } from "./HomeTile";

/**
 * Dynamically imported entry point for the BMKG Weather module.
 * Loaded ONLY via `() => import("./bmkg-weather/index")` in `src/modules/catalog.ts`.
 */
export const HomeTile = BmkgHomeTile;
export const HomeOverlay = BmkgHomeOverlay;
export const FullView = BmkgFullView;

const bmkgWeatherModule: LoadedTheanineModule = {
  HomeTile: BmkgHomeTile,
  HomeOverlay: BmkgHomeOverlay,
  FullView: BmkgFullView,
};

export default bmkgWeatherModule;
