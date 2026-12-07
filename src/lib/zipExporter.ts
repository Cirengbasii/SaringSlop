import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { CompiledKit } from '@/types/spec';
import { COMPILED_FILE_KEYS } from '@/lib/compiler';
import { slugify } from '@/lib/utils';

export async function exportAgentKitZip(
  projectName: string,
  kit: CompiledKit,
): Promise<void> {
  const zip = new JSZip();

  for (const filePath of COMPILED_FILE_KEYS) {
    zip.file(filePath, kit[filePath]);
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const filename = `${slugify(projectName || 'saringslop')}-agent-kit.zip`;
  saveAs(blob, filename);
}
