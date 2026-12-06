// Type definitions for Sloth Web extension metadata

interface ExtensionMeta {
  name?: string;
  version?: string;
  description?: string;
}

interface ExtensionFile {
  name: string;
  size: number;
  download_url: string;
  git_url: string;
  sha: string;
  html_url: string;
}

interface ExtensionItem {
  el: HTMLElement;
  file: ExtensionFile;
}

interface ExtensionCardData {
  badge: string;
  name: string;
  description: string;
  sizeKB: string;
  date: string;
}
