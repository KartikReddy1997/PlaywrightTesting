import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type CsvRecord = Record<string, string>;

export function readCsv<T extends object = CsvRecord>(
  filePath: string,
): T[] {
  const absolutePath = resolve(process.cwd(), filePath);
  let contents: string;

  try {
    contents = readFileSync(absolutePath, 'utf8');
  } catch (error) {
    throw new Error(`Unable to read CSV file "${absolutePath}".`, {
      cause: error,
    });
  }

  return parseCsv<T>(contents);
}

export function parseCsv<T extends object = CsvRecord>(
  contents: string,
): T[] {
  const records: string[][] = [];
  let record: string[] = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < contents.length; index += 1) {
    const character = contents[index];

    if (character === '"') {
      if (quoted && contents[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === ',' && !quoted) {
      record.push(value);
      value = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && contents[index + 1] === '\n') {
        index += 1;
      }
      record.push(value);
      if (record.some((field) => field.trim() !== '')) {
        records.push(record);
      }
      record = [];
      value = '';
    } else {
      value += character;
    }
  }

  if (quoted) {
    throw new Error('Invalid CSV data: an escaped quoted field was not closed.');
  }

  if (value.length > 0 || record.length > 0) {
    record.push(value);
    if (record.some((field) => field.trim() !== '')) {
      records.push(record);
    }
  }

  if (records.length === 0) {
    return [];
  }

  const headers = records[0].map((header) => header.trim());
  if (headers.some((header) => header.length === 0)) {
    throw new Error('Invalid CSV data: column headers cannot be empty.');
  }
  if (new Set(headers).size !== headers.length) {
    throw new Error('Invalid CSV data: column headers must be unique.');
  }

  return records.slice(1).map((fields, rowIndex) => {
    if (fields.length !== headers.length) {
      throw new Error(
        `Invalid CSV data: row ${rowIndex + 2} has ${fields.length} fields; expected ${headers.length}.`,
      );
    }

    return Object.fromEntries(
      headers.map((header, index) => [header, fields[index]]),
    ) as T;
  });
}
