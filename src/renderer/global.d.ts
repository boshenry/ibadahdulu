import type { IbadahDuluApi } from "../shared/types";

declare global {
  interface Window {
    ibadahDulu: IbadahDuluApi;
  }
}

export {};
