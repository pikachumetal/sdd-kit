import { git, gitLines } from './git.ts';

export interface Person {
  name: string;
  // Los nombres con los que ha firmado, el suyo incluido.
  aliases: string[];
}

interface Signature {
  written: string;
  unified: string;
}

async function signatures(root: string): Promise<Signature[]> {
  const { code, stdout } = await git(root, ['log', '--format=%an%x09%aN']);
  if (code !== 0) return [];
  return [...new Set(stdout.split(/\r?\n/))].filter((line) => line !== '').map((line) => {
    const [written = '', unified = ''] = line.split('\t');
    return { written, unified };
  });
}

export async function signerNames(root: string): Promise<Set<string>> {
  return new Set((await signatures(root)).flatMap(({ written, unified }) => [written, unified]));
}

export async function currentPerson(root: string): Promise<Person | null> {
  const [name = ''] = await gitLines(root, ['config', 'user.name']);
  if (name.trim() === '') return null;
  const [email = ''] = await gitLines(root, ['config', 'user.email']);
  const [contact = ''] = await gitLines(root, ['check-mailmap', `${name} <${email}>`]);
  const unified = contact.replace(/\s*<[^>]*>$/, '') || name;
  const written = (await signatures(root)).filter((signature) => signature.unified === unified).map((signature) => signature.written);
  return { name: unified, aliases: [...new Set([unified, name, ...written])] };
}
