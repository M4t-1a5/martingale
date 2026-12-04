// Martingale — stockage JSON sur disque : écritures atomiques et sérialisées.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export class JsonStore {
  constructor(file, fallback) {
    this.file = file; this.fallback = fallback; this.queue = Promise.resolve(); this.data = null;
  }
  async read() {
    if (this.data) return this.data;
    try { this.data = JSON.parse(await readFile(this.file, 'utf8')); }
    catch (e) {
      if (e.code !== 'ENOENT') throw e;
      this.data = structuredClone(this.fallback);
    }
    return this.data;
  }
  /** Applique une mutation et persiste ; les appels concurrents sont mis en file. */
  update(mutator) {
    const run = this.queue.then(async () => {
      const data = await this.read();
      const result = await mutator(data);
      await mkdir(dirname(this.file), { recursive: true });
      const tmp = `${this.file}.${process.pid}.tmp`;
      await writeFile(tmp, JSON.stringify(data, null, 2));
      await rename(tmp, this.file); // rename est atomique sur un même volume
      return result;
    });
    this.queue = run.catch(() => {});
    return run;
  }
}
