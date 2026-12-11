export interface WebNDEFRecord {
  readonly recordType: string;
  readonly mediaType?: string;
  readonly id?: string;
  readonly data?: DataView;
  readonly encoding?: string;
  readonly lang?: string;
  toRecords?: () => WebNDEFRecord[];
}

export interface WebNDEFMessage {
  readonly records: ReadonlyArray<WebNDEFRecord>;
}

export interface WebNDEFReadingEvent extends Event {
  readonly serialNumber: string;
  readonly message: WebNDEFMessage;
}

export interface WebNDEFRecordInit {
  recordType: string;
  mediaType?: string;
  id?: string;
  encoding?: string;
  lang?: string;
  data?: BufferSource | string | WebNDEFMessageInit;
}

export interface WebNDEFMessageInit {
  records: WebNDEFRecordInit[];
}

export interface WebNDEFScanOptions {
  signal?: AbortSignal;
}

export interface WebNDEFWriteOptions {
  overwrite?: boolean;
  signal?: AbortSignal;
}

export interface WebNDEFMakeReadOnlyOptions {
  signal?: AbortSignal;
}

export interface WebNDEFReader extends EventTarget {
  onreading: ((event: WebNDEFReadingEvent) => void) | null;
  onreadingerror: ((event: Event) => void) | null;
  scan(options?: WebNDEFScanOptions): Promise<void>;
  write(
    message: string | BufferSource | WebNDEFMessageInit,
    options?: WebNDEFWriteOptions
  ): Promise<void>;
  makeReadOnly(options?: WebNDEFMakeReadOnlyOptions): Promise<void>;
}

export type WebNDEFReaderConstructor = new () => WebNDEFReader;

export function getNDEFReaderConstructor(): WebNDEFReaderConstructor | null {
  if (typeof window === "undefined") return null;
  const ctor = (window as unknown as { NDEFReader?: WebNDEFReaderConstructor })
    .NDEFReader;
  return typeof ctor === "function" ? ctor : null;
}

export interface DecodedNDEFRecord {
  index: number;
  recordType: string;
  mediaType?: string;
  id?: string;
  encoding?: string;
  lang?: string;
  byteLength: number;
  hex: string;
  hexDump: string;
  text?: string;
  prettyJson?: string;
  safeUrl?: string;
  nestedRecords?: DecodedNDEFRecord[];
  decodeNote?: string;
}

export interface NfcUidInfo {
  normalized: string;
  byteLength: number;
  uidClass: string;
  manufacturer?: string;
  manufacturerCode?: string;
  chipHint: string;
  isRandom?: boolean;
}

export interface ScannedTag {
  id: string;
  timestamp: string;
  serialNumber: string;
  uidInfo: NfcUidInfo | null;
  records: DecodedNDEFRecord[];
  totalBytes: number;
  simulated?: boolean;
  label?: string;
}

export type DraftRecordKind =
  | "text"
  | "url"
  | "mime"
  | "external"
  | "smart-poster"
  | "empty";

export interface DraftRecord {
  uid: string;
  kind: DraftRecordKind;
  recordId: string;
  // text
  text: string;
  lang: string;
  encoding: "utf-8" | "utf-16";
  // url & smart-poster
  url: string;
  title: string;
  // mime
  mediaType: string;
  mimePayload: string;
  // external
  externalType: string;
  externalFormat: "utf8" | "hex";
  externalPayload: string;
}

