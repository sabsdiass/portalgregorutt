import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

const SETTINGS_ID = 'catalog-currency';
const BDE_CSV_URL = 'https://www.bde.es/webbe/es/estadisticas/compartido/datos/csv/tc_1_1.csv';
const BDE_BRL_SERIES = 'DTCCBCEBRLEUR.B';
const FALLBACK_BRL_TO_EUR_RATE = 0.16;
const VALID_MODES = ['AUTO_BDE', 'MANUAL_EUR', 'BRL'] as const;
type CurrencyMode = typeof VALID_MODES[number];

@Injectable()
export class CurrencySettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings() {
    const settings = await this.ensureSettings();
    if (settings.mode === 'AUTO_BDE' && !settings.autoBrlToEurRate) {
      try {
        return this.refreshFromBancoDeEspana();
      } catch {
        return this.toResponse(settings);
      }
    }
    return this.toResponse(settings);
  }

  async update(data: { mode?: string; manualBrlToEurRate?: number | null }) {
    const settings = await this.ensureSettings();
    const mode = data.mode ?? settings.mode;
    if (!VALID_MODES.includes(mode as CurrencyMode)) {
      throw new BadRequestException(`Invalid currency mode: ${mode}`);
    }
    if (mode === 'MANUAL_EUR' && (!data.manualBrlToEurRate || data.manualBrlToEurRate <= 0)) {
      throw new BadRequestException('Manual exchange rate must be greater than zero');
    }

    const updated = await this.prisma.currencySettings.update({
      where: { id: SETTINGS_ID },
      data: {
        mode: mode as CurrencyMode,
        manualBrlToEurRate: data.manualBrlToEurRate === undefined ? undefined : data.manualBrlToEurRate,
      },
    });
    return this.toResponse(updated);
  }

  async refreshFromBancoDeEspana() {
    const response = await fetch(BDE_CSV_URL);
    if (!response.ok) {
      throw new BadRequestException('Banco de España exchange rate source is unavailable');
    }

    const csv = Buffer.from(await response.arrayBuffer()).toString('latin1');
    const latest = parseLatestBrlRate(csv);
    const updated = await this.prisma.currencySettings.update({
      where: { id: SETTINGS_ID },
      data: {
        autoBrlToEurRate: latest.brlToEurRate,
        sourceName: 'Banco de España - Cambios oficiales del euro del BCE',
        sourceDate: latest.sourceDate,
        sourceUrl: BDE_CSV_URL,
        fetchedAt: new Date(),
      },
    });
    return this.toResponse(updated);
  }

  private async ensureSettings() {
    return this.prisma.currencySettings.upsert({
      where: { id: SETTINGS_ID },
      update: {},
      create: {
        id: SETTINGS_ID,
        mode: 'AUTO_BDE',
        manualBrlToEurRate: FALLBACK_BRL_TO_EUR_RATE,
        sourceName: 'Banco de España - Cambios oficiales del euro del BCE',
        sourceUrl: BDE_CSV_URL,
      },
    });
  }

  private toResponse(settings: {
    mode: string;
    manualBrlToEurRate: number | null;
    autoBrlToEurRate: number | null;
    sourceName: string | null;
    sourceDate: string | null;
    sourceUrl: string | null;
    fetchedAt: Date | null;
    updatedAt: Date;
  }) {
    const displayCurrency = settings.mode === 'BRL' ? 'BRL' : 'EUR';
    const brlToEurRate =
      settings.mode === 'MANUAL_EUR'
        ? settings.manualBrlToEurRate
        : settings.autoBrlToEurRate ?? settings.manualBrlToEurRate ?? FALLBACK_BRL_TO_EUR_RATE;

    return {
      mode: settings.mode,
      displayCurrency,
      brlToEurRate,
      sourceName: settings.sourceName,
      sourceDate: settings.sourceDate,
      sourceUrl: settings.sourceUrl,
      fetchedAt: settings.fetchedAt,
      updatedAt: settings.updatedAt,
    };
  }
}

function parseLatestBrlRate(csv: string) {
  const rows = csv.split(/\r?\n/).map(parseCsvRow).filter((row) => row.length > 1);
  const header = rows[0] ?? [];
  const brlIndex = header.indexOf(BDE_BRL_SERIES);
  if (brlIndex < 0) throw new BadRequestException('BRL/EUR series was not found in Banco de España CSV');

  for (let index = rows.length - 1; index >= 0; index -= 1) {
    const row = rows[index];
    if (!row) continue;
    const rawValue = row[brlIndex];
    if (!rawValue || rawValue === '_') continue;
    const brlPerEur = Number(rawValue.replace(',', '.'));
    if (Number.isFinite(brlPerEur) && brlPerEur > 0) {
      return { brlToEurRate: 1 / brlPerEur, sourceDate: row[0] };
    }
  }

  throw new BadRequestException('No usable BRL/EUR rate was found in Banco de España CSV');
}

function parseCsvRow(line: string) {
  const values: string[] = [];
  let current = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === '"' && next === '"') {
      current += '"';
      index += 1;
      continue;
    }
    if (char === '"') {
      quoted = !quoted;
      continue;
    }
    if (char === ',' && !quoted) {
      values.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }

  values.push(current.trim());
  return values;
}
