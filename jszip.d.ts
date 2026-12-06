declare class JSZip {
  file(name: string, content: Blob): void;
  generateAsync(options: { type: "blob" }): Promise<Blob>;
}