export function createDraftRecord(
  kind: DraftRecordKind,
  overrides: Partial<DraftRecord> = {}
): DraftRecord {
  const uid = `rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    uid,
    kind,
    recordId: "",
    text: kind === "text" ? "Hello from Web NFC!" : "",
    lang: "en",
    encoding: "utf-8",
    url:
      kind === "url" || kind === "smart-poster"
        ? "https://www.estebandalelr.co/tools/webNfc"
        : "",
    title: kind === "smart-poster" ? "WebNFC Tester" : "",
    mediaType: kind === "mime" ? "application/json" : "text/plain",
    mimePayload:
      kind === "mime"
        ? JSON.stringify({ tool: "webNfc", ok: true }, null, 2)
        : "",
    externalType: kind === "external" ? "estebandalelr.co:demo" : "",
    externalFormat: "utf8",
    externalPayload: kind === "external" ? "ping:1" : "",
    ...overrides,
  };
}

export function dataViewToBytes(data?: DataView): Uint8Array {
  if (!data) return new Uint8Array(0);
  return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
}

export function bytesToHex(bytes: Uint8Array): string {
  if (bytes.length === 0) return "";
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i++) {
    parts.push(bytes[i].toString(16).toUpperCase().padStart(2, "0"));
  }
  return parts.join(" ");
}

export function formatHexDump(bytes: Uint8Array): string {
  if (bytes.length === 0) return "(empty — 0 bytes)";
  const lines: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 16) {
    const slice = bytes.subarray(offset, offset + 16);
    const addr = offset.toString(16).toUpperCase().padStart(4, "0");
    const hexCols: string[] = [];
    let ascii = "";
    for (let i = 0; i < 16; i++) {
      if (i < slice.length) {
        const b = slice[i];
        hexCols.push(b.toString(16).toUpperCase().padStart(2, "0"));
        ascii += b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : ".";
      } else {
        hexCols.push("  ");
      }
    }
    const leftHex = hexCols.slice(0, 8).join(" ");
    const rightHex = hexCols.slice(8, 16).join(" ");
    lines.push(`${addr}: ${leftHex}  ${rightHex}  |${ascii}|`);
  }
  return lines.join("\n");
}

export function parseHexString(input: string): {
  bytes: Uint8Array | null;
  error?: string;
} {
  const cleaned = input.replace(/0x/gi, "").replace(/[\s,:-]+/g, "");
  if (cleaned.length === 0) {
    return { bytes: new Uint8Array(0) };
  }
  if (/[^0-9a-f]/i.test(cleaned)) {
    return {
      bytes: null,
      error: "Hex payload contains non-hex characters (expected 0-9, A-F).",
    };
  }
  if (cleaned.length % 2 !== 0) {
    return {
      bytes: null,
      error: "Hex payload must have an even number of hex digits.",
    };
  }
  const out = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16);
  }
  return { bytes: out };
}

function getSafeClickableUrl(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return parsed.href;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function decodeTextSafe(bytes: Uint8Array, encoding?: string): string {
  try {
    return new TextDecoder(encoding || "utf-8").decode(bytes);
  } catch {
    return new TextDecoder("utf-8").decode(bytes);
  }
}

function looksMostlyPrintable(str: string): boolean {
  if (!str) return false;
  let printable = 0;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (
      code === 9 ||
      code === 10 ||
      code === 13 ||
      (code >= 32 && code <= 126) ||
      code >= 160
    ) {
      printable++;
    }
  }
  return printable / str.length >= 0.85;
}

export function decodeNDEFRecord(
  record: WebNDEFRecord,
  index: number,
  depth = 0
): DecodedNDEFRecord {
  const bytes = dataViewToBytes(record.data);
  const hex = bytesToHex(bytes);
  const hexDump = formatHexDump(bytes);

  const decoded: DecodedNDEFRecord = {
    index,
    recordType: record.recordType,
    mediaType: record.mediaType || undefined,
    id: record.id || undefined,
    encoding: record.encoding || undefined,
    lang: record.lang || undefined,
    byteLength: bytes.length,
    hex,
    hexDump,
  };

  if (record.recordType === "empty") {
    decoded.decodeNote = "Empty NDEF record (no payload).";
    return decoded;
  }

  if (record.recordType === "text") {
    decoded.text = decodeTextSafe(bytes, record.encoding);
    return decoded;
  }

  if (
    record.recordType === "url" ||
    record.recordType === "absolute-url"
  ) {
    const urlText = decodeTextSafe(bytes, "utf-8");
    decoded.text = urlText;
    decoded.safeUrl = getSafeClickableUrl(urlText);
    return decoded;
  }

  if (record.recordType === "smart-poster") {
    if (depth < 5 && typeof record.toRecords === "function") {
      try {
        const children = record.toRecords();
        decoded.nestedRecords = children.map((child, idx) =>
          decodeNDEFRecord(child, idx, depth + 1)
        );
        decoded.decodeNote = `Smart Poster containing ${children.length} nested record${
          children.length === 1 ? "" : "s"
        }.`;
      } catch {
        decoded.decodeNote =
          "Could not unpack nested Smart Poster records; inspect raw hex below.";
      }
    }
    return decoded;
  }

  if (record.recordType === "mime") {
    const mt = (record.mediaType || "").toLowerCase();
    const isJson = mt === "application/json" || mt.endsWith("+json");
    const isTextLike =
      isJson ||
      mt.startsWith("text/") ||
      mt === "application/xml" ||
      mt === "application/javascript" ||
      mt === "application/x-www-form-urlencoded";

    if (isTextLike) {
      const str = decodeTextSafe(bytes, "utf-8");
      decoded.text = str;
      if (isJson) {
        try {
          decoded.prettyJson = JSON.stringify(JSON.parse(str), null, 2);
        } catch {
          decoded.decodeNote = "MIME type is JSON, but payload is not valid JSON.";
        }
      }
    } else if (bytes.length > 0) {
      const preview = decodeTextSafe(bytes, "utf-8");
      if (looksMostlyPrintable(preview)) {
        decoded.text = preview;
      }
      decoded.decodeNote = `Binary MIME payload (${record.mediaType || "unknown type"}).`;
    }
    return decoded;
  }

  // External type (contains ':'), local type (starts with ':'), or 'unknown'
  if (bytes.length > 0) {
    const preview = decodeTextSafe(bytes, "utf-8");
    if (looksMostlyPrintable(preview)) {
      decoded.text = preview;
      try {
        const parsed = JSON.parse(preview);
        if (parsed && typeof parsed === "object") {
          decoded.prettyJson = JSON.stringify(parsed, null, 2);
        }
      } catch {
        // Not JSON; keep plain UTF-8 preview
      }
    } else {
      decoded.decodeNote = "Binary payload — view hex dump below.";
    }
  }

  if (
    depth < 5 &&
    record.recordType.includes(":") &&
    typeof record.toRecords === "function"
  ) {
    try {
      const children = record.toRecords();
      if (children.length > 0) {
        decoded.nestedRecords = children.map((child, idx) =>
          decodeNDEFRecord(child, idx, depth + 1)
        );
      }
    } catch {
      // External/local record payload is not an embedded NDEF message; normal.
    }
  }

  return decoded;
}

const ISO7816_MANUFACTURERS: Record<number, string> = {
  0x01: "Motorola",
  0x02: "STMicroelectronics",
  0x03: "Hitachi",
  0x04: "NXP Semiconductors",
  0x05: "Infineon Technologies",
  0x06: "Cylink",
  0x07: "Texas Instruments",
  0x08: "Fujitsu",
  0x09: "Matsushita",
  0x0a: "NEC",
  0x0b: "Oki Electric",
  0x0c: "Toshiba",
  0x0d: "Mitsubishi Electric",
  0x0e: "Samsung Electronics",
  0x0f: "Hynix",
  0x10: "LG Semiconductors",
  0x16: "EM Microelectronic",
  0x1d: "Hitachi",
  0x2b: "Maxim Integrated",
  0x2e: "Sony",
  0x37: "Melexis",
  0x44: "Gentag",
  0x50: "Broadcom",
  0x57: "Fudan Microelectronics",
};

export function parseNfcUid(serialNumber: string): NfcUidInfo | null {
  const trimmed = (serialNumber || "").trim();
  if (!trimmed) return null;
  const cleaned = trimmed.replace(/0x/gi, "").replace(/[:\-\s]+/g, "");
  if (!cleaned || cleaned.length % 2 !== 0 || /[^0-9a-f]/i.test(cleaned)) {
    return null;
  }

  const bytes: number[] = [];
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes.push(parseInt(cleaned.slice(i, i + 2), 16));
  }
  const normalized = bytes
    .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
    .join(":");

  const byteLength = bytes.length;

  if (byteLength === 4) {
    const isRandom = bytes[0] === 0x08;
    return {
      normalized,
      byteLength,
      uidClass: "4-byte single-size UID",
      isRandom,
      chipHint: isRandom
        ? "ISO 14443-A random UID (often smartphone HCE or secure element)"
        : "ISO 14443-A (commonly MIFARE Classic or access/transit card/fob)",
    };
  }

  if (byteLength === 7) {
    const mfgByte = bytes[0];
    const manufacturer = ISO7816_MANUFACTURERS[mfgByte];
    const manufacturerCode = `0x${mfgByte
      .toString(16)
      .toUpperCase()
      .padStart(2, "0")}`;
    return {
      normalized,
      byteLength,
      uidClass: "7-byte double-size UID",
      manufacturer,
      manufacturerCode,
      chipHint:
        mfgByte === 0x04
          ? "ISO 14443-A (likely NTAG21x, MIFARE Ultralight, or DESFire)"
          : "ISO 14443-A double-size UID (NFC Forum Type 2/4)",
    };
  }

  if (byteLength === 8 && bytes[0] === 0xe0) {
    const mfgByte = bytes[1];
    const manufacturer = ISO7816_MANUFACTURERS[mfgByte];
    const manufacturerCode = `0x${mfgByte
      .toString(16)
      .toUpperCase()
      .padStart(2, "0")}`;
    return {
      normalized,
      byteLength,
      uidClass: "8-byte ISO 15693 UID",
      manufacturer,
      manufacturerCode,
      chipHint: "ISO 15693 / NFC-V (vicinity tag, e.g. ICODE SLIX / ST25TV)",
    };
  }

  if (byteLength === 10) {
    const mfgByte = bytes[0];
    const manufacturer = ISO7816_MANUFACTURERS[mfgByte];
    const manufacturerCode = `0x${mfgByte
      .toString(16)
      .toUpperCase()
      .padStart(2, "0")}`;
    return {
      normalized,
      byteLength,
      uidClass: "10-byte triple-size UID",
      manufacturer,
      manufacturerCode,
      chipHint: "ISO 14443-A triple-size UID",
    };
  }

  return {
    normalized,
    byteLength,
    uidClass: `${byteLength}-byte UID`,
    chipHint: "NFC tag identifier",
  };
}

export function decodeNDEFMessage(
  serialNumber: string,
  message: WebNDEFMessage,
  opts?: { simulated?: boolean; label?: string }
): ScannedTag {
  const records = Array.from(message.records || []).map((rec, idx) =>
    decodeNDEFRecord(rec, idx, 0)
  );
  const totalBytes = records.reduce((sum, r) => sum + r.byteLength, 0);
  const uidInfo = parseNfcUid(serialNumber);
  return {
    id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    serialNumber: uidInfo?.normalized || serialNumber || "(unavailable)",
    uidInfo,
    records,
    totalBytes,
    simulated: opts?.simulated,
    label: opts?.label,
  };
}

export interface BuildMessageResult {
  message: WebNDEFMessageInit | null;
  previewJson: string;
  estimatedNdefBytes: number;
  error?: string;
}

function estimateSingleRecordNdefBytes(
  typeLen: number,
  idLen: number,
  payloadLen: number
): number {
  // Header byte (1) + type length (1) + payload length (1 for SR <= 255 else 4) + optional id len (1)
  const payloadLenField = payloadLen <= 255 ? 1 : 4;
  const idLenField = idLen > 0 ? 1 : 0;
  return 2 + payloadLenField + idLenField + typeLen + idLen + payloadLen;
}

export function buildNDEFMessageFromDrafts(
  drafts: DraftRecord[]
): BuildMessageResult {
  if (drafts.length === 0) {
    return {
      message: null,
      previewJson: "{}",
      estimatedNdefBytes: 0,
      error: "Add at least one NDEF record before writing.",
    };
  }

  const encoder = new TextEncoder();
  const records: WebNDEFRecordInit[] = [];
  const previewRecords: Array<Record<string, unknown>> = [];
  let estimatedNdefBytes = 0;

  for (let i = 0; i < drafts.length; i++) {
    const d = drafts[i];
    const label = `Record #${i + 1}`;
    const trimmedId = d.recordId.trim();
    const idLen = trimmedId ? encoder.encode(trimmedId).length : 0;

    if (d.kind === "empty") {
      records.push({ recordType: "empty" });
      previewRecords.push({ recordType: "empty" });
      estimatedNdefBytes += estimateSingleRecordNdefBytes(0, 0, 0);
      continue;
    }

    if (d.kind === "text") {
      const lang = d.lang.trim() || "en";
      const rec: WebNDEFRecordInit = {
        recordType: "text",
        data: d.text,
        lang,
        encoding: d.encoding,
      };
      if (trimmedId) rec.id = trimmedId;
      records.push(rec);
      previewRecords.push({ ...rec });

      const textBytes =
        d.encoding === "utf-16"
          ? d.text.length * 2
          : encoder.encode(d.text).length;
      const langBytes = encoder.encode(lang).length;
      // NDEF Text record payload = 1 status byte + lang + text
      estimatedNdefBytes += estimateSingleRecordNdefBytes(
        1,
        idLen,
        1 + langBytes + textBytes
      );
      continue;
    }

    if (d.kind === "url") {
      const url = d.url.trim();
      if (!url) {
        return {
          message: null,
          previewJson: "{}",
          estimatedNdefBytes: 0,
          error: `${label}: URL cannot be empty.`,
        };
      }
      const rec: WebNDEFRecordInit = {
        recordType: "url",
        data: url,
      };
      if (trimmedId) rec.id = trimmedId;
      records.push(rec);
      previewRecords.push({ ...rec });

      const urlBytes = encoder.encode(url).length;
      // NDEF URI record payload = 1 prefix code byte + URI (minus prefix savings)
      estimatedNdefBytes += estimateSingleRecordNdefBytes(
        1,
        idLen,
        Math.max(1, urlBytes)
      );
      continue;
    }

    if (d.kind === "mime") {
      const mediaType = d.mediaType.trim();
      if (!mediaType || !mediaType.includes("/")) {
        return {
          message: null,
          previewJson: "{}",
          estimatedNdefBytes: 0,
          error: `${label}: Enter a valid MIME type (for example application/json or text/plain).`,
        };
      }
      const payloadBytes = encoder.encode(d.mimePayload);
      const rec: WebNDEFRecordInit = {
        recordType: "mime",
        mediaType,
        data: payloadBytes,
      };
      if (trimmedId) rec.id = trimmedId;
      records.push(rec);
      previewRecords.push({
        recordType: "mime",
        mediaType,
        ...(trimmedId ? { id: trimmedId } : {}),
        data: `<Uint8Array (${payloadBytes.length} bytes)>`,
      });

      estimatedNdefBytes += estimateSingleRecordNdefBytes(
        encoder.encode(mediaType).length,
        idLen,
        payloadBytes.length
      );
      continue;
    }

    if (d.kind === "external") {
      const extType = d.externalType.trim();
      if (!extType || !extType.includes(":") || extType.startsWith(":") || extType.endsWith(":")) {
        return {
          message: null,
          previewJson: "{}",
          estimatedNdefBytes: 0,
          error: `${label}: External record type must use domain:type format (for example estebandalelr.co:demo).`,
        };
      }
      let payloadBytes: Uint8Array;
      if (d.externalFormat === "hex") {
        const parsed = parseHexString(d.externalPayload);
        if (!parsed.bytes) {
          return {
            message: null,
            previewJson: "{}",
            estimatedNdefBytes: 0,
            error: `${label}: ${parsed.error}`,
          };
        }
        payloadBytes = parsed.bytes;
      } else {
        payloadBytes = encoder.encode(d.externalPayload);
      }

      const rec: WebNDEFRecordInit = {
        recordType: extType,
        data: payloadBytes,
      };
      if (trimmedId) rec.id = trimmedId;
      records.push(rec);
      previewRecords.push({
        recordType: extType,
        ...(trimmedId ? { id: trimmedId } : {}),
        data: `<Uint8Array (${payloadBytes.length} bytes)>`,
      });

      estimatedNdefBytes += estimateSingleRecordNdefBytes(
        encoder.encode(extType).length,
        idLen,
        payloadBytes.length
      );
      continue;
    }

    if (d.kind === "smart-poster") {
      const url = d.url.trim();
      if (!url) {
        return {
          message: null,
          previewJson: "{}",
          estimatedNdefBytes: 0,
          error: `${label}: Smart Poster requires a URL.`,
        };
      }
      const nested: WebNDEFRecordInit[] = [{ recordType: "url", data: url }];
      let innerBytes = estimateSingleRecordNdefBytes(
        1,
        0,
        Math.max(1, encoder.encode(url).length)
      );
      if (d.title.trim()) {
        const lang = d.lang.trim() || "en";
        nested.push({
          recordType: "text",
          data: d.title.trim(),
          lang,
        });
        innerBytes += estimateSingleRecordNdefBytes(
          1,
          0,
          1 + encoder.encode(lang).length + encoder.encode(d.title.trim()).length
        );
      }
      const rec: WebNDEFRecordInit = {
        recordType: "smart-poster",
        data: { records: nested },
      };
      if (trimmedId) rec.id = trimmedId;
      records.push(rec);
      previewRecords.push({
        recordType: "smart-poster",
        ...(trimmedId ? { id: trimmedId } : {}),
        data: { records: nested },
      });

      estimatedNdefBytes += estimateSingleRecordNdefBytes(2, idLen, innerBytes);
      continue;
    }
  }

  return {
    message: { records },
    previewJson: JSON.stringify({ records: previewRecords }, null, 2),
    estimatedNdefBytes,
  };
}

