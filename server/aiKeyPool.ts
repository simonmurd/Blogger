import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type {
  AiProviderId,
  ApiKeySlotId,
  ApiKeySlotMetadata,
  ApiKeySlotStatus,
  WorkforceAttendanceStatus,
  WorkforceDivisionId,
  WorkforceDivisionSummary,
  WorkforceRosterSnapshot,
  WorkforceWorkerSummary,
} from '../src/types/erlanggaCms.ts';

export type DetectedAiEngine =
  | 'gemini'
  | 'openai'
  | 'claude'
  | 'groq'
  | 'openrouter'
  | 'xai'
  | 'mistral'
  | 'cerebras'
  | 'deepseek'
  | 'together'
  | 'sambanova'
  | 'fireworks'
  | 'nvidia'
  | 'cohere'
  | 'huggingface'
  | 'cloudflare'
  | 'perplexity'
  | 'deepinfra'
  | 'hyperbolic'
  | 'nebius'
  | 'chutes';

export interface PoolSlotDefinition {
  slotId: ApiKeySlotId;
  provider: AiProviderId;
  label: string;
  envVarName: string;
  fallbackEnvVar?: string;
}

export const KEY_SLOT_DEFINITIONS: PoolSlotDefinition[] = [
  { slotId: 'GEMINI_KEY_1', provider: 'gemini', label: 'Gemini Slot 1 (Utama)', envVarName: 'GEMINI_KEY_1', fallbackEnvVar: 'GEMINI_API_KEY' },
  { slotId: 'GEMINI_KEY_2', provider: 'gemini', label: 'Gemini Slot 2', envVarName: 'GEMINI_KEY_2' },
  { slotId: 'GEMINI_KEY_3', provider: 'gemini', label: 'Gemini Slot 3', envVarName: 'GEMINI_KEY_3' },
  { slotId: 'GEMINI_KEY_4', provider: 'gemini', label: 'Gemini Slot 4', envVarName: 'GEMINI_KEY_4' },
  { slotId: 'GEMINI_KEY_5', provider: 'gemini', label: 'Gemini Slot 5', envVarName: 'GEMINI_KEY_5' },
  { slotId: 'GEMINI_KEY_6', provider: 'gemini', label: 'Gemini Slot 6', envVarName: 'GEMINI_KEY_6' },
  { slotId: 'GEMINI_KEY_7', provider: 'gemini', label: 'Gemini Slot 7', envVarName: 'GEMINI_KEY_7' },
  { slotId: 'GEMINI_KEY_8', provider: 'gemini', label: 'Gemini Slot 8', envVarName: 'GEMINI_KEY_8' },
  { slotId: 'GEMINI_KEY_9', provider: 'gemini', label: 'Gemini Slot 9', envVarName: 'GEMINI_KEY_9' },
  { slotId: 'GEMINI_KEY_10', provider: 'gemini', label: 'Gemini Slot 10', envVarName: 'GEMINI_KEY_10' },
  { slotId: 'GEMINI_KEY_11', provider: 'gemini', label: 'Gemini Slot 11', envVarName: 'GEMINI_KEY_11' },
  { slotId: 'GEMINI_KEY_12', provider: 'gemini', label: 'Gemini Slot 12', envVarName: 'GEMINI_KEY_12' },
  { slotId: 'OPENAI_KEY_1', provider: 'openai', label: 'OpenAI / ChatGPT Slot 1', envVarName: 'OPENAI_KEY_1' },
  { slotId: 'OPENAI_KEY_2', provider: 'openai', label: 'OpenAI / ChatGPT Slot 2', envVarName: 'OPENAI_KEY_2' },
  { slotId: 'OPENAI_KEY_3', provider: 'openai', label: 'OpenAI / ChatGPT Slot 3', envVarName: 'OPENAI_KEY_3' },
  { slotId: 'OPENAI_KEY_4', provider: 'openai', label: 'OpenAI / ChatGPT Slot 4', envVarName: 'OPENAI_KEY_4' },
  { slotId: 'OPENAI_KEY_5', provider: 'openai', label: 'OpenAI / ChatGPT Slot 5', envVarName: 'OPENAI_KEY_5' },
  { slotId: 'OPENAI_KEY_6', provider: 'openai', label: 'OpenAI / ChatGPT Slot 6', envVarName: 'OPENAI_KEY_6' },
  { slotId: 'OPENAI_KEY_7', provider: 'openai', label: 'OpenAI / ChatGPT Slot 7', envVarName: 'OPENAI_KEY_7' },
  { slotId: 'OPENAI_KEY_8', provider: 'openai', label: 'OpenAI / ChatGPT Slot 8', envVarName: 'OPENAI_KEY_8' },
  { slotId: 'CLAUDE_KEY_1', provider: 'claude', label: 'Claude AI Slot 1', envVarName: 'CLAUDE_KEY_1' },
  { slotId: 'CLAUDE_KEY_2', provider: 'claude', label: 'Claude AI Slot 2', envVarName: 'CLAUDE_KEY_2' },
  { slotId: 'CLAUDE_KEY_3', provider: 'claude', label: 'Claude AI Slot 3', envVarName: 'CLAUDE_KEY_3' },
  { slotId: 'CLAUDE_KEY_4', provider: 'claude', label: 'Claude AI Slot 4', envVarName: 'CLAUDE_KEY_4' },
  { slotId: 'CLAUDE_KEY_5', provider: 'claude', label: 'Claude AI Slot 5', envVarName: 'CLAUDE_KEY_5' },
  { slotId: 'CLAUDE_KEY_6', provider: 'claude', label: 'Claude AI Slot 6', envVarName: 'CLAUDE_KEY_6' },
  { slotId: 'CLAUDE_KEY_7', provider: 'claude', label: 'Claude AI Slot 7', envVarName: 'CLAUDE_KEY_7' },
  { slotId: 'CLAUDE_KEY_8', provider: 'claude', label: 'Claude AI Slot 8', envVarName: 'CLAUDE_KEY_8' },
];

export interface PoolAttemptTrace {
  provider: AiProviderId;
  slotId: ApiKeySlotId;
  outcome: 'success' | 'failover' | 'error';
  message: string;
}

export interface SmartRetryAttemptTrace extends PoolAttemptTrace {
  attempt: number;
  engine: DetectedAiEngine;
  model?: string;
  switchedFromSlotId?: ApiKeySlotId;
  switchedFromEngine?: DetectedAiEngine;
}

interface SlotRuntimeState {
  usageCount: number;
  consecutiveEmptyOrParseFailures?: number;
  cooldownUntil?: number;
  statusOverride?: ApiKeySlotStatus;
  wasEverActive?: boolean;
  detectedEngine?: DetectedAiEngine;
  detectedModel?: string;
  cloudflareAccountId?: string;
  lastCheckedAt?: string;
  lastLatencyMs?: number;
  lastError?: string;
}

export class ProviderApiError extends Error {
  status: number;
  provider: AiProviderId;
  slotId?: ApiKeySlotId;
  retryable: boolean;

  constructor(params: {
    message: string;
    status: number;
    provider: AiProviderId;
    slotId?: ApiKeySlotId;
    retryable?: boolean;
  }) {
    super(params.message);
    this.status = params.status;
    this.provider = params.provider;
    this.slotId = params.slotId;
    this.retryable = Boolean(params.retryable);
  }
}

interface OpenAiCompatConfig {
  engine: DetectedAiEngine;
  endpointUrl: string;
  models: string[];
  extraHeaders?: Record<string, string>;
}

