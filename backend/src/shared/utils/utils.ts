import { randomBytes } from 'crypto';

export function generateUniqueId(start: string) {
  function generateUniqueId4() {
    return randomBytes(4).toString('hex');
  }

  let uniqueId = generateUniqueId4();

  while (uniqueId.length < 8) {
    uniqueId += generateUniqueId4();
  }

  return start + uniqueId.substring(0, 8);
}

export function checkTaskStatus(sentence: string): string | boolean {
  const statuses = ['IN_PROGRESS', 'IN_REVIEW', 'CLOSED', 'CANCELLED'];
  const regex = new RegExp(statuses.join('|'), 'i');

  const match = sentence.match(regex);

  if (match) {
    return match[0].toUpperCase();
  } else {
    return false;
  }
}

export const imageMimeTypes: { [key: string]: boolean } = {
  png: true,
  jpg: true,
  jpeg: true,
  webp: true,
};

export async function delay(seconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, seconds * 1000));
}