export function explainNfcError(err: unknown): {
  name: string;
  message: string;
  hint: string;
} {
  const name =
    err && typeof err === "object" && "name" in err
      ? String((err as { name: unknown }).name)
      : "Error";
  const message =
    err && typeof err === "object" && "message" in err
      ? String((err as { message: unknown }).message)
      : String(err);

  switch (name) {
    case "NotAllowedError":
      return {
        name,
        message,
        hint: "NFC permission was denied or the action was not triggered directly from a user tap/click.",
      };
    case "NotSupportedError":
      return {
        name,
        message,
        hint: "NFC hardware is missing or disabled in Android settings, or this tag does not support NDEF / locking.",
      };
    case "NotReadableError":
      return {
        name,
        message,
        hint: "Could not read or write the tag. Hold the tag flat against the phone's NFC antenna and try again.",
      };
    case "NetworkError":
      return {
        name,
        message,
        hint: "Communication with the NFC tag was interrupted. Keep the tag still until the operation finishes.",
      };
    case "InvalidStateError":
      return {
        name,
        message,
        hint: "NFC is unavailable in the current tab state (make sure this page is visible and in the foreground).",
      };
    case "AbortError":
      return {
        name,
        message,
        hint: "Operation was cancelled.",
      };
    case "SecurityError":
      return {
        name,
        message,
        hint: "Web NFC requires HTTPS (or localhost) inside a top-level browser tab.",
      };
    case "TypeError":
      return {
        name,
        message,
        hint: "One of the NDEF record fields or payload formats is invalid for Web NFC.",
      };
    default:
      return {
        name,
        message,
        hint: "Check that NFC is enabled on your Android device and try holding the tag steady.",
      };
  }
}

