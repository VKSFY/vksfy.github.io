import type { Screen } from "./screen";

export type ProgramId =
  | "menu" | "netfault" | "keel" | "vigil" | "venvsnap" | "recon" | "zbroux" | "entropy" | "calc";

export interface Host {
  launch(id: ProgramId): void;
  pickFile(): Promise<File | null>;
  reducedMotion: boolean;
}

export interface Program {
  /** Called on press. Held keys are also available in `held`. */
  key(k: string): void;
  tick?(dt: number, held: Set<string>): void;
  draw(s: Screen): void;
  stop?(): void;
}
