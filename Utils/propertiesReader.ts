import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type Properties = ReadonlyMap<string, string>;

export function readProperties(filePath: string): Properties {
  const absolutePath = resolve(process.cwd(), filePath);
  let contents: string;

  try {
    contents = readFileSync(absolutePath, 'utf8');
  } catch (error) {
    throw new Error(`Unable to read properties file "${absolutePath}".`, {
      cause: error,
    });
  }

  const properties = new Map<string, string>();

  for (const [index, rawLine] of contents.split(/\r?\n/).entries()) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('!')) {
      continue;
    }

    const match = line.match(/^([^:=\s]+)\s*(?:[=:]|\s)\s*(.*)$/);
    if (!match) {
      throw new Error(
        `Invalid properties entry at ${absolutePath}:${index + 1}. Expected key=value.`,
      );
    }

    properties.set(match[1], match[2].trim());
  }

  return properties;
}

export function getRequiredProperty(
  properties: Properties,
  key: string,
  environmentValue?: string,
): string {
  const value = environmentValue ?? properties.get(key);
  if (value === undefined || value.trim() === '') {
    throw new Error(`Required property "${key}" is not configured.`);
  }
  return value.trim();
}

export function getBooleanProperty(
  properties: Properties,
  key: string,
  defaultValue: boolean,
): boolean {
  const value = properties.get(key);
  if (value === undefined) {
    return defaultValue;
  }

  if (value.toLowerCase() === 'true') return true;
  if (value.toLowerCase() === 'false') return false;
  throw new Error(`Property "${key}" must be "true" or "false".`);
}

export function getNumberProperty(
  properties: Properties,
  key: string,
  defaultValue: number,
  minimum = 0,
): number {
  const value = properties.get(key);
  if (value === undefined) {
    return defaultValue;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < minimum) {
    throw new Error(
      `Property "${key}" must be an integer greater than or equal to ${minimum}.`,
    );
  }
  return parsed;
}
