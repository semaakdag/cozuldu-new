const globalAny = globalThis as typeof globalThis & { File?: typeof File };

if (typeof globalAny.File === "undefined") {
  class NodeFile extends Blob {
    public name: string;
    public lastModified: number;

    constructor(parts: any[] = [], name = "unknown", options: any = {}) {
      super(parts, options);
      this.name = name;
      this.lastModified = options.lastModified ?? Date.now();
    }
  }

  globalAny.File = NodeFile as unknown as typeof File;
}