const OPENAI_COMPAT_CONFIGS: Record<string, OpenAiCompatConfig> = {
  openai: {
    engine: 'openai',
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    models: ['gpt-4o-mini', 'gpt-4.1-mini'],
  },
  groq: {
    engine: 'groq',
    endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
    models: ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant'],
  },
  openrouter: {
    engine: 'openrouter',
    endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
    models: [
      'google/gemma-3-27b-it:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'mistralai/mistral-small-3.1-24b-instruct:free',
      'qwen/qwen3-32b:free',
      'openrouter/free',
    ],
    extraHeaders: {
      'HTTP-Referer': 'https://simonmurd.com',
      'X-Title': 'Simonmurd AI CMS',
    },
  },
  xai: {
    engine: 'xai',
    endpointUrl: 'https://api.x.ai/v1/chat/completions',
    models: ['grok-3-mini', 'grok-3-mini-fast', 'grok-3'],
  },
  mistral: {
    engine: 'mistral',
    endpointUrl: 'https://api.mistral.ai/v1/chat/completions',
    models: ['mistral-small-latest', 'open-mistral-nemo'],
  },
  cerebras: {
    engine: 'cerebras',
    endpointUrl: 'https://api.cerebras.ai/v1/chat/completions',
    models: ['llama-3.3-70b', 'qwen-3-32b', 'gpt-oss-120b'],
  },
  deepseek: {
    engine: 'deepseek',
    endpointUrl: 'https://api.deepseek.com/v1/chat/completions',
    models: ['deepseek-chat'],
  },
  together: {
    engine: 'together',
    endpointUrl: 'https://api.together.xyz/v1/chat/completions',
    models: ['meta-llama/Llama-3.3-70B-Instruct-Turbo', 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo'],
  },
  sambanova: {
    engine: 'sambanova',
    endpointUrl: 'https://api.sambanova.ai/v1/chat/completions',
    models: ['Meta-Llama-3.3-70B-Instruct', 'Meta-Llama-3.1-8B-Instruct'],
  },
  fireworks: {
    engine: 'fireworks',
    endpointUrl: 'https://api.fireworks.ai/inference/v1/chat/completions',
    models: ['accounts/fireworks/models/llama-v3p3-70b-instruct'],
  },
  nvidia: {
    engine: 'nvidia',
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    models: ['meta/llama-3.3-70b-instruct', 'meta/llama-3.1-8b-instruct'],
  },
  huggingface: {
    engine: 'huggingface',
    endpointUrl: 'https://router.huggingface.co/v1/chat/completions',
    models: ['Qwen/Qwen2.5-72B-Instruct', 'meta-llama/Llama-3.1-8B-Instruct'],
  },
  perplexity: {
    engine: 'perplexity',
    endpointUrl: 'https://api.perplexity.ai/chat/completions',
    models: ['sonar'],
  },
  deepinfra: {
    engine: 'deepinfra',
    endpointUrl: 'https://api.deepinfra.com/v1/openai/chat/completions',
    models: ['meta-llama/Llama-3.3-70B-Instruct-Turbo', 'Qwen/Qwen2.5-72B-Instruct'],
  },
  hyperbolic: {
    engine: 'hyperbolic',
    endpointUrl: 'https://api.hyperbolic.xyz/v1/chat/completions',
    models: ['meta-llama/Llama-3.3-70B-Instruct'],
  },
  nebius: {
    engine: 'nebius',
    endpointUrl: 'https://api.studio.nebius.com/v1/chat/completions',
    models: ['meta-llama/Llama-3.3-70B-Instruct'],
  },
  chutes: {
    engine: 'chutes',
    endpointUrl: 'https://llm.chutes.ai/v1/chat/completions',
    models: ['deepseek-ai/DeepSeek-V3-0324'],
  },
};

export function inferEngineFromKeyPrefix(
  secret: string
): DetectedAiEngine | null {
  const k = secret.trim();
  if (!k) return null;
  if (k.startsWith('AIza') || k.startsWith('AQ.')) return 'gemini';
  if (k.startsWith('sk-ant-')) return 'claude';
  if (k.startsWith('gsk_')) return 'groq';
  if (k.startsWith('sk-or-')) return 'openrouter';
  if (k.startsWith('xai-')) return 'xai';
  if (k.startsWith('sk-proj-') || k.startsWith('sk-svcacct-')) return 'openai';
  if (k.startsWith('hf_')) return 'huggingface';
  if (k.startsWith('csk-')) return 'cerebras';
  if (k.startsWith('nvapi-')) return 'nvidia';
  if (k.startsWith('fw_')) return 'fireworks';
  if (k.startsWith('pplx-')) return 'perplexity';
  if (k.startsWith('cpk_')) return 'chutes';
  if (k.startsWith('cfat')) return 'cloudflare';
  return null;
}

export function mapEngineToLogicalProvider(engine: DetectedAiEngine): AiProviderId {
  if (engine === 'gemini') return 'gemini';
  if (engine === 'claude') return 'claude';
  return 'openai';
}

export class AiKeyPoolManager {
  private envSource: Record<string, string | undefined>;
  private rrCursor: Record<AiProviderId, number> = {
    gemini: 0,
    openai: 0,
    claude: 0,
  };
  private smartRrCursor = 0;
  private slotStates = new Map<ApiKeySlotId, SlotRuntimeState>();

  constructor(envSource: Record<string, string | undefined> = process.env) {
    this.envSource = envSource;
    for (const def of KEY_SLOT_DEFINITIONS) {
      this.slotStates.set(def.slotId, { usageCount: 0 });
    }
  }

  public resolveSecret(def: PoolSlotDefinition): string {
    const primary = String(this.envSource[def.envVarName] || '').trim();
    if (primary && !/^MY_.*_KEY$/i.test(primary)) {
      return primary;
    }
    if (def.fallbackEnvVar) {
      const fb = String(this.envSource[def.fallbackEnvVar] || '').trim();
      if (fb && !/^MY_.*_KEY$/i.test(fb)) {
        return fb;
      }
    }
    return '';
  }

  public maskSecret(secret: string): string {
    if (!secret) return 'Belum diatur';
    if (secret.length <= 10) return '••••';
    return `${secret.slice(0, 4)}••••${secret.slice(-4)}`;
  }

  public getEffectiveEngine(def: PoolSlotDefinition): DetectedAiEngine {
    const state = this.slotStates.get(def.slotId);
    if (state?.detectedEngine) return state.detectedEngine;
    const secret = this.resolveSecret(def);
    if (secret) {
      const inferred = inferEngineFromKeyPrefix(secret);
      if (inferred) return inferred;
    }
    return def.provider;
  }

  public hasAnyConfiguredKey(provider: AiProviderId, disabledSlots: Set<string> = new Set()): boolean {
    return KEY_SLOT_DEFINITIONS.some((def) => {
      if (disabledSlots.has(def.slotId)) return false;
      const secret = this.resolveSecret(def);
      if (!secret) return false;
      const st = this.slotStates.get(def.slotId);
      if (st?.statusOverride === 'invalid') return false;
      const effectiveEngine = this.getEffectiveEngine(def);
      return effectiveEngine === provider || (def.provider === provider && !st?.detectedEngine && !inferEngineFromKeyPrefix(secret));
    });
  }

  public hasAnyUsableSmartKey(disabledSlots: Set<string> = new Set()): boolean {
    return KEY_SLOT_DEFINITIONS.some((def) => {
      if (disabledSlots.has(def.slotId)) return false;
      const secret = this.resolveSecret(def);
      if (!secret) return false;
      const st = this.slotStates.get(def.slotId);
      return st?.statusOverride !== 'invalid';
    });
  }

  public getStatusSnapshot(disabledSlots: Set<string> = new Set()): ApiKeySlotMetadata[] {
    const now = Date.now();
    // Auto-restore slots whose 60s cooldown just expired
    for (const def of KEY_SLOT_DEFINITIONS) {
      const state = this.slotStates.get(def.slotId);
      if (state && state.cooldownUntil && state.cooldownUntil <= now) {
        state.cooldownUntil = undefined;
        if (state.statusOverride === 'quota_limited') {
          state.statusOverride = state.wasEverActive ? 'active' : undefined;
        }
        this.slotStates.set(def.slotId, state);
      }
    }

    const baseSlots = KEY_SLOT_DEFINITIONS.map((def) => {
      const secret = this.resolveSecret(def);
      const configured = Boolean(secret);
      const enabled = !disabledSlots.has(def.slotId);
      const state = this.slotStates.get(def.slotId) || { usageCount: 0 };
      const detectedEngine = configured
        ? state.detectedEngine || inferEngineFromKeyPrefix(secret) || def.provider
        : undefined;

      let status: ApiKeySlotStatus = 'unconfigured';
      let cooldownRemainingSec = 0;
      if (!configured) {
        status = 'unconfigured';
      } else if (!enabled) {
        status = 'disabled';
      } else if (state.statusOverride === 'invalid') {
        status = 'invalid';
      } else if (state.cooldownUntil && state.cooldownUntil > now) {
        status = 'quota_limited';
        cooldownRemainingSec = Math.max(1, Math.ceil((state.cooldownUntil - now) / 1000));
      } else if (state.statusOverride === 'active') {
        status = 'active';
      } else {
        status = 'configured';
      }

      const attendanceStatus: WorkforceAttendanceStatus = !configured
        ? 'offline'
        : status === 'quota_limited'
        ? 'cooldown'
        : status === 'invalid' || status === 'disabled'
        ? 'offline'
        : 'hadir';

      return {
        slotId: def.slotId,
        provider: def.provider,
        detectedEngine,
        detectedModel: state.detectedModel,
        label: def.label,
        envVarName: def.fallbackEnvVar ? `${def.envVarName} / ${def.fallbackEnvVar}` : def.envVarName,
        configuredOnServer: configured,
        maskedPreview: this.maskSecret(secret),
        enabled,
        status,
        attendanceStatus,
        cooldownRemainingSec,
        lastCheckedAt: state.lastCheckedAt,
        lastLatencyMs: state.lastLatencyMs,
        lastError: state.lastError,
        usageCount: state.usageCount,
        cooldownUntil: state.cooldownUntil && state.cooldownUntil > now ? state.cooldownUntil : undefined,
      };
    });

    const divisionMap = this.assignWorkforceDivisions(baseSlots);
    return baseSlots.map((slot) => ({
      ...slot,
      assignedDivision: divisionMap.get(slot.slotId),
    }));
  }

  private assignWorkforceDivisions(
    slots: ApiKeySlotMetadata[]
  ): Map<ApiKeySlotId, WorkforceDivisionId> {
    const out = new Map<ApiKeySlotId, WorkforceDivisionId>();
    const hadir = slots.filter((s) => s.configuredOnServer && s.attendanceStatus === 'hadir');
    const divOrder: WorkforceDivisionId[] = [
      'materi_seo',
      'visual_svg',
      'qa_bank_soal',
      'qa_auditor',
    ];

    if (hadir.length === 0) return out;

    // Assign primary slots estafet across the 4 divisions, preferring a distinct engine for qa_auditor
    const writerSlot = hadir[0];
    const writerEngine = (writerSlot.detectedEngine || writerSlot.provider).toLowerCase();
    const auditorCandidate =
      hadir.find((s) => s.slotId !== writerSlot.slotId && (s.detectedEngine || s.provider).toLowerCase() !== writerEngine) ||
      hadir[hadir.length - 1];

    const remaining = hadir.filter(
      (s) => s.slotId !== writerSlot.slotId && s.slotId !== auditorCandidate?.slotId
    );
    out.set(writerSlot.slotId, 'materi_seo');
    if (auditorCandidate && auditorCandidate.slotId !== writerSlot.slotId) {
      out.set(auditorCandidate.slotId, 'qa_auditor');
    }

    const middleDivs: WorkforceDivisionId[] = ['visual_svg', 'qa_bank_soal', 'materi_seo', 'qa_auditor'];
    remaining.forEach((slot, idx) => {
      const targetDiv = idx < 2 ? middleDivs[idx] : divOrder[(idx + 1) % divOrder.length];
      out.set(slot.slotId, targetDiv);
    });

    return out;
  }

  public getWorkforceRosterSnapshot(disabledSlots: Set<string> = new Set()): WorkforceRosterSnapshot {
    const slots = this.getStatusSnapshot(disabledSlots);
    const configured = slots.filter((s) => s.configuredOnServer);
    const workers: WorkforceWorkerSummary[] = configured.map((s) => ({
      slotId: s.slotId,
      provider: s.provider,
      engine: String(s.detectedEngine || s.provider).toUpperCase(),
      model: s.detectedModel,
      attendance: s.attendanceStatus || 'offline',
      cooldownRemainingSec: s.cooldownRemainingSec || 0,
      assignedDivision: s.assignedDivision,
      usageCount: s.usageCount,
      lastError: s.lastError,
    }));

    const divMeta: Array<{ id: WorkforceDivisionId; title: string; subtitle: string }> = [
      {
        id: 'materi_seo',
        title: 'Divisi Editor Materi & SEO',
        subtitle: 'Narasi Erlangga 1.500–2.500 kata (3–5 sub-bab) & CLI',
      },
      {
        id: 'visual_svg',
        title: 'Divisi Studio Visual & SVG Lab',
        subtitle: 'Diagram <svg> topologi responsif ber-viewBox',
      },
      {
        id: 'qa_bank_soal',
        title: 'Divisi Bank Soal',
        subtitle: '15 soal evaluasi HOTS (C1–C5) & pembahasan',
      },
      {
        id: 'qa_auditor',
        title: 'Divisi AI QA Auditor',
        subtitle: 'Audit Redaksi cross-model (wajib skor ≥ 95/100)',
      },
    ];

    const divisions: WorkforceDivisionSummary[] = divMeta.map((d) => ({
      divisionId: d.id,
      title: d.title,
      subtitle: d.subtitle,
      assignedSlots: workers.filter((w) => w.attendance === 'hadir' && w.assignedDivision === d.id),
    }));

    return {
      hadirCount: workers.filter((w) => w.attendance === 'hadir').length,
      cooldownCount: workers.filter((w) => w.attendance === 'cooldown').length,
      offlineCount: workers.filter((w) => w.attendance === 'offline').length,
      totalConfigured: configured.length,
      updatedAtIso: new Date().toISOString(),
      workers,
      divisions,
    };
  }

  public markSlotSuccess(
    slotId: ApiKeySlotId,
    latencyMs?: number,
    meta?: { engine?: DetectedAiEngine; model?: string; cloudflareAccountId?: string }
  ) {
    const state = this.slotStates.get(slotId) || { usageCount: 0 };
    state.usageCount += 1;
    state.consecutiveEmptyOrParseFailures = 0;
    state.cooldownUntil = undefined;
    state.statusOverride = 'active';
    state.wasEverActive = true;
    state.lastCheckedAt = new Date().toISOString();
    if (typeof latencyMs === 'number') state.lastLatencyMs = latencyMs;
    if (meta?.engine) state.detectedEngine = meta.engine;
    if (meta?.model) state.detectedModel = meta.model;
    if (meta?.cloudflareAccountId) state.cloudflareAccountId = meta.cloudflareAccountId;
    state.lastError = undefined;
    this.slotStates.set(slotId, state);
  }

  public hasConfiguredNonGeminiSlot(disabledSlots: Set<string> = new Set()): boolean {
    const now = Date.now();
    return KEY_SLOT_DEFINITIONS.some((def) => {
      if (disabledSlots.has(def.slotId)) return false;
      const secret = this.resolveSecret(def);
      if (!secret) return false;
      const eng = this.getEffectiveEngine(def);
      if (eng === 'gemini') return false;
      const st = this.slotStates.get(def.slotId);
      if (st?.statusOverride === 'invalid') return false;
      if (st?.cooldownUntil && st.cooldownUntil > now) return false;
      return true;
    });
  }

  public markSlotFailure(slotId: ApiKeySlotId, status: number, message: string) {
    const state = this.slotStates.get(slotId) || { usageCount: 0 };
    state.lastCheckedAt = new Date().toISOString();
    state.lastError = message.slice(0, 220);

    // Model-wide 503 high-demand spikes are temporary upstream capacity issues, not broken keys
    if (isModelWideHighDemandError(status, message)) {
      this.slotStates.set(slotId, state);
      return;
    }

    if (
      status === 401 ||
      status === 403 ||
      /invalid.*api.*key|api_key_invalid|api key not valid|invalid x-api-key|unauthorized|incorrect api key|authentication_error/i.test(
        message
      )
    ) {
      state.statusOverride = 'invalid';
    } else if (
      status === 402 ||
      status === 429 ||
      /quota|rate|resource_exhausted|insufficient_quota|credit balance|no credits|payment required|exceeded.*quota|billing/i.test(
        message
      )
    ) {
      const isDailyOrBilling =
        status === 402 ||
        /per day|PerDay|free_tier_requests|insufficient_quota|credit balance|no credits|payment required|billing/i.test(
          message
        );
      state.cooldownUntil = Date.now() + (isDailyOrBilling ? 10 * 60 * 1000 : 60 * 1000);
      state.statusOverride = 'quota_limited';
    } else if (
      status === 400 ||
      status === 404 ||
      /does not exist|model_not_found|not_found_error|decommissioned|unknown model|model.*not available/i.test(
        message
      )
    ) {
      state.statusOverride = 'invalid';
    } else if (status === 502 && /tidak memiliki akses|kosong|empty/i.test(message)) {
      state.statusOverride = 'quota_limited';
      state.cooldownUntil = Date.now() + 3 * 60 * 1000;
    }
    this.slotStates.set(slotId, state);
  }

  public markSlotParseOrEmptyFailure(slotId: ApiKeySlotId, message: string): boolean {
    const state = this.slotStates.get(slotId) || { usageCount: 0 };
    const nextCount = (state.consecutiveEmptyOrParseFailures || 0) + 1;
    state.consecutiveEmptyOrParseFailures = nextCount;
    state.lastCheckedAt = new Date().toISOString();
    state.lastError = message.slice(0, 220);
    let enteredCooldown = false;
    if (nextCount >= 2) {
      state.cooldownUntil = Date.now() + 3 * 60 * 1000;
      state.statusOverride = 'quota_limited';
      enteredCooldown = true;
    }
    this.slotStates.set(slotId, state);
    return enteredCooldown;
  }

  public clearSlotCooldowns() {
    for (const [slotId, state] of this.slotStates.entries()) {
      this.slotStates.set(slotId, {
        ...state,
        consecutiveEmptyOrParseFailures: 0,
        cooldownUntil: undefined,
        statusOverride: undefined,
        lastError: undefined,
      });
    }
  }

  public async executeWithRotation<T>(params: {
    provider: AiProviderId;
    disabledSlots?: Set<string>;
    onFailover?: (trace: PoolAttemptTrace) => void;
    runner: (ctx: { slotId: ApiKeySlotId; apiKey: string; provider: AiProviderId }) => Promise<T>;
  }): Promise<{ result: T; slotId: ApiKeySlotId; provider: AiProviderId; traces: PoolAttemptTrace[] }> {
    const { provider, disabledSlots = new Set(), onFailover, runner } = params;
    const configured = KEY_SLOT_DEFINITIONS.filter((def) => {
      if (disabledSlots.has(def.slotId)) return false;
      const secret = this.resolveSecret(def);
      if (!secret) return false;
      const inferred = this.slotStates.get(def.slotId)?.detectedEngine || inferEngineFromKeyPrefix(secret);
      if (inferred) {
        return inferred === provider;
      }
      return def.provider === provider;
    });

    if (configured.length === 0) {
      throw new ProviderApiError({
        provider,
        status: 503,
        message: `Belum ada kunci API ${provider.toUpperCase()} yang aktif di Settings > Secrets server.`,
        retryable: false,
      });
    }

    const startIdx = this.rrCursor[provider] % configured.length;
    this.rrCursor[provider] = (startIdx + 1) % configured.length;

    const ordered = [
      ...configured.slice(startIdx),
      ...configured.slice(0, startIdx),
    ];

    const now = Date.now();
    const readySlots = ordered.filter((def) => {
      const st = this.slotStates.get(def.slotId);
      if (!st) return true;
      if (st.statusOverride === 'invalid') return false;
      if (st.cooldownUntil && st.cooldownUntil > now) return false;
      return true;
    });

    const candidates = readySlots.length > 0 ? readySlots : ordered;
    const traces: PoolAttemptTrace[] = [];
    let lastError: unknown;
    let consecutiveModelOverloadCount = 0;

    for (let i = 0; i < candidates.length; i++) {
      const def = candidates[i];
      const apiKey = this.resolveSecret(def);
      const started = Date.now();

      try {
        const result = await runner({ slotId: def.slotId, apiKey, provider });
        this.markSlotSuccess(def.slotId, Date.now() - started, {
          engine: provider,
        });
        traces.push({
          provider,
          slotId: def.slotId,
          outcome: 'success',
          message: `Sukses menggunakan ${def.slotId} (${Date.now() - started}ms).`,
        });
        return { result, slotId: def.slotId, provider, traces };
      } catch (err: unknown) {
        lastError = err;
        const errObj = (err && typeof err === 'object' ? err : {}) as {
          status?: number;
          statusCode?: number;
          message?: string;
        };
        const status = Number(errObj.status || errObj.statusCode || 500);
        const msg = errObj.message || 'Gagal memanggil API provider.';
        const isModelOverload = isModelWideHighDemandError(status, msg);

        const isFailoverWorthy =
          status === 429 ||
          status === 400 ||
          status === 401 ||
          status === 403 ||
          status === 500 ||
          status === 502 ||
          status === 503 ||
          status === 504 ||
          /quota|rate|resource_exhausted|insufficient_quota|unauthorized|invalid.*key|api_key_invalid|overload|high demand|timeout|fetch failed/i.test(
            msg
          );

        if (isFailoverWorthy) {
          this.markSlotFailure(def.slotId, status, msg);
          if (isModelOverload) {
            consecutiveModelOverloadCount += 1;
          } else {
            consecutiveModelOverloadCount = 0;
          }
          // Model-wide 503 high demand affects all keys for the same model; bail out after 2 keys so caller can immediately switch models/providers
          const shouldShortCircuitOverload = isModelOverload && consecutiveModelOverloadCount >= 2;
          const hasNext = i < candidates.length - 1 && !shouldShortCircuitOverload;
          const trace: PoolAttemptTrace = {
            provider,
            slotId: def.slotId,
            outcome: hasNext ? 'failover' : 'error',
            message: hasNext
              ? `${def.slotId} terkendala (${status}): ${msg.slice(0, 120)} -> Auto-failover ke slot berikutnya.`
              : shouldShortCircuitOverload
              ? `${def.slotId} terkendala lonjakan trafik model (503 high demand) pada 2 slot berturut-turut -> Beralih ke model/provider cadangan.`
              : `${def.slotId} gagal (${status}): ${msg.slice(0, 140)}`,
          };
          traces.push(trace);
          if (hasNext && onFailover) {
            onFailover(trace);
          }
          if (hasNext) continue;
        }

        throw err;
      }
    }

    throw lastError;
  }

  public async executeWithSmartRetry<T = string>(params: {
    preferredProvider?: 'auto' | AiProviderId;
    allowCrossProviderFailover?: boolean;
    disabledSlots?: Set<string>;
    excludeEngines?: Set<string>;
    excludeSlotIds?: Set<string>;
    maxAttempts?: number;
    systemPrompt?: string;
    userPrompt: string;
    jsonMode?: boolean;
    maxTokens?: number;
    timeoutMs?: number;
    parseAndValidate?: (text: string) => T;
    onFailover?: (trace: SmartRetryAttemptTrace) => void;
  }): Promise<{
    data: T;
    text: string;
    model: string;
    engine: DetectedAiEngine;
    provider: AiProviderId;
    slotId: ApiKeySlotId;
    attempts: number;
    traces: SmartRetryAttemptTrace[];
  }> {
    const {
      preferredProvider = 'auto',
      allowCrossProviderFailover = true,
      disabledSlots = new Set(),
      excludeEngines = new Set<string>(),
      excludeSlotIds = new Set<string>(),
      maxAttempts = 4,
      systemPrompt,
      userPrompt,
      jsonMode,
      maxTokens,
      timeoutMs = 55000,
      parseAndValidate,
      onFailover,
    } = params;

    const getReadyDefs = () => {
      const now = Date.now();
      return KEY_SLOT_DEFINITIONS.filter((def) => {
        if (disabledSlots.has(def.slotId)) return false;
        const secret = this.resolveSecret(def);
        if (!secret) return false;
        const st = this.slotStates.get(def.slotId);
        if (st?.statusOverride === 'invalid') return false;
        if (st?.cooldownUntil && st.cooldownUntil > now) return false;
        return true;
      });
    };

    const initialReady = getReadyDefs();
    if (initialReady.length === 0) {
      throw new ProviderApiError({
        provider: preferredProvider === 'auto' ? 'gemini' : preferredProvider,
        status: 503,
        message: 'Tidak ada API key aktif yang tersisa atau semua slot sedang limit kuota/invalid.',
        retryable: false,
      });
    }

    const startIdx = this.smartRrCursor % initialReady.length;
    this.smartRrCursor = (startIdx + 1) % initialReady.length;
    const rotated = [...initialReady.slice(startIdx), ...initialReady.slice(0, startIdx)];

    const matchesPreferred = (def: PoolSlotDefinition): boolean => {
      const eng = this.getEffectiveEngine(def);
      if (preferredProvider === 'auto') return true;
      if (preferredProvider === 'gemini') return eng === 'gemini';
      if (preferredProvider === 'claude') return eng === 'claude';
      return eng !== 'gemini' && eng !== 'claude';
    };

    const rawOrderedPool = allowCrossProviderFailover
      ? [...rotated.filter(matchesPreferred), ...rotated.filter((d) => !matchesPreferred(d))]
      : rotated.filter(matchesPreferred);

    // Cross-model QA preference: put keys with a different engine/slot ahead of excluded ones
    const orderedPool =
      excludeEngines.size > 0 || excludeSlotIds.size > 0
        ? [
            ...rawOrderedPool.filter(
              (d) => !excludeEngines.has(this.getEffectiveEngine(d)) && !excludeSlotIds.has(d.slotId)
            ),
            ...rawOrderedPool.filter(
              (d) => excludeEngines.has(this.getEffectiveEngine(d)) && !excludeSlotIds.has(d.slotId)
            ),
            ...rawOrderedPool.filter((d) => excludeSlotIds.has(d.slotId)),
          ]
        : rawOrderedPool;

    if (orderedPool.length === 0) {
      throw new ProviderApiError({
        provider: preferredProvider === 'auto' ? 'gemini' : preferredProvider,
        status: 503,
        message: `Belum ada kunci aktif untuk ${String(preferredProvider).toUpperCase()}.`,
        retryable: false,
      });
    }

    const usedSlots = new Set<ApiKeySlotId>();
    const usedEngines = new Set<DetectedAiEngine>();
    const traces: SmartRetryAttemptTrace[] = [];
    const effectiveLimit = Math.max(1, maxAttempts);
    let prevFailedSlot: ApiKeySlotId | undefined;
    let prevFailedEngine: DetectedAiEngine | undefined;
    let lastError: unknown;

    const pickNextSlot = (): PoolSlotDefinition | undefined => {
      const now = Date.now();
      const available = orderedPool.filter((def) => {
        if (usedSlots.has(def.slotId)) return false;
        const st = this.slotStates.get(def.slotId);
        if (st?.statusOverride === 'invalid') return false;
        if (st?.cooldownUntil && st.cooldownUntil > now) return false;
        return true;
      });
      if (available.length === 0) return undefined;

      // Strongly prefer a different AI provider engine from previous failed attempts
      const diffEngine = available.find((def) => !usedEngines.has(this.getEffectiveEngine(def)));
      if (diffEngine) return diffEngine;

      // If all distinct engines were already tried, still pick a different engine than immediate previous
      if (prevFailedEngine) {
        const notImmediatePrev = available.find(
          (def) => this.getEffectiveEngine(def) !== prevFailedEngine
        );
        if (notImmediatePrev) return notImmediatePrev;
      }

      return available[0];
    };

    for (let attempt = 1; attempt <= effectiveLimit; attempt++) {
      const def = pickNextSlot();
      if (!def) break;

      usedSlots.add(def.slotId);
      const apiKey = this.resolveSecret(def);
      const state = this.slotStates.get(def.slotId);
      const engine = this.getEffectiveEngine(def);
      usedEngines.add(engine);
      const logicalProv = mapEngineToLogicalProvider(engine);
      const started = Date.now();

      try {
        const res = await callEnginePromptRaw({
          engine,
          apiKey,
          slotId: def.slotId,
          model: state?.detectedModel,
          cloudflareAccountId: state?.cloudflareAccountId,
          systemPrompt,
          userPrompt,
          jsonMode,
          maxTokens,
          timeoutMs,
        });

        const parsedData = parseAndValidate
          ? parseAndValidate(res.text)
          : (res.text as unknown as T);

        this.markSlotSuccess(def.slotId, Date.now() - started, {
          engine,
          model: res.model,
          cloudflareAccountId: res.cloudflareAccountId,
        });

        const okTrace: SmartRetryAttemptTrace = {
          attempt,
          provider: logicalProv,
          slotId: def.slotId,
          engine,
          model: res.model,
          outcome: 'success',
          switchedFromSlotId: prevFailedSlot,
          switchedFromEngine: prevFailedEngine,
          message: prevFailedSlot
            ? `Beralih otomatis ke ${engine.toUpperCase()} (${def.slotId} · ${res.model}) -> Berhasil pada percobaan ke-${attempt} (${Date.now() - started}ms).`
            : `Sukses via ${engine.toUpperCase()} (${def.slotId} · ${res.model}) dalam ${Date.now() - started}ms.`,
        };
        traces.push(okTrace);

        return {
          data: parsedData,
          text: res.text,
          model: res.model,
          engine,
          provider: logicalProv,
          slotId: def.slotId,
          attempts: attempt,
          traces,
        };
      } catch (err: unknown) {
        lastError = err;
        const errObj = (err && typeof err === 'object' ? err : {}) as {
          status?: number;
          statusCode?: number;
          message?: string;
          name?: string;
        };
        const rawStatus = Number(errObj.status || errObj.statusCode || 0);
        const isEmptyResponseErr =
          rawStatus === 502 && /kosong|empty/i.test(String(errObj.message || ''));
        const isParseOrValidationErr =
          errObj.name === 'MalformedAiJsonError' ||
          isEmptyResponseErr ||
          /JSON|parsing|<svg|sub_bab|terpotong|kosong|empty/i.test(String(errObj.message || ''));
        const resolvedStatus = Number(
          rawStatus || (isParseOrValidationErr ? 422 : 500)
        );
        const msg = errObj.message || 'Gagal memanggil AI engine.';

        let cooldownHint = '';
        if (isParseOrValidationErr) {
          const paused = this.markSlotParseOrEmptyFailure(def.slotId, msg);
          if (paused) {
            cooldownHint = ' [Cooldown 3m: 2x respons kosong/format tidak valid]';
          }
        } else if (!/timeout|abort/i.test(msg)) {
          this.markSlotFailure(def.slotId, resolvedStatus, msg);
        }

        const nextPreview = attempt < effectiveLimit ? pickNextSlot() : undefined;
        const nextEng = nextPreview ? this.getEffectiveEngine(nextPreview) : undefined;
        const failTrace: SmartRetryAttemptTrace = {
          attempt,
          provider: logicalProv,
          slotId: def.slotId,
          engine,
          model: state?.detectedModel,
          outcome: nextPreview ? 'failover' : 'error',
          message: nextPreview
            ? `Gagal dengan ${def.slotId} (${engine.toUpperCase()}: ${msg.slice(0, 95)})${cooldownHint} -> Beralih otomatis ke ${String(nextEng).toUpperCase()} (${nextPreview.slotId})...`
            : `Percobaan ke-${attempt} gagal pada ${def.slotId} (${engine.toUpperCase()}): ${msg.slice(0, 120)}${cooldownHint}`,
        };
        traces.push(failTrace);
        if (onFailover) {
          onFailover(failTrace);
        }

        prevFailedSlot = def.slotId;
        prevFailedEngine = engine;

        if (nextPreview) {
          await new Promise((r) => setTimeout(r, 450 + Math.floor(Math.random() * 350)));
        }
      }
    }

    throw lastError;
  }

  public async executeAcrossSmartPool(params: {
    preferredProvider?: 'auto' | AiProviderId;
    allowCrossProviderFailover?: boolean;
    disabledSlots?: Set<string>;
    systemPrompt?: string;
    userPrompt: string;
    jsonMode?: boolean;
    maxTokens?: number;
    timeoutMs?: number;
    onFailover?: (trace: PoolAttemptTrace) => void;
  }): Promise<{
    text: string;
    model: string;
    engine: DetectedAiEngine;
    provider: AiProviderId;
    slotId: ApiKeySlotId;
  }> {
    const res = await this.executeWithSmartRetry<string>({
      preferredProvider: params.preferredProvider,
      allowCrossProviderFailover: params.allowCrossProviderFailover,
      disabledSlots: params.disabledSlots,
      maxAttempts: 6,
      systemPrompt: params.systemPrompt,
      userPrompt: params.userPrompt,
      jsonMode: params.jsonMode,
      maxTokens: params.maxTokens,
      timeoutMs: params.timeoutMs,
      onFailover: params.onFailover
        ? (trace) => {
            if (trace.outcome === 'failover') {
              params.onFailover!(trace);
            }
          }
        : undefined,
    });
    return {
      text: res.text,
      model: res.model,
      engine: res.engine,
      provider: res.provider,
      slotId: res.slotId,
    };
  }

  private async probeSingleSlot(def: PoolSlotDefinition): Promise<void> {
    const secret = this.resolveSecret(def);
    if (!secret) return;

    const st = this.slotStates.get(def.slotId) || { usageCount: 0 };
    st.statusOverride = undefined;
    st.cooldownUntil = undefined;
    st.detectedModel = undefined;
    this.slotStates.set(def.slotId, st);

    const started = Date.now();
    const inferred = inferEngineFromKeyPrefix(secret);

    // Build ordered engines to try: inferred prefix first, then slot default, then discovery across supported engines
    const discoveryOrder: DetectedAiEngine[] = inferred
      ? [inferred]
      : [
          def.provider,
          'groq',
          'openrouter',
          'xai',
          'mistral',
          'cerebras',
          'deepseek',
          'together',
          'fireworks',
          'deepinfra',
          'hyperbolic',
          'nebius',
          'chutes',
          'huggingface',
          'cohere',
          'cloudflare',
          'perplexity',
          'sambanova',
          'nvidia',
          'gemini',
          'openai',
          'claude',
        ].filter((e, idx, arr) => arr.indexOf(e) === idx) as DetectedAiEngine[];

    // First try fast direct test if inferred prefix is known
    if (inferred) {
      try {
        const res = await callEnginePromptRaw({
          engine: inferred,
          apiKey: secret,
          slotId: def.slotId,
          systemPrompt: 'Balas sangat singkat.',
          userPrompt: 'Balas hanya: OK',
          maxTokens: 256,
          timeoutMs: 14000,
        });
        this.markSlotSuccess(def.slotId, Date.now() - started, {
          engine: inferred,
          model: res.model,
          cloudflareAccountId: res.cloudflareAccountId,
        });
        return;
      } catch (err: unknown) {
        const errObj = (err && typeof err === 'object' ? err : {}) as {
          status?: number;
          statusCode?: number;
          message?: string;
        };
        st.detectedEngine = inferred;
        this.slotStates.set(def.slotId, st);
        this.markSlotFailure(
          def.slotId,
          Number(errObj.status || errObj.statusCode || 500),
          errObj.message || 'Gagal menguji kunci API.'
        );
        return;
      }
    }

    // For unknown prefixes (e.g., cfat..., grok..., jkrQ..., YmGu..., 5E5I...), probe candidate endpoints in parallel!
    const matched = await discoverUnknownTokenEngine(secret, discoveryOrder);
    if (matched) {
      if (matched.verifiedError) {
        st.detectedEngine = matched.engine;
        this.slotStates.set(def.slotId, st);
        this.markSlotFailure(def.slotId, matched.verifiedStatus || 403, matched.verifiedError);
        return;
      }
      try {
        const res = await callEnginePromptRaw({
          engine: matched.engine,
          apiKey: secret,
          slotId: def.slotId,
          model: matched.model,
          cloudflareAccountId: matched.cloudflareAccountId,
          systemPrompt: 'Balas sangat singkat.',
          userPrompt: 'Balas hanya: OK',
          maxTokens: 128,
          timeoutMs: 14000,
        });
        this.markSlotSuccess(def.slotId, Date.now() - started, {
          engine: matched.engine,
          model: res.model,
          cloudflareAccountId: res.cloudflareAccountId || matched.cloudflareAccountId,
        });
        return;
      } catch (err: unknown) {
        const errObj = (err && typeof err === 'object' ? err : {}) as {
          status?: number;
          statusCode?: number;
          message?: string;
        };
        st.detectedEngine = matched.engine;
        this.slotStates.set(def.slotId, st);
        this.markSlotFailure(
          def.slotId,
          Number(errObj.status || errObj.statusCode || 500),
          errObj.message || `Token ${matched.engine.toUpperCase()} gagal diuji.`
        );
        return;
      }
    }

    // Fallback: try slot's default provider to record accurate error reason
    try {
      const res = await callEnginePromptRaw({
        engine: def.provider,
        apiKey: secret,
        slotId: def.slotId,
        systemPrompt: 'Balas sangat singkat.',
        userPrompt: 'Balas hanya: OK',
        maxTokens: 128,
        timeoutMs: 10000,
      });
      this.markSlotSuccess(def.slotId, Date.now() - started, {
        engine: def.provider,
        model: res.model,
      });
    } catch (err: unknown) {
      const errObj = (err && typeof err === 'object' ? err : {}) as {
        status?: number;
        statusCode?: number;
        message?: string;
      };
      this.markSlotFailure(
        def.slotId,
        Number(errObj.status || errObj.statusCode || 401),
        errObj.message || 'Token tidak dikenali di endpoint AI yang didukung.'
      );
    }
  }

  public async testAllConfiguredKeys(
    disabledSlots: Set<string> = new Set()
  ): Promise<ApiKeySlotMetadata[]> {
    const probes = KEY_SLOT_DEFINITIONS.map(async (def) => {
      if (disabledSlots.has(def.slotId)) return;
      await this.probeSingleSlot(def);
    });

    await Promise.all(probes);
    return this.getStatusSnapshot(disabledSlots);
  }
}

export const sharedAiKeyPool = new AiKeyPoolManager();

async function discoverUnknownTokenEngine(
  apiKey: string,
  candidates: DetectedAiEngine[]
): Promise<{
  engine: DetectedAiEngine;
  model?: string;
  cloudflareAccountId?: string;
  verifiedStatus?: number;
  verifiedError?: string;
} | null> {
  const checks: Array<
    Promise<{
      engine: DetectedAiEngine;
      model?: string;
      cloudflareAccountId?: string;
      verifiedStatus?: number;
      verifiedError?: string;
    } | null>
  > = [];

  for (const eng of candidates) {
    if (eng === 'cloudflare') {
      checks.push(
        (async () => {
          try {
            const resp = await fetch('https://api.cloudflare.com/client/v4/accounts', {
              signal: AbortSignal.timeout(5000),
              headers: { Authorization: `Bearer ${apiKey}` },
            });
            const data = (await resp.json().catch(() => ({}))) as {
              success?: boolean;
              result?: Array<{ id?: string }>;
            };
            const accountId = data.result?.[0]?.id;
            if (resp.ok && data.success && accountId) {
              return { engine: 'cloudflare', cloudflareAccountId: accountId };
            }
            const verifyResp = await fetch('https://api.cloudflare.com/client/v4/user/tokens/verify', {
              signal: AbortSignal.timeout(5000),
              headers: { Authorization: `Bearer ${apiKey}` },
            });
            const verifyData = (await verifyResp.json().catch(() => ({}))) as {
              success?: boolean;
              result?: { status?: string };
            };
            if (verifyResp.ok && verifyData.success) {
              return {
                engine: 'cloudflare',
                verifiedStatus: 403,
                verifiedError:
                  'Token Cloudflare aktif, tetapi belum memiliki izin Account:Read / Workers AI untuk mengambil Account ID.',
              };
            }
            return null;
          } catch {
            return null;
          }
        })()
      );
      continue;
    }

    if (eng === 'huggingface') {
      checks.push(
        (async () => {
          try {
            const resp = await fetch('https://huggingface.co/api/whoami-v2', {
              signal: AbortSignal.timeout(5000),
              headers: { Authorization: `Bearer ${apiKey}` },
            });
            return resp.ok ? { engine: 'huggingface' } : null;
          } catch {
            return null;
          }
        })()
      );
      continue;
    }

    if (eng === 'cohere') {
      checks.push(
        (async () => {
          try {
            const resp = await fetch('https://api.cohere.com/v1/models', {
              signal: AbortSignal.timeout(5000),
              headers: { Authorization: `Bearer ${apiKey}` },
            });
            return resp.ok ? { engine: 'cohere' } : null;
          } catch {
            return null;
          }
        })()
      );
      continue;
    }

    if (eng === 'openrouter') {
      checks.push(
        (async () => {
          try {
            const resp = await fetch('https://openrouter.ai/api/v1/auth/key', {
              signal: AbortSignal.timeout(5000),
              headers: { Authorization: `Bearer ${apiKey}` },
            });
            return resp.ok ? { engine: 'openrouter' } : null;
          } catch {
            return null;
          }
        })()
      );
      continue;
    }

    if (eng === 'gemini' || eng === 'openai' || eng === 'claude') {
      continue;
    }

    // SambaNova & NVIDIA return HTTP 200 publicly on /models without auth, so verify via tiny completion instead
    if (eng === 'sambanova' || eng === 'nvidia') {
      const cfg = OPENAI_COMPAT_CONFIGS[eng];
      checks.push(
        (async () => {
          try {
            const res = await callOpenAiCompatibleChatRaw({
              endpointUrl: cfg.endpointUrl,
              logicalProvider: 'openai',
              engineLabel: eng.toUpperCase(),
              apiKey,
              model: cfg.models[0],
              userPrompt: 'Balas: OK',
              maxTokens: 16,
              timeoutMs: 5000,
            });
            return { engine: eng, model: res.model };
          } catch {
            return null;
          }
        })()
      );
      continue;
    }

    const cfg = OPENAI_COMPAT_CONFIGS[eng];
    if (cfg && cfg.endpointUrl.endsWith('/chat/completions')) {
      const modelsUrl = cfg.endpointUrl.replace('/chat/completions', '/models');
      checks.push(
        (async () => {
          try {
            const resp = await fetch(modelsUrl, {
              signal: AbortSignal.timeout(5000),
              headers: { Authorization: `Bearer ${apiKey}` },
            });
            if (!resp.ok) return null;
            const payload = (await resp.json().catch(() => ({}))) as {
              data?: Array<{ id?: string }>;
            };
            const firstId = Array.isArray(payload.data) ? payload.data[0]?.id : undefined;
            return { engine: eng, model: firstId };
          } catch {
            return null;
          }
        })()
      );
    }
  }

  const results = await Promise.all(checks);
  return results.find((r) => r !== null) || null;
}

async function fetchOpenAiCompatChatModels(
  endpointUrl: string,
  apiKey: string
): Promise<string[]> {
  if (!endpointUrl.endsWith('/chat/completions')) return [];
  const modelsUrl = endpointUrl.replace('/chat/completions', '/models');
  try {
    const resp = await fetch(modelsUrl, {
      signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!resp.ok) return [];
    const payload = (await resp.json().catch(() => ({}))) as {
      data?: Array<{ id?: string }>;
    };
    const ids = (Array.isArray(payload.data) ? payload.data : [])
      .map((m) => String(m.id || '').trim())
      .filter(
        (id) =>
          Boolean(id) &&
          !/whisper|tts|guard|embed|moderation|orpheus|playai|audio|speech|vision-preview/i.test(id)
      );
    const preferredOrder = [
      'llama-3.3-70b-versatile',
      'openai/gpt-oss-120b',
      'openai/gpt-oss-20b',
      'meta-llama/llama-4-scout-17b-16e-instruct',
      'qwen/qwen3-32b',
      'llama-3.1-8b-instant',
    ];
    return ids.sort((a, b) => {
      const ia = preferredOrder.indexOf(a);
      const ib = preferredOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  } catch {
    return [];
  }
}

export async function callEnginePromptRaw(params: {
  engine: DetectedAiEngine;
  apiKey: string;
  slotId?: ApiKeySlotId;
  model?: string;
  cloudflareAccountId?: string;
  systemPrompt?: string;
  userPrompt: string;
  jsonMode?: boolean;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<{ text: string; model: string; cloudflareAccountId?: string }> {
  const { engine } = params;

  if (engine === 'gemini') {
    const candidates = [params.model || 'gemini-4-hydrogen', 'gemini-3.5-flash-lite'].filter(
      (m, i, arr) => arr.indexOf(m) === i
    );
    let lastErr: unknown;
    for (const model of candidates) {
      try {
        return await callGeminiTextRaw({
          apiKey: params.apiKey,
          slotId: params.slotId,
          model,
          systemPrompt: params.systemPrompt,
          userPrompt: params.userPrompt,
          jsonMode: params.jsonMode,
          maxTokens: params.maxTokens,
        });
      } catch (err: unknown) {
        lastErr = err;
        const errObj = (err && typeof err === 'object' ? err : {}) as {
          status?: number;
          statusCode?: number;
          message?: string;
        };
        const status = Number(errObj.status || errObj.statusCode || 0);
        const msg = String(errObj.message || '');
        if (
          status === 429 ||
          status === 503 ||
          status === 404 ||
          status === 502 ||
          /\b(?:429|503|502)\b|UNAVAILABLE|high demand|RESOURCE_EXHAUSTED|not found/i.test(msg)
        ) {
          continue;
        }
        throw err;
      }
    }
    throw lastErr;
  }

  if (engine === 'claude') {
    return callClaudeMessagesRaw({
      apiKey: params.apiKey,
      slotId: params.slotId,
      model: params.model,
      systemPrompt: params.systemPrompt,
      userPrompt: params.userPrompt,
      maxTokens: params.maxTokens,
      timeoutMs: params.timeoutMs,
    });
  }

  if (engine === 'cloudflare') {
    return callCloudflareAiRaw({
      apiKey: params.apiKey,
      slotId: params.slotId,
      accountId: params.cloudflareAccountId,
      model: params.model,
      systemPrompt: params.systemPrompt,
      userPrompt: params.userPrompt,
      maxTokens: params.maxTokens,
      timeoutMs: params.timeoutMs,
    });
  }

  if (engine === 'cohere') {
    return callCohereChatRaw({
      apiKey: params.apiKey,
      slotId: params.slotId,
      model: params.model,
      systemPrompt: params.systemPrompt,
      userPrompt: params.userPrompt,
      maxTokens: params.maxTokens,
      timeoutMs: params.timeoutMs,
    });
  }

  const cfg = OPENAI_COMPAT_CONFIGS[engine] || OPENAI_COMPAT_CONFIGS.openai;
  const discoveredModels =
    !params.model && (engine === 'groq' || engine === 'mistral' || engine === 'together' || engine === 'cerebras')
      ? await fetchOpenAiCompatChatModels(cfg.endpointUrl, params.apiKey)
      : [];
  const baseModels = [params.model, ...discoveredModels, ...cfg.models]
    .filter((m, i, arr): m is string => Boolean(m) && arr.indexOf(m) === i)
    .slice(0, 6);
  const models =
    engine === 'openrouter' && !params.model
      ? [...baseModels, 'openrouter/free', 'openrouter/free']
      : baseModels;
  let lastErr: unknown;
  for (const model of models) {
    try {
      return await callOpenAiCompatibleChatRaw({
        endpointUrl: cfg.endpointUrl,
        extraHeaders: cfg.extraHeaders,
        logicalProvider: mapEngineToLogicalProvider(engine),
        engineLabel: engine.toUpperCase(),
        apiKey: params.apiKey,
        slotId: params.slotId,
        model,
        systemPrompt: params.systemPrompt,
        userPrompt: params.userPrompt,
        jsonMode: params.jsonMode,
        maxTokens: params.maxTokens,
        timeoutMs: params.timeoutMs,
      });
    } catch (err: unknown) {
      lastErr = err;
      const status = Number((err as { status?: number })?.status || 0);
      const msg = String((err as { message?: string })?.message || '');
      if (
        status === 404 ||
        status === 429 ||
        status === 502 ||
        /not found|model|does not exist|access to it|rate|kosong|empty/i.test(msg)
      ) {
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function callOpenAiCompatibleChatRaw(params: {
  endpointUrl: string;
  extraHeaders?: Record<string, string>;
  logicalProvider: AiProviderId;
  engineLabel: string;
  apiKey: string;
  slotId?: ApiKeySlotId;
  model: string;
  systemPrompt?: string;
  userPrompt: string;
  jsonMode?: boolean;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<{ text: string; model: string }> {
  const messages: Array<{ role: 'system' | 'user'; content: string }> = [];
  if (params.systemPrompt) {
    messages.push({ role: 'system', content: params.systemPrompt });
  }
  messages.push({ role: 'user', content: params.userPrompt });

  const runOnce = async (useJsonMode: boolean) => {
    const resp = await fetch(params.endpointUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(params.timeoutMs || 45000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.apiKey}`,
        ...(params.extraHeaders || {}),
      },
      body: JSON.stringify({
        model: params.model,
        messages,
        max_tokens: params.maxTokens || 4096,
        ...(params.engineLabel === 'OPENROUTER' ? { reasoning: { exclude: true } } : {}),
        ...(useJsonMode ? { response_format: { type: 'json_object' } } : {}),
      }),
    });

    const payload = (await resp.json().catch(() => ({}))) as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string; code?: string; type?: string };
      model?: string;
    };

    return { resp, payload };
  };

  let { resp, payload } = await runOnce(Boolean(params.jsonMode));
  if (
    !resp.ok &&
    params.jsonMode &&
    resp.status === 400 &&
    /response_format|json_object/i.test(String(payload.error?.message || ''))
  ) {
    ({ resp, payload } = await runOnce(false));
  }

  if (!resp.ok) {
    const errMsg = payload.error?.message || `${params.engineLabel} HTTP ${resp.status}`;
    throw new ProviderApiError({
      provider: params.logicalProvider,
      slotId: params.slotId,
      status: resp.status,
      message: errMsg,
      retryable: resp.status === 429 || resp.status >= 500,
    });
  }

  const text = String(payload.choices?.[0]?.message?.content || '').trim();
  if (!text) {
    throw new ProviderApiError({
      provider: params.logicalProvider,
      slotId: params.slotId,
      status: 502,
      message: `${params.engineLabel} mengembalikan respons teks kosong.`,
      retryable: true,
    });
  }

  return { text, model: payload.model || params.model };
}

async function callCloudflareAiRaw(params: {
  apiKey: string;
  slotId?: ApiKeySlotId;
  accountId?: string;
  model?: string;
  systemPrompt?: string;
  userPrompt: string;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<{ text: string; model: string; cloudflareAccountId: string }> {
  let accountId = params.accountId;
  if (!accountId) {
    const accResp = await fetch('https://api.cloudflare.com/client/v4/accounts', {
      signal: AbortSignal.timeout(params.timeoutMs || 15000),
      headers: { Authorization: `Bearer ${params.apiKey}` },
    });
    const accData = (await accResp.json().catch(() => ({}))) as {
      success?: boolean;
      result?: Array<{ id?: string }>;
      errors?: Array<{ message?: string }>;
    };
    accountId = accData.result?.[0]?.id;
    if (!accResp.ok || !accountId) {
      const verifyResp = await fetch('https://api.cloudflare.com/client/v4/user/tokens/verify', {
        signal: AbortSignal.timeout(5000),
        headers: { Authorization: `Bearer ${params.apiKey}` },
      }).catch(() => null);
      const verifyData = verifyResp
        ? ((await verifyResp.json().catch(() => ({}))) as { success?: boolean })
        : undefined;
      const errMsg =
        verifyResp?.ok && verifyData?.success
          ? 'Token Cloudflare aktif, tetapi kurang izin Account:Read / Workers AI atau CLOUDFLARE_ACCOUNT_ID.'
          : accData.errors?.[0]?.message || 'Token Cloudflare tidak valid / ditolak (Authentication error).';
      throw new ProviderApiError({
        provider: 'openai',
        slotId: params.slotId,
        status: accResp.status || 401,
        message: errMsg,
        retryable: false,
      });
    }
  }

  const model = params.model || '@cf/meta/llama-3.1-8b-instruct';
  const messages: Array<{ role: 'system' | 'user'; content: string }> = [];
  if (params.systemPrompt) messages.push({ role: 'system', content: params.systemPrompt });
  messages.push({ role: 'user', content: params.userPrompt });

  const resp = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`,
    {
      method: 'POST',
      signal: AbortSignal.timeout(params.timeoutMs || 35000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.apiKey}`,
      },
      body: JSON.stringify({
        messages,
        max_tokens: params.maxTokens || 2048,
      }),
    }
  );
  const payload = (await resp.json().catch(() => ({}))) as {
    success?: boolean;
    result?: { response?: string };
    errors?: Array<{ message?: string }>;
  };

  if (!resp.ok || !payload.success) {
    throw new ProviderApiError({
      provider: 'openai',
      slotId: params.slotId,
      status: resp.status || 403,
      message: payload.errors?.[0]?.message || `Cloudflare AI HTTP ${resp.status}`,
      retryable: resp.status === 429 || resp.status >= 500,
    });
  }

  const text = String(payload.result?.response || '').trim();
  if (!text) {
    throw new ProviderApiError({
      provider: 'openai',
      slotId: params.slotId,
      status: 502,
      message: 'Cloudflare Workers AI mengembalikan respons kosong.',
      retryable: true,
    });
  }
  return { text, model, cloudflareAccountId: accountId };
}

async function callCohereChatRaw(params: {
  apiKey: string;
  slotId?: ApiKeySlotId;
  model?: string;
  systemPrompt?: string;
  userPrompt: string;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<{ text: string; model: string }> {
  const candidates = [params.model || 'command-a-03-2025', 'command-r-plus-08-2024'].filter(
    (m, i, arr) => arr.indexOf(m) === i
  );
  const messages: Array<{ role: 'system' | 'user'; content: string }> = [];
  if (params.systemPrompt) messages.push({ role: 'system', content: params.systemPrompt });
  messages.push({ role: 'user', content: params.userPrompt });

  let lastErr: unknown;
  for (const model of candidates) {
    const resp = await fetch('https://api.cohere.com/v2/chat', {
      method: 'POST',
      signal: AbortSignal.timeout(params.timeoutMs || 35000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: params.maxTokens || 2048,
      }),
    });
    const payload = (await resp.json().catch(() => ({}))) as {
      message?: { content?: Array<{ text?: string }> } | string;
    };
    if (!resp.ok) {
      const errMsg = typeof payload.message === 'string' ? payload.message : `Cohere HTTP ${resp.status}`;
      const err = new ProviderApiError({
        provider: 'openai',
        slotId: params.slotId,
        status: resp.status,
        message: errMsg,
        retryable: resp.status === 429 || resp.status >= 500,
      });
      lastErr = err;
      if (resp.status === 404 || /does not exist|not found|model/i.test(errMsg)) {
        continue;
      }
      throw err;
    }
    const msgObj = typeof payload.message === 'object' ? payload.message : undefined;
    const text = (msgObj?.content || []).map((c) => c.text || '').join('\n').trim();
    if (!text) {
      throw new ProviderApiError({
        provider: 'openai',
        slotId: params.slotId,
        status: 502,
        message: 'Cohere mengembalikan respons kosong.',
        retryable: true,
      });
    }
    return { text, model };
  }
  throw lastErr;
}

export async function callOpenAiChatRaw(params: {
  apiKey: string;
  slotId?: ApiKeySlotId;
  model?: string;
  systemPrompt?: string;
  userPrompt: string;
  jsonMode?: boolean;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<{ text: string; model: string }> {
  return callOpenAiCompatibleChatRaw({
    endpointUrl: OPENAI_COMPAT_CONFIGS.openai.endpointUrl,
    logicalProvider: 'openai',
    engineLabel: 'OpenAI',
    apiKey: params.apiKey,
    slotId: params.slotId,
    model: params.model || 'gpt-4o-mini',
    systemPrompt: params.systemPrompt,
    userPrompt: params.userPrompt,
    jsonMode: params.jsonMode,
    maxTokens: params.maxTokens,
    timeoutMs: params.timeoutMs,
  });
}

export async function callClaudeMessagesRaw(params: {
  apiKey: string;
  slotId?: ApiKeySlotId;
  model?: string;
  systemPrompt?: string;
  userPrompt: string;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<{ text: string; model: string }> {
  const candidates = [
    params.model || 'claude-sonnet-4-5',
    'claude-3-5-sonnet-latest',
    'claude-3-5-haiku-latest',
  ].filter(
    (m, i, arr) => arr.indexOf(m) === i
  );

  let lastErr: unknown;
  for (const model of candidates) {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: AbortSignal.timeout(params.timeoutMs || 45000),
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': params.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: params.maxTokens || 4096,
        ...(params.systemPrompt ? { system: params.systemPrompt } : {}),
        messages: [{ role: 'user', content: params.userPrompt }],
      }),
    });

    const payload = (await resp.json().catch(() => ({}))) as {
      content?: Array<{ type?: string; text?: string }>;
      error?: { message?: string; type?: string };
      model?: string;
    };

    if (!resp.ok) {
      const errMsg = payload.error?.message || `Anthropic HTTP ${resp.status}`;
      const err = new ProviderApiError({
        provider: 'claude',
        slotId: params.slotId,
        status: resp.status,
        message: errMsg,
        retryable: resp.status === 429 || resp.status >= 500,
      });
      lastErr = err;
      if (resp.status === 404 || /not_found|model/i.test(errMsg)) {
        continue;
      }
      throw err;
    }

    const text = (payload.content || [])
      .filter((c) => c.type === 'text' && c.text)
      .map((c) => c.text)
      .join('\n')
      .trim();

    if (!text) {
      throw new ProviderApiError({
        provider: 'claude',
        slotId: params.slotId,
        status: 502,
        message: 'Claude AI mengembalikan respons kosong.',
        retryable: true,
      });
    }

    return { text, model: payload.model || model };
  }

  throw lastErr;
}

export async function callGeminiTextRaw(params: {
  apiKey: string;
  slotId?: ApiKeySlotId;
  model?: string;
  systemPrompt?: string;
  userPrompt: string;
  jsonMode?: boolean;
  maxTokens?: number;
}): Promise<{ text: string; model: string }> {
  const model = params.model || 'gemini-4-hydrogen';
  const ai = new GoogleGenAI({
    apiKey: params.apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  const response = await ai.models.generateContent({
    model,
    contents: params.userPrompt,
    config: {
      maxOutputTokens: params.maxTokens || 6144,
      ...(model.startsWith('gemini-4')
        ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
        : {}),
      ...(params.systemPrompt ? { systemInstruction: params.systemPrompt } : {}),
      ...(params.jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  });

  const text = response.text?.trim() || '';
  if (!text) {
    throw new ProviderApiError({
      provider: 'gemini',
      slotId: params.slotId,
      status: 502,
      message: 'Gemini mengembalikan respons kosong.',
      retryable: true,
    });
  }
  return { text, model };
}

export function isModelWideHighDemandError(status: number, message: string): boolean {
  const is503 = status === 503 || /\b503\b|UNAVAILABLE/i.test(message);
  if (!is503) return false;
  return /high demand|temporarily overloaded|overloaded|model is currently experiencing/i.test(
    message
  );
}