export interface SimulatedTagSample {
  id: string;
  name: string;
  summary: string;
  build: () => { serialNumber: string; message: WebNDEFMessage; label: string };
}

function makeDataView(bytes: Uint8Array): DataView {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function makeTextRecord(text: string, lang = "en", id?: string): WebNDEFRecord {
  const bytes = new TextEncoder().encode(text);
  return {
    recordType: "text",
    encoding: "utf-8",
    lang,
    id,
    data: makeDataView(bytes),
  };
}

function makeUrlRecord(url: string, id?: string): WebNDEFRecord {
  const bytes = new TextEncoder().encode(url);
  return {
    recordType: "url",
    id,
    data: makeDataView(bytes),
  };
}

function makeMimeRecord(
  mediaType: string,
  payload: string | Uint8Array,
  id?: string
): WebNDEFRecord {
  const bytes =
    typeof payload === "string" ? new TextEncoder().encode(payload) : payload;
  return {
    recordType: "mime",
    mediaType,
    id,
    data: makeDataView(bytes),
  };
}

export const SIMULATED_TAGS: SimulatedTagSample[] = [
  {
    id: "text-url",
    name: "Text + URL Tag",
    summary: "2 records (text + https URL)",
    build: () => ({
      serialNumber: "04:A2:3F:19:C8:5E:80",
      label: "Simulated: Text + URL",
      message: {
        records: [
          makeTextRecord("Welcome to Esteban's WebNFC Tester!", "en", "msg-1"),
          makeUrlRecord("https://www.estebandalelr.co/tools/webNfc"),
        ],
      },
    }),
  },
  {
    id: "json-mime",
    name: "JSON Sensor Tag",
    summary: "application/json MIME record",
    build: () => ({
      serialNumber: "04:7B:E1:2A:44:10:81",
      label: "Simulated: JSON MIME",
      message: {
        records: [
          makeMimeRecord(
            "application/json",
            JSON.stringify({
              device: "cell-pack-04",
              voltageV: 3.68,
              tempC: 24.5,
              calibrated: true,
            }),
            "sensor-v1"
          ),
        ],
      },
    }),
  },
  {
    id: "smart-poster",
    name: "Smart Poster",
    summary: "Nested URL + title records",
    build: () => {
      const nested: WebNDEFRecord[] = [
        makeUrlRecord("https://www.estebandalelr.co/tools"),
        makeTextRecord("Esteban's Browser Tools", "en"),
      ];
      return {
        serialNumber: "04:91:08:D3:77:2C:80",
        label: "Simulated: Smart Poster",
        message: {
          records: [
            {
              recordType: "smart-poster",
              data: makeDataView(new Uint8Array([0x91, 0x01, 0x1e, 0x55, 0x04])),
              toRecords: () => nested,
            },
          ],
        },
      };
    },
  },
  {
    id: "vcard",
    name: "Contact vCard",
    summary: "text/vcard MIME record",
    build: () => ({
      serialNumber: "04:55:BC:09:FE:12:80",
      label: "Simulated: Contact vCard",
      message: {
        records: [
          makeMimeRecord(
            "text/vcard",
            [
              "BEGIN:VCARD",
              "VERSION:3.0",
              "FN:Esteban Dalel R",
              "URL:https://www.estebandalelr.co",
              "END:VCARD",
            ].join("\n")
          ),
        ],
      },
    }),
  },
  {
    id: "external-binary",
    name: "External + Binary",
    summary: "Custom domain:type + raw bytes",
    build: () => {
      const rawBytes = new Uint8Array([
        0xde, 0xad, 0xbe, 0xef, 0x00, 0x01, 0x02, 0x03, 0x4e, 0x46, 0x43, 0x21,
      ]);
      return {
        serialNumber: "04:10:FF:88:3A:9B:80",
        label: "Simulated: External Binary",
        message: {
          records: [
            {
              recordType: "estebandalelr.co:raw-frame",
              id: "frame-01",
              data: makeDataView(rawBytes),
            },
            {
              recordType: "empty",
            },
          ],
        },
      };
    },
  },
];

export const TAG_CAPACITIES = [
  { name: "Ultralight", bytes: 48 },
  { name: "NTAG213", bytes: 144 },
  { name: "NTAG215", bytes: 504 },
  { name: "NTAG216", bytes: 888 },
];
