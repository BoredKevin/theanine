import type { LoadedTheanineModule } from "@/sdk/modules/types";
import { BmkgFullView } from "./FullView";
import { BmkgWeatherWidget } from "./Widget";

/**
 * Dynamically imported entry point for the BMKG Weather module.
 * Loaded ONLY via `() => import("./bmkg-weather/index")` in `src/modules/catalog.ts`.
 */
export const Widget = BmkgWeatherWidget;
export const FullView = BmkgFullView;

const bmkgWeatherModule: LoadedTheanineModule = {
  Widget: BmkgWeatherWidget,
  FullView: BmkgFullView,
};

export default bmkgWeatherModule;
