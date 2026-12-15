import type {
  AiProviderId,
  ApiKeySlotId,
  ErlanggaCmsPost,
  FiveGateQcReport,
} from '../src/types/erlanggaCms.ts';
import type { FaseFCatalogChapter } from '../src/data/tjktFaseFCatalog.ts';
import {
  buildQuizMaterialDigest,
  runFiveGateErlanggaPipeline,
} from './fiveGatePipeline.ts';
import type { DetectedAiEngine, SmartRetryAttemptTrace } from './aiKeyPool.ts';

export { buildQuizMaterialDigest };

export interface FaseFChapterGenInput {
  id: string;
  bookNumber: number;
  bookTitle: string;
  nomorBab: string;
  title: string;
  focus: string;
  mapel: string;
  diagramHint?: string;
  subBabOutline?: string[];
  labels?: string[];
  includeHeroSvg?: boolean;
  preferredProvider?: 'auto' | AiProviderId;
  allowCrossProviderFailover?: boolean;
  disabledSlots?: Set<string>;
  svgSystemInstruction: string;
  scopeSvgDefsIds: (svg: string) => string;
  catalogItem?: FaseFCatalogChapter;
  onLog?: (event: {
    stage: 'materi_seo' | 'visual_svg' | 'qa_bank_soal' | 'qa_auditor' | 'fase_f_generator';
    status: 'running' | 'failover' | 'success' | 'error';
    provider: AiProviderId;
    slotId: ApiKeySlotId | string;
    engine?: DetectedAiEngine;
    model?: string;
    message: string;
  }) => void;
}

export interface FaseFChapterGenOutput {
  post: ErlanggaCmsPost;
  fiveGateQc: FiveGateQcReport;
  modelUsed: string;
  primaryEngine: DetectedAiEngine;
  primarySlotId: ApiKeySlotId;
  traces: SmartRetryAttemptTrace[];
}

export async function generateCompleteFaseFChapter(
  input: FaseFChapterGenInput
): Promise<FaseFChapterGenOutput> {
  const result = await runFiveGateErlanggaPipeline({
    id: input.id,
    bookNumber: input.bookNumber,
    bookTitle: input.bookTitle,
    nomorBab: input.nomorBab,
    title: input.title,
    focus: input.focus,
    mapel: input.mapel,
    diagramHint: input.diagramHint,
    subBabOutline: input.subBabOutline,
    labels: input.labels,
    includeHeroSvg: input.includeHeroSvg,
    preferredProvider: input.preferredProvider,
    allowCrossProviderFailover: input.allowCrossProviderFailover,
    disabledSlots: input.disabledSlots,
    svgSystemInstruction: input.svgSystemInstruction,
    scopeSvgDefsIds: input.scopeSvgDefsIds,
    catalogItem: input.catalogItem,
    onLog: input.onLog
      ? (evt) => {
          input.onLog!({
            ...evt,
            stage: evt.stage === 'legacy_remaster' ? 'fase_f_generator' : evt.stage,
          });
        }
      : undefined,
  });

  return {
    post: result.post,
    fiveGateQc: result.fiveGateQc,
    modelUsed: result.modelUsed,
    primaryEngine: result.primaryEngine,
    primarySlotId: result.primarySlotId,
    traces: result.traces,
  };
}
