"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildNDEFMessageFromDrafts,
  createDraftRecord,
  DecodedNDEFRecord,
  decodeNDEFMessage,
  DraftRecord,
  DraftRecordKind,
  explainNfcError,
  getNDEFReaderConstructor,
  ScannedTag,
  SIMULATED_TAGS,
  TAG_CAPACITIES,
  WebNDEFMessage,
  WebNDEFReadingEvent,
  WebNDEFRecord,
} from "./ndef";

type ActiveTab = "read" | "write" | "lock";
type LogLevel = "info" | "success" | "warn" | "error";

interface LogEntry {
  id: string;
  time: string;
  level: LogLevel;
  title: string;
  detail?: string;
}

interface EnvStatus {
  checked: boolean;
  hasNDEFReader: boolean;
  isSecureContext: boolean;
  isTopLevel: boolean;
  permission: string;
  visibility: string;
  userAgentHint: string;
}

const MIME_PRESETS = [
  "application/json",
  "text/plain",
  "text/vcard",
  "application/octet-stream",
];

function formatTime(date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function recordTypeBadgeColor(recordType: string): string {
  switch (recordType) {
    case "text":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "url":
    case "absolute-url":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "mime":
      return "bg-violet-100 text-violet-800 border-violet-200";
    case "smart-poster":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "empty":
      return "bg-gray-100 text-gray-600 border-gray-200";
    default:
      return "bg-indigo-100 text-indigo-800 border-indigo-200";
  }
}

function RecordCard({
  record,
  depth = 0,
  onCopy,
}: {
  record: DecodedNDEFRecord;
  depth?: number;
  onCopy: (text: string, label: string) => void;
}) {
  const [showHex, setShowHex] = useState(
    !record.text && !record.nestedRecords && record.byteLength > 0
  );

  const copyablePayload = record.prettyJson || record.text || "";

  return (
    <div
      className={`rounded-xl border border-gray-200 bg-gray-50/70 p-4 ${
        depth > 0 ? "mt-3 border-indigo-200 bg-white" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-gray-500">
            #{record.index + 1}
          </span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${recordTypeBadgeColor(
              record.recordType
            )}`}
          >
            {record.recordType}
          </span>
          {record.mediaType && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono bg-white border border-gray-200 text-gray-700">
              {record.mediaType}
            </span>
          )}
          {record.lang && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-white border border-gray-200 text-gray-600">
              lang: {record.lang}
            </span>
          )}
          {record.encoding && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-white border border-gray-200 text-gray-600">
              {record.encoding}
            </span>
          )}
          {record.id && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono bg-white border border-gray-200 text-gray-600">
              id: {record.id}
            </span>
          )}
        </div>
        <span className="text-xs font-mono text-gray-500 tabular-nums">
          {record.byteLength} B
        </span>
      </div>

      {record.safeUrl && (
        <div className="mb-3 rounded-lg bg-sky-50 border border-sky-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <a
            href={record.safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-sky-700 hover:text-sky-900 underline break-all"
          >
            {record.safeUrl}
          </a>
          <span className="text-[11px] font-medium text-sky-600">
            Opens in new tab
          </span>
        </div>
      )}

      {record.prettyJson ? (
        <pre className="rounded-lg bg-gray-900 text-emerald-300 p-3 text-xs font-mono overflow-x-auto leading-relaxed">
          {record.prettyJson}
        </pre>
      ) : record.text !== undefined && !record.safeUrl ? (
        <div className="rounded-lg bg-white border border-gray-200 p-3 text-sm text-gray-800 whitespace-pre-wrap break-words font-mono">
          {record.text || <span className="text-gray-400 italic">(empty string)</span>}
        </div>
      ) : null}

      {record.decodeNote && (
        <p className="mt-2 text-xs text-gray-500 italic">{record.decodeNote}</p>
      )}

      {record.nestedRecords && record.nestedRecords.length > 0 && (
        <div className="mt-3 pl-3 border-l-2 border-amber-300">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
            Nested NDEF Records
          </p>
          {record.nestedRecords.map((nested) => (
            <RecordCard
              key={`${depth}-${record.index}-${nested.index}`}
              record={nested}
              depth={depth + 1}
              onCopy={onCopy}
            />
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {copyablePayload && (
          <button
            type="button"
            onClick={() => onCopy(copyablePayload, "payload")}
            className="px-2.5 py-1 rounded-md text-xs font-medium bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Copy payload
          </button>
        )}
        {record.byteLength > 0 && (
          <>
            <button
              type="button"
              onClick={() => setShowHex((v) => !v)}
              className="px-2.5 py-1 rounded-md text-xs font-medium bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 transition-colors"
            >
              {showHex ? "Hide hex dump" : "Show hex dump"}
            </button>
            <button
              type="button"
              onClick={() => onCopy(record.hex, "hex bytes")}
              className="px-2.5 py-1 rounded-md text-xs font-medium bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Copy hex
            </button>
          </>
        )}
      </div>

      {showHex && record.byteLength > 0 && (
        <pre className="mt-3 rounded-lg bg-slate-900 text-slate-200 p-3 text-xs font-mono overflow-x-auto leading-relaxed">
          {record.hexDump}
        </pre>
      )}
    </div>
  );
}

function previewDraftAsTag(drafts: DraftRecord[]): ScannedTag | null {
  const built = buildNDEFMessageFromDrafts(drafts);
  if (!built.message) return null;
  const encoder = new TextEncoder();

  const toMockRecords = (
    inits: NonNullable<typeof built.message>["records"]
  ): WebNDEFRecord[] =>
    inits.map((init) => {
      if (init.recordType === "empty") {
        return { recordType: "empty" };
      }
      if (
        init.recordType === "smart-poster" &&
        init.data &&
        typeof init.data === "object" &&
        "records" in init.data
      ) {
        const children = toMockRecords(init.data.records);
        return {
          recordType: "smart-poster",
          id: init.id,
          data: new DataView(new Uint8Array(0).buffer),
          toRecords: () => children,
        };
      }
      let bytes: Uint8Array;
      if (typeof init.data === "string") {
        if (init.recordType === "text" && init.encoding === "utf-16") {
          const buf = new ArrayBuffer(init.data.length * 2);
          const view = new DataView(buf);
          for (let i = 0; i < init.data.length; i++) {
            view.setUint16(i * 2, init.data.charCodeAt(i), true);
          }
          bytes = new Uint8Array(buf);
        } else {
          bytes = encoder.encode(init.data);
        }
      } else if (init.data instanceof Uint8Array) {
        bytes = init.data;
      } else if (init.data && ArrayBuffer.isView(init.data)) {
        bytes = new Uint8Array(
          init.data.buffer,
          init.data.byteOffset,
          init.data.byteLength
        );
      } else if (init.data instanceof ArrayBuffer) {
        bytes = new Uint8Array(init.data);
      } else {
        bytes = new Uint8Array(0);
      }

      return {
        recordType: init.recordType,
        mediaType: init.mediaType,
        id: init.id,
        encoding: init.encoding,
        lang: init.lang,
        data: new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength),
      };
    });

  const mockMessage: WebNDEFMessage = {
    records: toMockRecords(built.message.records),
  };

  return decodeNDEFMessage("PREVIEW (unsaved draft)", mockMessage, {
    simulated: true,
    label: "Draft Decode Preview",
  });
}

export default function WebNfcTesterPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("read");

  // Environment diagnostics
  const [env, setEnv] = useState<EnvStatus>({
    checked: false,
    hasNDEFReader: false,
    isSecureContext: false,
    isTopLevel: true,
    permission: "checking",
    visibility: "visible",
    userAgentHint: "",
  });
  const [envDetailsOpen, setEnvDetailsOpen] = useState(false);
  const [showSimulate, setShowSimulate] = useState(false);

  // Scanning state
  const [isScanning, setIsScanning] = useState(false);
  const [history, setHistory] = useState<ScannedTag[]>([]);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);
  const scanAbortRef = useRef<AbortController | null>(null);

  // Write state
  const [drafts, setDrafts] = useState<DraftRecord[]>(() => [
    createDraftRecord("url", {
      url: "https://www.estebandalelr.co/tools/webNfc",
    }),
  ]);
  const [overwrite, setOverwrite] = useState(true);
  const [showWritePreview, setShowWritePreview] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const writeAbortRef = useRef<AbortController | null>(null);

  // Lock (makeReadOnly) state
  const [confirmLock, setConfirmLock] = useState(false);
  const [isLocking, setIsLocking] = useState(false);
  const lockAbortRef = useRef<AbortController | null>(null);

  // Feedback toast & event log
  const [toast, setToast] = useState<{
    level: LogLevel;
    text: string;
  } | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = useCallback((level: LogLevel, title: string, detail?: string) => {
    const entry: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: formatTime(),
      level,
      title,
      detail,
    };
    setLogs((prev) => [entry, ...prev].slice(0, 100));
  }, []);

  const showToast = useCallback((level: LogLevel, text: string) => {
    setToast({ level, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Detect Web NFC environment & permissions on mount
  useEffect(() => {
    const hasNDEFReader = Boolean(getNDEFReaderConstructor());
    const isSecureContext = Boolean(window.isSecureContext);
    let isTopLevel = true;
    try {
      isTopLevel = window.self === window.top;
    } catch {
      isTopLevel = false;
    }

    const ua = navigator.userAgent || "";
    let userAgentHint = "Desktop / Other";
    if (/Android/i.test(ua)) {
      userAgentHint = /Chrome/i.test(ua)
        ? "Android (Chromium)"
        : "Android (Non-Chromium)";
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      userAgentHint = "iOS / iPadOS (Web NFC not supported by WebKit)";
    }

    setEnv({
      checked: true,
      hasNDEFReader,
      isSecureContext,
      isTopLevel,
      permission: hasNDEFReader ? "unknown" : "unavailable",
      visibility: document.visibilityState,
      userAgentHint,
    });

    let permStatus: PermissionStatus | null = null;
    const onPermChange = () => {
      if (permStatus) {
        setEnv((prev) => ({ ...prev, permission: permStatus!.state }));
      }
    };

    if (navigator.permissions && typeof navigator.permissions.query === "function") {
      navigator.permissions
        .query({ name: "nfc" as PermissionName })
        .then((status) => {
          permStatus = status;
          setEnv((prev) => ({ ...prev, permission: status.state }));
          status.addEventListener("change", onPermChange);
        })
        .catch(() => {
          setEnv((prev) => ({ ...prev, permission: "unavailable" }));
        });
    }

    const onVisibility = () => {
      setEnv((prev) => ({ ...prev, visibility: document.visibilityState }));
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (permStatus) {
        permStatus.removeEventListener("change", onPermChange);
      }
      scanAbortRef.current?.abort();
      writeAbortRef.current?.abort();
      lockAbortRef.current?.abort();
    };
  }, []);

  const selectedTag = useMemo(() => {
    if (history.length === 0) return null;
    return history.find((item) => item.id === selectedTagId) || history[0];
  }, [history, selectedTagId]);

  const builtWrite = useMemo(() => buildNDEFMessageFromDrafts(drafts), [drafts]);

  const copyText = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast("success", `Copied ${label} to clipboard.`);
      } catch {
        showToast("error", `Could not copy ${label} to clipboard.`);
      }
    },
    [showToast]
  );

  // Start / Stop Scan
  const stopScan = useCallback(() => {
    if (scanAbortRef.current) {
      scanAbortRef.current.abort();
      scanAbortRef.current = null;
    }
    setIsScanning(false);
    addLog("info", "NFC scan stopped");
  }, [addLog]);

  const startScan = useCallback(async () => {
    const NDEFReaderCtor = getNDEFReaderConstructor();
    if (!NDEFReaderCtor) {
      const msg = "NDEFReader is not available in this browser.";
      addLog("error", "Web NFC unsupported", msg);
      showToast("error", msg);
      return;
    }

    // Abort any previous scan
    if (scanAbortRef.current) {
      scanAbortRef.current.abort();
    }

    const controller = new AbortController();
    scanAbortRef.current = controller;

    try {
      const ndef = new NDEFReaderCtor();
      addLog("info", "Requesting NFC scan...", "Hold a tag near the back of your device.");
      await ndef.scan({ signal: controller.signal });

      setIsScanning(true);
      addLog("success", "NFC scanner active", "Listening for NDEF tags.");
      showToast("info", "Scanning — hold an NFC tag near your device.");

      ndef.onreading = (event: WebNDEFReadingEvent) => {
        const tag = decodeNDEFMessage(event.serialNumber, event.message);
        setHistory((prev) => [tag, ...prev].slice(0, 50));
        setSelectedTagId(tag.id);
        const uidSummary = tag.uidInfo
          ? [
              tag.uidInfo.uidClass,
              tag.uidInfo.manufacturer,
            ]
              .filter(Boolean)
              .join(" · ")
          : "";
        addLog(
          "success",
          `Tag read (${tag.records.length} record${tag.records.length === 1 ? "" : "s"}, ${tag.totalBytes} B)`,
          `UID: ${tag.serialNumber}${uidSummary ? ` (${uidSummary})` : ""}`
        );
        showToast(
          "success",
          `Read ${tag.serialNumber}${uidSummary ? ` · ${uidSummary}` : ""}`
        );
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          navigator.vibrate(45);
        }
      };

      ndef.onreadingerror = () => {
        addLog(
          "warn",
          "Tag detected, but NDEF read failed",
          "The tag may be blank, non-NDEF (e.g. MIFARE Classic), or moved away too quickly."
        );
        showToast("warn", "Could not read NDEF data from that tag.");
      };

      controller.signal.addEventListener("abort", () => {
        setIsScanning(false);
      });
    } catch (err) {
      setIsScanning(false);
      scanAbortRef.current = null;
      const explained = explainNfcError(err);
      if (explained.name !== "AbortError") {
        addLog("error", `Scan failed (${explained.name})`, `${explained.message} — ${explained.hint}`);
        showToast("error", `${explained.name}: ${explained.hint}`);
      }
    }
  }, [addLog, showToast]);

  // Simulate tag read
  const simulateTag = useCallback(
    (sampleId: string) => {
      const sample = SIMULATED_TAGS.find((s) => s.id === sampleId);
      if (!sample) return;
      const { serialNumber, message, label } = sample.build();
      const tag = decodeNDEFMessage(serialNumber, message, {
        simulated: true,
        label,
      });
      setHistory((prev) => [tag, ...prev].slice(0, 50));
      setSelectedTagId(tag.id);
      setActiveTab("read");
      addLog(
        "info",
        `Simulated tag loaded: ${sample.name}`,
        `Serial: ${tag.serialNumber} • ${tag.records.length} record(s), ${tag.totalBytes} B`
      );
      showToast("info", `Loaded simulated tag: ${sample.name}`);
    },
    [addLog, showToast]
  );

  // Write tag
  const cancelWrite = useCallback(() => {
    if (writeAbortRef.current) {
      writeAbortRef.current.abort();
      writeAbortRef.current = null;
    }
    setIsWriting(false);
    addLog("info", "NFC write cancelled");
  }, [addLog]);

  const handleWrite = useCallback(async () => {
    if (!builtWrite.message) {
      showToast("error", builtWrite.error || "Invalid NDEF message.");
      return;
    }

    const NDEFReaderCtor = getNDEFReaderConstructor();
    if (!NDEFReaderCtor) {
      const msg = "Web NFC writing requires Chrome for Android (HTTPS).";
      addLog("error", "Write unavailable", msg);
      showToast("error", msg);
      return;
    }

    if (writeAbortRef.current) {
      writeAbortRef.current.abort();
    }
    const controller = new AbortController();
    writeAbortRef.current = controller;
    setIsWriting(true);

    addLog(
      "info",
      `Write armed (${builtWrite.message.records.length} record${
        builtWrite.message.records.length === 1 ? "" : "s"
      }, ~${builtWrite.estimatedNdefBytes} B, overwrite=${overwrite})`,
      "Tap an NFC tag against your device to write."
    );

    try {
      const ndef = new NDEFReaderCtor();
      await ndef.write(builtWrite.message, {
        overwrite,
        signal: controller.signal,
      });
      setIsWriting(false);
      writeAbortRef.current = null;
      addLog(
        "success",
        "NDEF message written to tag",
        `${builtWrite.message.records.length} record(s), ~${builtWrite.estimatedNdefBytes} B.`
      );
      showToast("success", "Successfully wrote NDEF message to tag!");
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate([40, 40, 80]);
      }
    } catch (err) {
      setIsWriting(false);
      writeAbortRef.current = null;
      const explained = explainNfcError(err);
      if (explained.name === "AbortError") {
        addLog("info", "Write aborted");
      } else {
        addLog(
          "error",
          `Write failed (${explained.name})`,
          `${explained.message} — ${explained.hint}`
        );
        showToast("error", `${explained.name}: ${explained.hint}`);
      }
    }
  }, [addLog, builtWrite, overwrite, showToast]);

  const handleTestDecodeDraft = useCallback(() => {
    const tag = previewDraftAsTag(drafts);
    if (!tag) {
      showToast("error", builtWrite.error || "Fix validation errors first.");
      return;
    }
    setHistory((prev) => [tag, ...prev].slice(0, 50));
    setSelectedTagId(tag.id);
    setActiveTab("read");
    addLog(
      "info",
      "Previewed draft NDEF message in inspector",
      `${tag.records.length} record(s), ${tag.totalBytes} B payload.`
    );
    showToast("info", "Draft decoded in Read & Inspect tab.");
  }, [addLog, builtWrite.error, drafts, showToast]);

  // Make Read-Only
  const cancelLock = useCallback(() => {
    if (lockAbortRef.current) {
      lockAbortRef.current.abort();
      lockAbortRef.current = null;
    }
    setIsLocking(false);
    addLog("info", "Make Read-Only cancelled");
  }, [addLog]);

  const handleMakeReadOnly = useCallback(async () => {
    if (!confirmLock) return;
    const NDEFReaderCtor = getNDEFReaderConstructor();
    if (!NDEFReaderCtor) {
      const msg = "Web NFC is not supported in this browser.";
      addLog("error", "Make Read-Only unavailable", msg);
      showToast("error", msg);
      return;
    }

    if (lockAbortRef.current) {
      lockAbortRef.current.abort();
    }
    const controller = new AbortController();
    lockAbortRef.current = controller;
    setIsLocking(true);

    addLog(
      "warn",
      "Make Read-Only armed",
      "Tap the NFC tag you want to permanently lock."
    );

    try {
      const ndef = new NDEFReaderCtor();
      await ndef.makeReadOnly({ signal: controller.signal });
      setIsLocking(false);
      setConfirmLock(false);
      lockAbortRef.current = null;
      addLog("success", "Tag permanently locked as read-only");
      showToast("success", "NFC tag is now permanently read-only.");
    } catch (err) {
      setIsLocking(false);
      lockAbortRef.current = null;
      const explained = explainNfcError(err);
      if (explained.name === "AbortError") {
        addLog("info", "Make Read-Only aborted");
      } else {
        addLog(
          "error",
          `Make Read-Only failed (${explained.name})`,
          `${explained.message} — ${explained.hint}`
        );
        showToast("error", `${explained.name}: ${explained.hint}`);
      }
    }
  }, [addLog, confirmLock, showToast]);

  // Draft helpers
  const updateDraft = (uid: string, patch: Partial<DraftRecord>) => {
    setDrafts((prev) =>
      prev.map((d) => (d.uid === uid ? { ...d, ...patch } : d))
    );
  };

  const addDraft = (kind: DraftRecordKind) => {
    setDrafts((prev) => [...prev, createDraftRecord(kind)]);
  };

  const removeDraft = (uid: string) => {
    setDrafts((prev) => prev.filter((d) => d.uid !== uid));
  };

  const moveDraft = (index: number, delta: -1 | 1) => {
    setDrafts((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const applyWritePreset = (preset: "url" | "text" | "json" | "vcard" | "poster") => {
    if (preset === "url") {
      setDrafts([
        createDraftRecord("url", {
          url: "https://www.estebandalelr.co/tools/webNfc",
        }),
      ]);
    } else if (preset === "text") {
      setDrafts([
        createDraftRecord("text", {
          text: "Hello from WebNFC Tester!",
          lang: "en",
        }),
      ]);
    } else if (preset === "json") {
      setDrafts([
        createDraftRecord("mime", {
          mediaType: "application/json",
          mimePayload: JSON.stringify(
            { app: "webnfc-tester", timestamp: new Date().toISOString() },
            null,
            2
          ),
        }),
      ]);
    } else if (preset === "vcard") {
      setDrafts([
        createDraftRecord("mime", {
          mediaType: "text/vcard",
          mimePayload: [
            "BEGIN:VCARD",
            "VERSION:3.0",
            "FN:Jane Doe",
            "EMAIL:jane@example.com",
            "URL:https://example.com",
            "END:VCARD",
          ].join("\n"),
        }),
      ]);
    } else if (preset === "poster") {
      setDrafts([
        createDraftRecord("smart-poster", {
          url: "https://www.estebandalelr.co/tools",
          title: "Esteban's Tools",
          lang: "en",
        }),
      ]);
    }
  };

  const exportHistoryJson = () => {
    if (history.length === 0) return;
    const blob = new Blob([JSON.stringify(history, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `webnfc-scans-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const canUseHardwareNfc =
    env.checked && env.hasNDEFReader && env.isSecureContext && env.isTopLevel;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-cyan-50 to-indigo-50 px-3 py-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Top Navigation + Compact Header */}
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-cyan-700 transition-colors"
          >
            <span aria-hidden="true">←</span> All Tools
          </Link>
          {env.checked && canUseHardwareNfc && (
            <button
              type="button"
              onClick={() => setEnvDetailsOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>
                Web NFC Ready
                {env.permission === "granted" ? " · Granted" : ""}
              </span>
              <span aria-hidden="true" className="opacity-70">
                {envDetailsOpen ? "▴" : "▾"}
              </span>
            </button>
          )}
        </div>

        {/* Header */}
        <div className="text-center mb-4 sm:mb-6">
          <h1 className="text-3xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-indigo-600 mb-1 sm:mb-2">
            WebNFC Tester
          </h1>
          <p className="text-gray-600 text-sm sm:text-lg max-w-2xl mx-auto">
            Read, inspect, write, and lock NDEF NFC tags directly from your
            browser.
          </p>
        </div>

        {/* Toast Banner */}
        {toast && (
          <div
            role="status"
            className={`mb-4 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium shadow-md border flex items-center justify-between gap-3 ${
              toast.level === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : toast.level === "error"
                ? "bg-rose-50 border-rose-200 text-rose-900"
                : toast.level === "warn"
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-sky-50 border-sky-200 text-sky-900"
            }`}
          >
            <span className="break-words">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs opacity-70 hover:opacity-100 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Environment Diagnostics Card (collapsed to header pill when Web NFC is ready) */}
        {(!canUseHardwareNfc || envDetailsOpen) && (
          <div className="bg-white rounded-2xl shadow-md p-4 sm:p-5 mb-4 sm:mb-6 border border-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Browser &amp; Environment Check
              </h2>
              {env.checked && (
                <span className="text-xs text-gray-500">{env.userAgentHint}</span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2">
                <div className="text-[11px] text-gray-500">NDEFReader API</div>
                <div
                  className={`text-sm font-semibold mt-0.5 ${
                    !env.checked
                      ? "text-gray-400"
                      : env.hasNDEFReader
                      ? "text-emerald-700"
                      : "text-rose-600"
                  }`}
                >
                  {!env.checked
                    ? "Checking..."
                    : env.hasNDEFReader
                    ? "Supported"
                    : "Not Supported"}
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2">
                <div className="text-[11px] text-gray-500">Secure Context</div>
                <div
                  className={`text-sm font-semibold mt-0.5 ${
                    !env.checked
                      ? "text-gray-400"
                      : env.isSecureContext
                      ? "text-emerald-700"
                      : "text-rose-600"
                  }`}
                >
                  {!env.checked
                    ? "Checking..."
                    : env.isSecureContext
                    ? "HTTPS / Localhost"
                    : "Insecure HTTP"}
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2">
                <div className="text-[11px] text-gray-500">Top-Level Frame</div>
                <div
                  className={`text-sm font-semibold mt-0.5 ${
                    !env.checked
                      ? "text-gray-400"
                      : env.isTopLevel
                      ? "text-emerald-700"
                      : "text-amber-600"
                  }`}
                >
                  {!env.checked
                    ? "Checking..."
                    : env.isTopLevel
                    ? "Yes"
                    : "Embedded Iframe"}
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2">
                <div className="text-[11px] text-gray-500">NFC Permission</div>
                <div className="text-sm font-semibold mt-0.5 text-gray-800 capitalize">
                  {env.permission}
                </div>
              </div>
            </div>

            {env.checked && !canUseHardwareNfc && (
              <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs sm:text-sm text-amber-900">
                <strong>Hardware Web NFC is unavailable here.</strong>{" "}
                {!env.hasNDEFReader ? (
                  <>
                    The Web NFC API is currently supported in{" "}
                    <strong>Chrome for Android (89+)</strong>, Edge, Opera, and
                    Samsung Internet on Android over HTTPS — not on desktop
                    browsers or iOS Safari. You can still test decoding and
                    payload building using the <strong>Simulate Tag</strong>{" "}
                    buttons below.
                  </>
                ) : !env.isSecureContext ? (
                  <>
                    Web NFC requires a secure context (<strong>HTTPS</strong> or{" "}
                    <code>localhost</code>).
                  </>
                ) : (
                  <>
                    Web NFC only runs in a top-level browser tab (not inside an
                    iframe).
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Mode Tabs */}
        <div className="flex rounded-2xl bg-white p-1.5 shadow-md mb-4 sm:mb-6 border border-gray-100">
          {(
            [
              { id: "read", label: "Read & Inspect" },
              { id: "write", label: "Write Tag" },
              { id: "lock", label: "Make Read-Only" },
            ] as Array<{ id: ActiveTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 px-2.5 sm:py-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: READ & INSPECT */}
        {activeTab === "read" && (
          <div className="space-y-4 sm:space-y-6">
            {/* Compact Scanner Controls */}
            <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base sm:text-xl font-bold text-gray-800">
                      NFC Tag Scanner
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500">
                      {isScanning
                        ? "Hold a tag steady near your phone's NFC antenna."
                        : "Tap Start Scanning, then hold a tag to your device."}
                    </p>
                  </div>
                  {isScanning && (
                    <span className="relative flex h-3.5 w-3.5 shrink-0 sm:hidden">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-600" />
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  {!isScanning ? (
                    <button
                      type="button"
                      onClick={startScan}
                      disabled={!canUseHardwareNfc}
                      className="w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-xl font-semibold text-sm sm:text-base text-white bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-700 hover:to-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md transition-all"
                    >
                      Start Scanning
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopScan}
                      className="w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-xl font-semibold text-sm sm:text-base text-white bg-rose-600 hover:bg-rose-700 shadow-md transition-all inline-flex items-center justify-center gap-2"
                    >
                      <span className="relative hidden sm:flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
                      </span>
                      <span>Stop Scanning</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Simulated Tags Bar (expanded automatically when hardware NFC is unavailable, toggleable when ready) */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                    Simulate a Tag Read
                  </span>
                  {canUseHardwareNfc && (
                    <button
                      type="button"
                      onClick={() => setShowSimulate((v) => !v)}
                      className="text-xs font-medium text-cyan-700 hover:text-cyan-900"
                    >
                      {showSimulate ? "Hide samples ▴" : "Show samples ▾"}
                    </button>
                  )}
                </div>
                {(!canUseHardwareNfc || showSimulate) && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SIMULATED_TAGS.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => simulateTag(sample.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 hover:bg-cyan-50 hover:text-cyan-800 hover:border-cyan-200 border border-transparent text-gray-700 transition-colors"
                        title={sample.summary}
                      >
                        {sample.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Inspector + History Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Tag Inspector */}
              <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
                  <h2 className="text-base sm:text-lg font-bold text-gray-800">
                    Tag Inspector
                  </h2>
                  {selectedTag && (
                    <span className="text-xs text-gray-500 font-mono">
                      {new Date(selectedTag.timestamp).toLocaleTimeString()}
                    </span>
                  )}
                </div>

                {!selectedTag ? (
                  <div className="rounded-xl border-2 border-dashed border-gray-200 p-6 sm:p-10 text-center">
                    <p className="text-gray-600 font-medium mb-1">
                      No tag scanned yet
                    </p>
                    <p className="text-xs sm:text-sm text-gray-400">
                      {canUseHardwareNfc
                        ? "Tap Start Scanning above and hold an NFC tag against the back of your phone."
                        : "Click one of the Simulate a Tag Read samples above to inspect NDEF records."}
                    </p>
                  </div>
                ) : (
                  <div>
                    {/* Tag Metadata + Decoded UID Info */}
                    <div className="rounded-xl bg-gradient-to-r from-slate-50 to-cyan-50/50 border border-gray-200 p-3.5 sm:p-4 mb-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Serial Number (UID)
                          </span>
                          {selectedTag.simulated && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                              {selectedTag.label || "Simulated"}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(selectedTag.serialNumber, "serial number")
                          }
                          className="text-xs font-medium text-cyan-700 hover:text-cyan-900"
                        >
                          Copy UID
                        </button>
                      </div>
                      <p className="font-mono text-base sm:text-lg font-bold text-gray-900 break-all">
                        {selectedTag.serialNumber}
                      </p>

                      {selectedTag.uidInfo && (
                        <div className="mt-2 space-y-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-cyan-100/80 text-cyan-900 border border-cyan-200">
                              {selectedTag.uidInfo.uidClass}
                            </span>
                            {selectedTag.uidInfo.manufacturer && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-100/80 text-indigo-900 border border-indigo-200">
                                {selectedTag.uidInfo.manufacturer} ({selectedTag.uidInfo.manufacturerCode})
                              </span>
                            )}
                            {selectedTag.uidInfo.isRandom && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200">
                                Random UID (0x08)
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600">
                            {selectedTag.uidInfo.chipHint}
                          </p>
                        </div>
                      )}

                      <div className="mt-2.5 pt-2 border-t border-gray-200/70 flex flex-wrap gap-4 text-xs text-gray-600">
                        <span>
                          Records:{" "}
                          <strong className="text-gray-900">
                            {selectedTag.records.length}
                          </strong>
                        </span>
                        <span>
                          Payload size:{" "}
                          <strong className="text-gray-900 tabular-nums">
                            {selectedTag.totalBytes} bytes
                          </strong>
                        </span>
                      </div>
                    </div>

                    {/* Records List */}
                    {selectedTag.records.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">
                        This tag contains an NDEF message with 0 records.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {selectedTag.records.map((rec) => (
                          <RecordCard
                            key={`${selectedTag.id}-${rec.index}`}
                            record={rec}
                            onCopy={copyText}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Scan History */}
              <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-6 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="text-lg font-bold text-gray-800">
                    Scan History ({history.length})
                  </h2>
                  {history.length > 0 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={exportHistoryJson}
                        className="text-xs font-medium text-cyan-700 hover:text-cyan-900"
                      >
                        Export JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHistory([]);
                          setSelectedTagId(null);
                        }}
                        className="text-xs font-medium text-gray-500 hover:text-rose-600"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                {history.length === 0 ? (
                  <p className="text-sm text-gray-400">
                    Scanned tags appear here during your session.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    {history.map((item) => {
                      const active = selectedTag?.id === item.id;
                      const firstText =
                        item.records[0]?.text ||
                        item.records[0]?.recordType ||
                        "Empty tag";
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedTagId(item.id)}
                          className={`w-full text-left rounded-xl p-3 border transition-all ${
                            active
                              ? "border-cyan-400 bg-cyan-50/70 shadow-sm"
                              : "border-gray-100 bg-gray-50 hover:bg-gray-100"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-gray-800 truncate">
                              {item.serialNumber}
                            </span>
                            <span className="text-[11px] text-gray-400 shrink-0 tabular-nums">
                              {new Date(item.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                                hour12: false,
                              })}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 truncate mt-1">
                            {firstText}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 text-[11px] text-gray-500">
                            <span>
                              {item.records.length} rec
                              {item.records.length === 1 ? "" : "s"}
                            </span>
                            <span>•</span>
                            <span className="tabular-nums">
                              {item.totalBytes} B
                            </span>
                            {item.simulated && (
                              <span className="ml-auto px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                                Sim
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WRITE TAG */}
        {activeTab === "write" && (
          <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Write NDEF Message
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Compose one or more NDEF records, check estimated tag fit, and
                  tap a writable NFC tag.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="text-xs text-gray-400 self-center mr-1">
                  Presets:
                </span>
                {(
                  [
                    { id: "url", label: "URL" },
                    { id: "text", label: "Text" },
                    { id: "json", label: "JSON" },
                    { id: "vcard", label: "vCard" },
                    { id: "poster", label: "Smart Poster" },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyWritePreset(p.id)}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 hover:bg-cyan-50 hover:text-cyan-800 text-gray-700 transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Draft Records List */}
            <div className="space-y-4">
              {drafts.map((draft, idx) => (
                <div
                  key={draft.uid}
                  className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-500">
                        Record #{idx + 1}
                      </span>
                      <select
                        value={draft.kind}
                        onChange={(e) => {
                          const nextKind = e.target.value as DraftRecordKind;
                          const fresh = createDraftRecord(nextKind);
                          updateDraft(draft.uid, {
                            ...fresh,
                            uid: draft.uid,
                            recordId: draft.recordId,
                          });
                        }}
                        className="rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-xs font-semibold text-gray-800 focus:border-cyan-500 focus:outline-none"
                      >
                        <option value="text">Text (text)</option>
                        <option value="url">URL (url)</option>
                        <option value="mime">MIME (mime)</option>
                        <option value="external">External (domain:type)</option>
                        <option value="smart-poster">Smart Poster</option>
                        <option value="empty">Empty (empty)</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveDraft(idx, -1)}
                        disabled={idx === 0}
                        className="px-2 py-1 rounded bg-white border border-gray-200 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDraft(idx, 1)}
                        disabled={idx === drafts.length - 1}
                        className="px-2 py-1 rounded bg-white border border-gray-200 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                        title="Move down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDraft(draft.uid)}
                        className="px-2.5 py-1 rounded bg-white border border-rose-200 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Record-specific fields */}
                  {draft.kind === "text" && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Text payload
                        </label>
                        <textarea
                          value={draft.text}
                          onChange={(e) =>
                            updateDraft(draft.uid, { text: e.target.value })
                          }
                          rows={3}
                          placeholder="Enter plain text..."
                          className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Language (BCP 47)
                          </label>
                          <input
                            type="text"
                            value={draft.lang}
                            onChange={(e) =>
                              updateDraft(draft.uid, { lang: e.target.value })
                            }
                            placeholder="en"
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Encoding
                          </label>
                          <select
                            value={draft.encoding}
                            onChange={(e) =>
                              updateDraft(draft.uid, {
                                encoding: e.target.value as "utf-8" | "utf-16",
                              })
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                          >
                            <option value="utf-8">utf-8</option>
                            <option value="utf-16">utf-16</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Record ID (optional)
                          </label>
                          <input
                            type="text"
                            value={draft.recordId}
                            onChange={(e) =>
                              updateDraft(draft.uid, {
                                recordId: e.target.value,
                              })
                            }
                            placeholder="e.g. msg-1"
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {draft.kind === "url" && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          URL
                        </label>
                        <input
                          type="url"
                          value={draft.url}
                          onChange={(e) =>
                            updateDraft(draft.uid, { url: e.target.value })
                          }
                          placeholder="https://example.com"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-mono focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Record ID (optional)
                        </label>
                        <input
                          type="text"
                          value={draft.recordId}
                          onChange={(e) =>
                            updateDraft(draft.uid, { recordId: e.target.value })
                          }
                          placeholder="optional"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {draft.kind === "mime" && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Media Type
                          </label>
                          <input
                            type="text"
                            value={draft.mediaType}
                            onChange={(e) =>
                              updateDraft(draft.uid, {
                                mediaType: e.target.value,
                              })
                            }
                            placeholder="application/json"
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-mono focus:border-cyan-500 focus:outline-none"
                          />
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {MIME_PRESETS.map((mt) => (
                              <button
                                key={mt}
                                type="button"
                                onClick={() =>
                                  updateDraft(draft.uid, { mediaType: mt })
                                }
                                className="px-2 py-0.5 rounded text-[11px] bg-white border border-gray-200 text-gray-600 hover:border-cyan-300 hover:text-cyan-700"
                              >
                                {mt}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Record ID (optional)
                          </label>
                          <input
                            type="text"
                            value={draft.recordId}
                            onChange={(e) =>
                              updateDraft(draft.uid, {
                                recordId: e.target.value,
                              })
                            }
                            placeholder="optional"
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Payload (UTF-8 encoded to Uint8Array for Web NFC)
                        </label>
                        <textarea
                          value={draft.mimePayload}
                          onChange={(e) =>
                            updateDraft(draft.uid, {
                              mimePayload: e.target.value,
                            })
                          }
                          rows={4}
                          placeholder='{"hello": "nfc"}'
                          className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm font-mono focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {draft.kind === "external" && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            External Type (domain:type)
                          </label>
                          <input
                            type="text"
                            value={draft.externalType}
                            onChange={(e) =>
                              updateDraft(draft.uid, {
                                externalType: e.target.value,
                              })
                            }
                            placeholder="estebandalelr.co:demo"
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-mono focus:border-cyan-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Payload Format
                          </label>
                          <select
                            value={draft.externalFormat}
                            onChange={(e) =>
                              updateDraft(draft.uid, {
                                externalFormat: e.target.value as
                                  | "utf8"
                                  | "hex",
                              })
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                          >
                            <option value="utf8">UTF-8 Text</option>
                            <option value="hex">Hex Bytes (e.g. DE AD BE EF)</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Payload
                        </label>
                        <textarea
                          value={draft.externalPayload}
                          onChange={(e) =>
                            updateDraft(draft.uid, {
                              externalPayload: e.target.value,
                            })
                          }
                          rows={3}
                          placeholder={
                            draft.externalFormat === "hex"
                              ? "DE AD BE EF 01 02"
                              : "Custom payload text..."
                          }
                          className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm font-mono focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {draft.kind === "smart-poster" && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Target URL
                        </label>
                        <input
                          type="url"
                          value={draft.url}
                          onChange={(e) =>
                            updateDraft(draft.uid, { url: e.target.value })
                          }
                          placeholder="https://example.com"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-mono focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Language
                        </label>
                        <input
                          type="text"
                          value={draft.lang}
                          onChange={(e) =>
                            updateDraft(draft.uid, { lang: e.target.value })
                          }
                          placeholder="en"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Title (optional nested text record)
                        </label>
                        <input
                          type="text"
                          value={draft.title}
                          onChange={(e) =>
                            updateDraft(draft.uid, { title: e.target.value })
                          }
                          placeholder="My Smart Poster Title"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {draft.kind === "empty" && (
                    <p className="text-xs text-gray-500">
                      Writes an empty NDEF record (useful for erasing/clearing
                      existing NDEF records on a tag).
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Add Record Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-gray-500 mr-1">
                + Add Record:
              </span>
              {(
                [
                  { kind: "text", label: "Text" },
                  { kind: "url", label: "URL" },
                  { kind: "mime", label: "MIME" },
                  { kind: "external", label: "External" },
                  { kind: "smart-poster", label: "Smart Poster" },
                  { kind: "empty", label: "Empty" },
                ] as Array<{ kind: DraftRecordKind; label: string }>
              ).map((btn) => (
                <button
                  key={btn.kind}
                  type="button"
                  onClick={() => addDraft(btn.kind)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:border-cyan-400 hover:text-cyan-700 transition-colors"
                >
                  + {btn.label}
                </button>
              ))}
            </div>

            {/* Size & Tag Capacity Fit */}
            <div className="rounded-xl bg-slate-50 border border-gray-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Estimated NDEF Size:{" "}
                  <strong className="text-gray-900 tabular-nums">
                    ~{builtWrite.estimatedNdefBytes} bytes
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShowWritePreview((v) => !v)}
                  className="text-xs font-medium text-cyan-700 hover:text-cyan-900"
                >
                  {showWritePreview ? "Hide payload JSON" : "View payload JSON"}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {TAG_CAPACITIES.map((cap) => {
                  const fits = builtWrite.estimatedNdefBytes <= cap.bytes;
                  return (
                    <span
                      key={cap.name}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${
                        fits
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                          : "bg-rose-50 border-rose-200 text-rose-700"
                      }`}
                    >
                      <span>{fits ? "✓" : "✕"}</span>
                      <span>
                        {cap.name} ({cap.bytes} B)
                      </span>
                    </span>
                  );
                })}
              </div>

              {showWritePreview && (
                <pre className="mt-3 rounded-lg bg-slate-900 text-cyan-200 p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                  {builtWrite.previewJson}
                </pre>
              )}
            </div>

            {builtWrite.error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
                {builtWrite.error}
              </div>
            )}

            {/* Write Options & Actions */}
            <div className="pt-2 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={overwrite}
                  onChange={(e) => setOverwrite(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                />
                <span>
                  Overwrite existing records (<code>overwrite: {String(overwrite)}</code>)
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleTestDecodeDraft}
                  disabled={!builtWrite.message}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:opacity-40 transition-colors"
                >
                  Preview Decode
                </button>
                {!isWriting ? (
                  <button
                    type="button"
                    onClick={handleWrite}
                    disabled={!canUseHardwareNfc || !builtWrite.message}
                    className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-700 hover:to-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md transition-all"
                  >
                    Write to NFC Tag
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={cancelWrite}
                    className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-md transition-all"
                  >
                    Cancel Write
                  </button>
                )}
              </div>
            </div>

            {isWriting && (
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 flex items-center gap-3">
                <span className="relative flex h-3.5 w-3.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-indigo-600" />
                </span>
                <div className="text-sm text-indigo-900">
                  <strong>Waiting for tag to write...</strong> Hold a writable
                  NFC tag steady against the back of your phone until confirmed.
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MAKE READ-ONLY */}
        {activeTab === "lock" && (
          <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Make Tag Permanently Read-Only
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Calls <code>NDEFReader.prototype.makeReadOnly()</code> to lock
                an NFC tag so its NDEF records can never be overwritten.
              </p>
            </div>

            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-900 space-y-1.5">
              <p className="font-bold">Warning: This action is irreversible.</p>
              <p>
                Once an NFC tag is locked read-only, its lock bits are
                permanently set in hardware. Neither this tool nor any other app
                can erase or rewrite the tag afterward.
              </p>
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl border border-gray-200 bg-gray-50 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={confirmLock}
                onChange={(e) => setConfirmLock(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
              />
              <span className="text-sm text-gray-700">
                I understand that locking an NFC tag is{" "}
                <strong>permanent</strong> and cannot be undone.
              </span>
            </label>

            <div className="flex items-center gap-3">
              {!isLocking ? (
                <button
                  type="button"
                  onClick={handleMakeReadOnly}
                  disabled={!canUseHardwareNfc || !confirmLock}
                  className="px-6 py-3 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md transition-all"
                >
                  Lock NFC Tag Read-Only
                </button>
              ) : (
                <button
                  type="button"
                  onClick={cancelLock}
                  className="px-6 py-3 rounded-xl text-sm font-semibold text-gray-800 bg-gray-200 hover:bg-gray-300 transition-all"
                >
                  Cancel Lock
                </button>
              )}
            </div>

            {isLocking && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-3">
                <span className="relative flex h-3.5 w-3.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-600" />
                </span>
                <div className="text-sm text-rose-900">
                  <strong>Waiting for tag to permanently lock...</strong> Tap
                  your NFC tag or click Cancel Lock.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Activity Console Log */}
        <div className="mt-6 bg-white rounded-2xl shadow-xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold text-gray-800">
              Event Log ({logs.length})
            </h2>
            {logs.length > 0 && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      logs
                        .map(
                          (l) =>
                            `[${l.time}] [${l.level.toUpperCase()}] ${l.title}${
                              l.detail ? ` — ${l.detail}` : ""
                            }`
                        )
                        .join("\n"),
                      "event log"
                    )
                  }
                  className="text-xs font-medium text-cyan-700 hover:text-cyan-900"
                >
                  Copy log
                </button>
                <button
                  type="button"
                  onClick={() => setLogs([])}
                  className="text-xs font-medium text-gray-500 hover:text-rose-600"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {logs.length === 0 ? (
            <p className="text-xs text-gray-400 font-mono">
              Ready. Start scanning, write a tag, or simulate a tag read to view
              Web NFC events here.
            </p>
          ) : (
            <div className="rounded-xl bg-slate-950 text-slate-200 p-3.5 max-h-64 overflow-y-auto font-mono text-xs space-y-2">
              {logs.map((entry) => (
                <div key={entry.id} className="leading-relaxed">
                  <span className="text-slate-500 mr-2">[{entry.time}]</span>
                  <span
                    className={`inline-block mr-2 font-semibold uppercase ${
                      entry.level === "success"
                        ? "text-emerald-400"
                        : entry.level === "error"
                        ? "text-rose-400"
                        : entry.level === "warn"
                        ? "text-amber-400"
                        : "text-cyan-400"
                    }`}
                  >
                    {entry.level}
                  </span>
                  <span className="text-slate-100">{entry.title}</span>
                  {entry.detail && (
                    <div className="pl-4 text-slate-400 break-words">
                      {entry.detail}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Reference */}
        <div className="mt-6 bg-white/80 rounded-2xl border border-gray-200 p-5 sm:p-6">
          <h3 className="text-sm font-bold text-gray-800 mb-3">
            Web NFC Quick Reference
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-600 leading-relaxed">
            <div>
              <h4 className="font-semibold text-gray-800 mb-1">
                Requirements
              </h4>
              <p>
                Chrome for Android 89+ (or Chromium-based Android browsers),
                HTTPS or <code>localhost</code>, a top-level tab, and NFC
                enabled in Android Settings.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 mb-1">
                Supported Tags
              </h4>
              <p>
                Web NFC works with NDEF-formatted tags (NTAG213/215/216, NFC
                Forum Type 1–5). Low-level raw ISO-DEP / APDU commands and
                proprietary MIFARE Classic sectors are not exposed by Web NFC.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 mb-1">
                Privacy &amp; Client-Side
              </h4>
              <p>
                Everything runs locally in your browser — tag serial numbers,
                payloads, and scan history never leave your device.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
