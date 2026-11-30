declare module 'gltf-validator' {
  export interface GltfValidationMessage {
    code: string;
    message: string;
    severity: number;
    pointer?: string;
  }

  export interface GltfValidationReport {
    mimeType: string;
    validatorVersion: string;
    issues: {
      numErrors: number;
      numWarnings: number;
      numInfos: number;
      numHints: number;
      messages: GltfValidationMessage[];
      truncated: boolean;
    };
    info?: {
      version: string;
      generator?: string;
      materialCount?: number;
      drawCallCount?: number;
      totalVertexCount?: number;
      totalTriangleCount?: number;
    };
  }

  export function validateBytes(
    data: Uint8Array,
    options?: Record<string, unknown>
  ): Promise<GltfValidationReport>;
}

declare module 'occt-import-js' {
  interface OcctMeshOutput {
    name: string;
    color?: [number, number, number];
    attributes: {
      position: { array: number[] };
      normal?: { array: number[] };
    };
    index: { array: number[] };
  }

  interface OcctInstance {
    ReadStepFile: (
      buffer: Uint8Array,
      params?: Record<string, unknown>
    ) => { success: boolean; meshes: OcctMeshOutput[] };
  }

  export default function occtimportjs(): Promise<OcctInstance>;
}
