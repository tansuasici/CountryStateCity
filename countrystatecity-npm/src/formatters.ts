import { dump as dumpYaml } from 'js-yaml';
import { Country, State, City, DataFormat, FormatOptions } from './types.js';

export class DataFormatter {
  static toCSV<T extends Record<string, any>>(data: T[], options: FormatOptions = {}): string {
    const { delimiter = ',', headers = true } = options;

    if (!data || data.length === 0) return '';

    const allKeys = new Set<string>();
    data.forEach((item) => {
      Object.keys(item).forEach((key) => {
        if (typeof item[key] !== 'object' || item[key] === null) {
          allKeys.add(key);
        }
      });
    });

    const keys = Array.from(allKeys);
    const lines: string[] = [];

    if (headers) {
      lines.push(keys.join(delimiter));
    }

    data.forEach((item) => {
      const values = keys.map((key) => {
        const value = item[key];

        if (value === null || value === undefined) return '';

        if (typeof value === 'string') {
          if (value.includes(delimiter) || value.includes('"') || value.includes('\n')) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }

        return String(value);
      });

      lines.push(values.join(delimiter));
    });

    return lines.join('\n');
  }

  static toXML<T extends Record<string, any>>(
    data: T[],
    rootName: string,
    itemName: string,
    options: FormatOptions = {}
  ): string {
    const { pretty = true } = options;
    // Writes the same markup xml-js produced in compact mode (2-space indent when pretty), so
    // the output is unchanged without the runtime dependency.
    const newline = pretty ? '\n' : '';
    const itemIndent = pretty ? '  ' : '';
    const fieldIndent = pretty ? '    ' : '';

    const items = data.map((item) => {
      const fields: string[] = [];
      for (const key of Object.keys(item)) {
        const value = item[key];
        if (value === null || value === undefined) continue;
        const text = escapeXmlText(
          typeof value === 'object' ? JSON.stringify(value) : String(value)
        );
        fields.push(
          `${newline}${fieldIndent}${text === '' ? `<${key}/>` : `<${key}>${text}</${key}>`}`
        );
      }
      return fields.length === 0
        ? `${newline}${itemIndent}<${itemName}/>`
        : `${newline}${itemIndent}<${itemName}>${fields.join('')}${newline}${itemIndent}</${itemName}>`;
    });

    return `<${rootName}>${items.join('')}${newline}</${rootName}>`;
  }

  static toYAML<T>(data: T[], options: FormatOptions = {}): string {
    const { pretty = true } = options;

    return dumpYaml(data, {
      indent: pretty ? 2 : 1,
      lineWidth: -1,
      noRefs: true,
      sortKeys: false,
    });
  }

  static format<T extends Record<string, any>>(
    data: T[],
    format: DataFormat,
    metadata?: {
      rootName?: string;
      itemName?: string;
    },
    options: FormatOptions = {}
  ): string {
    switch (format) {
      case 'json':
        return options.pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);

      case 'csv':
        return this.toCSV(data, options);

      case 'xml':
        return this.toXML(
          data,
          metadata?.rootName || 'data',
          metadata?.itemName || 'item',
          options
        );

      case 'yaml':
        return this.toYAML(data, options);

      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }
}

function escapeXmlText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
