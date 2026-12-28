import type { ApiParam } from '../types';
import type { KnowledgeBaseApiEndpointId } from './knowledgeBaseApiSnippets';

const NAME: ApiParam = {
  name: 'name',
  in: 'path',
  type: 'string',
  required: true,
  description: "From List knowledge bases. Another workspace's knowledge base is a 404.",
};

const TITLE: ApiParam = {
  name: 'title',
  in: 'path',
  type: 'string',
  required: true,
  description: "The entry's title, as List sources shows it under `name`. URL-encode it.",
};

const chunking = (where: 'body' | 'form'): ApiParam[] => [
  {
    name: 'chunk_size',
    in: where,
    type: 'integer',
    required: false,
    description: 'Characters per chunk, 100–8000. Default 2500.',
  },
  {
    name: 'chunk_overlap',
    in: where,
    type: 'integer',
    required: false,
    description: 'Characters each chunk repeats from the previous one. Smaller than `chunk_size`; default 15% of it.',
  },
];

const PAGING: ApiParam[] = [
  { name: 'limit', in: 'query', type: 'integer', required: false, description: '1–1000. Default 100.' },
  {
    name: 'offset',
    in: 'query',
    type: 'integer',
    required: false,
    description: 'How many to skip. Default 0. Keep paging while `has_more` is true.',
  },
];

const IDEMPOTENCY_KEY: ApiParam = {
  name: 'Idempotency-Key',
  in: 'header',
  type: 'string',
  required: false,
  description:
    'Any unique value. If the request times out, send it again with the same value: you get the first response back instead of a 409 for the name. Up to 255 characters; kept 24 hours.',
};

export const KNOWLEDGE_BASE_API_PARAMS: Record<KnowledgeBaseApiEndpointId, ApiParam[]> = {
  list: PAGING,
  models: [],
  get: [NAME],
  search: [
    NAME,
    {
      name: 'query',
      in: 'body',
      type: 'string',
      required: true,
      description: 'What a caller might ask. Up to 2000 characters.',
    },
    {
      name: 'top_k_results',
      in: 'body',
      type: 'integer',
      required: false,
      description: 'How many results, 1–50. Default 7, as for an agent.',
    },
    {
      name: 'score_threshold',
      in: 'body',
      type: 'number',
      required: false,
      description: '0–1. Chunks with a lower `similarity` are left out. Default 0.3.',
    },
    {
      name: 'retrieval_type',
      in: 'body',
      type: 'string',
      required: false,
      description: '`basic` (default), `mmr` or `hyde`, run as the agent runs them.',
    },
  ],
  create: [
    IDEMPOTENCY_KEY,
    {
      name: 'name',
      in: 'body',
      type: 'string',
      required: true,
      description:
        "Letters, numbers, `_` and `-`, up to 255 characters. It is the knowledge base's id and can't be changed. `embedding_models` is reserved.",
    },
    {
      name: 'embedding_model',
      in: 'body',
      type: 'string',
      required: false,
      description: 'A `model` from List embedding models. Leave it out for `default_model`.',
    },
  ],
  delete: [NAME],
  sources: [
    NAME,
    {
      name: 'source_type',
      in: 'query',
      type: 'string',
      required: false,
      description: '`all` (default), `file`, `qa`, `text`, `website` or `google_drive`.',
    },
    ...PAGING,
  ],
  addText: [
    NAME,
    {
      name: 'title',
      in: 'body',
      type: 'string',
      required: true,
      description: 'Unique in the knowledge base. Up to 255 characters.',
    },
    {
      name: 'text',
      in: 'body',
      type: 'string',
      required: true,
      description: 'The content. Markdown headings are kept with their sections.',
    },
    ...chunking('body'),
  ],
  deleteText: [NAME, TITLE],
  addQa: [
    NAME,
    {
      name: 'title',
      in: 'body',
      type: 'string',
      required: true,
      description: 'Unique in the knowledge base. Up to 255 characters.',
    },
    {
      name: 'questions',
      in: 'body',
      type: 'array of strings',
      required: true,
      description: '1 to 100 ways someone might ask.',
    },
    {
      name: 'answer',
      in: 'body',
      type: 'string',
      required: true,
      description: 'The answer the questions should find.',
    },
    ...chunking('body'),
  ],
  deleteQa: [NAME, TITLE],
  uploadFiles: [
    NAME,
    {
      name: 'file',
      in: 'form',
      type: 'file',
      required: true,
      description:
        'Repeat the field for each file, up to 5. A name already in the knowledge base fails; one with `/`, `\\` or `:` is refused.',
    },
    ...chunking('form'),
    {
      name: 'force_ocr',
      in: 'form',
      type: 'boolean',
      required: false,
      description: 'Run OCR on every page of a PDF. Slower; for scans and poor-quality text.',
    },
  ],
  deleteFile: [
    NAME,
    {
      name: 'file_name',
      in: 'path',
      type: 'string',
      required: true,
      description: "The file's name, as List sources shows it. URL-encode it.",
    },
  ],
};
