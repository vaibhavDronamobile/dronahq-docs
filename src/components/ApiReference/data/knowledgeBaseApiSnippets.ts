import { IDEMPOTENCY_KEY_PLACEHOLDER } from './campaignApiSnippets';

export const KB_NAME_PLACEHOLDER = '<KNOWLEDGE_BASE_NAME>';
export const TITLE_PLACEHOLDER = '<TITLE>';
export const FILE_NAME_PLACEHOLDER = '<FILE_NAME>';
export const API_KEY_PLACEHOLDER = '<YOUR_API_KEY>';

export type KnowledgeBaseApiEndpointId =
  | 'list'
  | 'models'
  | 'get'
  | 'search'
  | 'create'
  | 'delete'
  | 'sources'
  | 'addText'
  | 'deleteText'
  | 'addQa'
  | 'deleteQa'
  | 'uploadFiles'
  | 'deleteFile';

export type KnowledgeBaseApiGroup = 'knowledgeBases' | 'sources';

export interface KnowledgeBaseApiEndpoint {
  id: KnowledgeBaseApiEndpointId;
  group: KnowledgeBaseApiGroup;
  label: string;
  method: 'GET' | 'POST' | 'DELETE';
  path: string;

  placeholders: string[];
  summary: string;
  curl: string;
  requestJson: string;
  requestLabel: string;
  responseJson: string;
  responseLabel: string;
}

export const KNOWLEDGE_BASE_ITEM_FIELDS = [
  'name',
  'embedding_model',
  'source_count',
  'size',
  'created_at',
  'updated_at',
] as const;

export const SEARCH_RESULT_FIELDS = ['text', 'relevance', 'similarity', 'source', 'chunk_index'] as const;

const trimBase = (base: string): string => base.replace(/\/+$/, '');

const json = (value: unknown): string => JSON.stringify(value, null, 2);

const authHeader = `  -H 'api-key: ${API_KEY_PLACEHOLDER}'`;
const authHeaderCont = `${authHeader} \\`;
const jsonHeaderCont = `  -H 'Content-Type: application/json' \\`;
const idempotencyHeader = `  -H 'Idempotency-Key: ${IDEMPOTENCY_KEY_PLACEHOLDER}' \\`;

const dataLine = (body: unknown): string =>
  `  -d '${json(body)
    .split('\n')
    .map((line, i) => (i === 0 ? line : `  ${line}`))
    .join('\n')}'`;

const REQUEST_BODY = 'Request body';
const NO_BODY = 'No request body';
const FORM_FIELDS = 'Form fields (multipart/form-data)';
const EMPTY_REQUEST = json({});
const RESPONSE_OK = 'Response — 200 OK';
const RESPONSE_CREATED = 'Response — 201 Created';
const RESPONSE_ACCEPTED = 'Response — 202 Accepted';

const kbItem = (name: string, sources: number, size: number) => ({
  name,
  embedding_model: 'text-embedding-3-small',
  source_count: sources,
  size,
  created_at: '2026-11-17T09:30:00Z',
  updated_at: '2026-11-17T10:05:12Z',
});

const CREATE_BODY = { name: 'support_faq', embedding_model: 'text-embedding-3-small' };
const TEXT_BODY = {
  title: 'Refund policy',
  text: 'Orders can be refunded within 30 days of delivery.',
  chunk_size: 2500,
  chunk_overlap: 375,
};
const QA_BODY = {
  title: 'Opening hours',
  questions: ['When are you open?', 'What are your hours?'],
  answer: 'Monday to Friday, 9 am to 6 pm IST.',
};
const SEARCH_SETTINGS = { top_k_results: 7, score_threshold: 0.3, retrieval_type: 'basic' };
const SEARCH_BODY = { query: 'Can I still get a refund after two weeks?', ...SEARCH_SETTINGS };

const bareCurl = (method: string, url: string): string => [`curl -X ${method} '${url}' \\`, authHeader].join('\n');

const jsonCurl = (url: string, body: unknown, ...headers: string[]): string =>
  [`curl -X POST '${url}' \\`, ...headers, jsonHeaderCont, authHeaderCont, dataLine(body)].join('\n');

const sourceDeleted = (type: string, name: string, message: string) =>
  json({ status: 'success', message, knowledge_base: KB_NAME_PLACEHOLDER, source: { type, name } });

export function buildKnowledgeBaseApiEndpoints(opts: { baseUrl: string }): KnowledgeBaseApiEndpoint[] {
  const base = trimBase(opts.baseUrl);
  const root = `${base}/knowledge_bases`;
  const one = `/knowledge_bases/${KB_NAME_PLACEHOLDER}`;
  const sources = `${one}/sources`;

  return [
    {
      id: 'list',
      group: 'knowledgeBases',
      label: 'List knowledge bases',
      method: 'GET',
      path: '/knowledge_bases',
      placeholders: [],
      summary:
        "The workspace's knowledge bases, newest first. `limit` (1–1000, default 100) and `offset` page them: keep going while `has_more` is true. `total_count` counts all of them.",
      curl: bareCurl('GET', `${root}?limit=100&offset=0`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        total_count: 2,
        limit: 100,
        offset: 0,
        has_more: false,
        knowledge_bases: [kbItem('support_faq', 3, 48210), kbItem('product_docs', 0, 0)],
      }),
    },
    {
      id: 'models',
      group: 'knowledgeBases',
      label: 'List embedding models',
      method: 'GET',
      path: '/knowledge_bases/embedding_models',
      placeholders: [],
      summary:
        'The models a knowledge base can embed its sources with. Send one as `embedding_model` when you create a knowledge base; `default_model` is used when you leave it out.',
      curl: bareCurl('GET', `${root}/embedding_models`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        default_model: 'text-embedding-3-small',
        models: [
          {
            model: 'text-embedding-3-small',
            provider: 'openai',
            provider_display_name: 'OpenAI',
            description: '…',
            available: true,
          },
        ],
      }),
    },
    {
      id: 'get',
      group: 'knowledgeBases',
      label: 'Get knowledge base',
      method: 'GET',
      path: one,
      placeholders: [KB_NAME_PLACEHOLDER],
      summary: 'One knowledge base, in the same shape as an item of List knowledge bases.',
      curl: bareCurl('GET', `${base}${one}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', knowledge_base: kbItem(KB_NAME_PLACEHOLDER, 3, 48210) }),
    },
    {
      id: 'search',
      group: 'knowledgeBases',
      label: 'Search knowledge base',
      method: 'POST',
      path: `${one}/search`,
      placeholders: [KB_NAME_PLACEHOLDER],
      summary:
        "What an agent's lookup would find for `query`, best first. Run it before you attach the knowledge base, to see what callers will get, and to try the settings an agent would use: `top_k_results`, `score_threshold` and `retrieval_type` are the ones in the agent's `config.knowledge_base.config`. It spends AI credits, as a lookup in a call does. `score_threshold` filters on `similarity`; `relevance` orders the results once they are reranked, and is null when `reranked` is false. A result's `source` is named as List sources names it.",
      curl: jsonCurl(`${base}${one}/search`, SEARCH_BODY),
      requestLabel: REQUEST_BODY,
      requestJson: json(SEARCH_BODY),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        knowledge_base: KB_NAME_PLACEHOLDER,
        query: SEARCH_BODY.query,
        settings: SEARCH_SETTINGS,
        reranked: true,
        results: [
          {
            text: 'Orders can be refunded within 30 days of delivery.',
            relevance: 0.93,
            similarity: 0.71,
            source: { type: 'text', name: 'Refund policy' },
            chunk_index: 0,
          },
          {
            text: 'Refunds go back to the original payment method within 5 working days.',
            relevance: 0.48,
            similarity: 0.56,
            source: { type: 'file', name: 'handbook.pdf' },
            chunk_index: 12,
          },
        ],
      }),
    },
    {
      id: 'create',
      group: 'knowledgeBases',
      label: 'Create knowledge base',
      method: 'POST',
      path: '/knowledge_bases',
      placeholders: [],
      summary:
        "Create an empty knowledge base. Its name is its id: letters, numbers, `_` and `-`, and it can't be changed. Its embedding model can't be changed either, and an agent can only use knowledge bases that share one. A name already in use is a 409. Send an `Idempotency-Key` so that a retry after a timeout gets the first response back, not that 409.",
      curl: jsonCurl(root, CREATE_BODY, idempotencyHeader),
      requestLabel: REQUEST_BODY,
      requestJson: json(CREATE_BODY),
      responseLabel: RESPONSE_CREATED,
      responseJson: json({ status: 'success', knowledge_base: kbItem('support_faq', 0, 0) }),
    },
    {
      id: 'delete',
      group: 'knowledgeBases',
      label: 'Delete knowledge base',
      method: 'DELETE',
      path: one,
      placeholders: [KB_NAME_PLACEHOLDER],
      summary:
        "Delete the knowledge base and every source in it, permanently. Agents that use it keep its name in their settings: remove it from them first. A key limited to some agents can't delete a knowledge base that other agents use (403).",
      curl: bareCurl('DELETE', `${base}${one}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        message: `Collection '${KB_NAME_PLACEHOLDER}' deleted successfully`,
        name: KB_NAME_PLACEHOLDER,
      }),
    },
    {
      id: 'sources',
      group: 'sources',
      label: 'List sources',
      method: 'GET',
      path: sources,
      placeholders: [KB_NAME_PLACEHOLDER],
      summary:
        "The knowledge base's sources. `source_type` narrows them to `file`, `qa`, `text`, `website` or `google_drive`; `limit` (1–1000, default 100) and `offset` page them: keep going while `has_more` is true. `total_count` counts all that match. An uploaded file is `processing` until it is `ready`, or `failed` with an `error`.",
      curl: bareCurl('GET', `${base}${sources}?source_type=all&limit=100&offset=0`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        knowledge_base: KB_NAME_PLACEHOLDER,
        total_count: 2,
        limit: 100,
        offset: 0,
        has_more: false,
        sources: [
          {
            type: 'text',
            name: 'Refund policy',
            status: 'ready',
            size: 51,
            created_at: '2026-11-17T09:31:02Z',
            updated_at: '2026-11-17T09:31:02Z',
          },
          {
            type: 'file',
            name: 'handbook.pdf',
            status: 'processing',
            size: null,
            created_at: '2026-11-17T10:05:12Z',
            updated_at: '2026-11-17T10:05:12Z',
          },
        ],
      }),
    },
    {
      id: 'addText',
      group: 'sources',
      label: 'Add text',
      method: 'POST',
      path: `${sources}/text`,
      placeholders: [KB_NAME_PLACEHOLDER],
      summary:
        'Add a text entry. It is chunked and embedded before the response comes back. A title already in the knowledge base is a 409.',
      curl: jsonCurl(`${base}${sources}/text`, TEXT_BODY),
      requestLabel: REQUEST_BODY,
      requestJson: json(TEXT_BODY),
      responseLabel: RESPONSE_CREATED,
      responseJson: json({
        status: 'success',
        knowledge_base: KB_NAME_PLACEHOLDER,
        source: { type: 'text', name: 'Refund policy' },
      }),
    },
    {
      id: 'deleteText',
      group: 'sources',
      label: 'Delete text',
      method: 'DELETE',
      path: `${sources}/text/${TITLE_PLACEHOLDER}`,
      placeholders: [KB_NAME_PLACEHOLDER, TITLE_PLACEHOLDER],
      summary: 'Delete a text entry by its title.',
      curl: bareCurl('DELETE', `${base}${sources}/text/${TITLE_PLACEHOLDER}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: sourceDeleted(
        'text',
        TITLE_PLACEHOLDER,
        `Successfully deleted text entry '${TITLE_PLACEHOLDER}' (1 entries removed)`
      ),
    },
    {
      id: 'addQa',
      group: 'sources',
      label: 'Add Q&A',
      method: 'POST',
      path: `${sources}/qa`,
      placeholders: [KB_NAME_PLACEHOLDER],
      summary:
        'Add one answer with the questions that should find it. Embedded before the response comes back. A title already in the knowledge base is a 409.',
      curl: jsonCurl(`${base}${sources}/qa`, QA_BODY),
      requestLabel: REQUEST_BODY,
      requestJson: json(QA_BODY),
      responseLabel: RESPONSE_CREATED,
      responseJson: json({
        status: 'success',
        knowledge_base: KB_NAME_PLACEHOLDER,
        source: { type: 'qa', name: 'Opening hours' },
      }),
    },
    {
      id: 'deleteQa',
      group: 'sources',
      label: 'Delete Q&A',
      method: 'DELETE',
      path: `${sources}/qa/${TITLE_PLACEHOLDER}`,
      placeholders: [KB_NAME_PLACEHOLDER, TITLE_PLACEHOLDER],
      summary: 'Delete a Q&A entry by its title.',
      curl: bareCurl('DELETE', `${base}${sources}/qa/${TITLE_PLACEHOLDER}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: sourceDeleted(
        'qa',
        TITLE_PLACEHOLDER,
        `Successfully deleted QA entry '${TITLE_PLACEHOLDER}' (2 entries removed)`
      ),
    },
    {
      id: 'uploadFiles',
      group: 'sources',
      label: 'Upload files',
      method: 'POST',
      path: `${sources}/files`,
      placeholders: [KB_NAME_PLACEHOLDER],
      summary:
        'Upload up to 5 files, one `file` field each. Each accepted file is processed in the background: poll List sources for its `status`. A file already in the knowledge base is listed under `failed`; when every file fails that way it is a 409.',
      curl: [
        `curl -X POST '${base}${sources}/files' \\`,
        authHeaderCont,
        `  -F 'file=@./handbook.pdf' \\`,
        `  -F 'chunk_size=2500'`,
      ].join('\n'),
      requestLabel: FORM_FIELDS,
      requestJson: json({ file: 'handbook.pdf', chunk_size: 2500, chunk_overlap: 375, force_ocr: false }),
      responseLabel: RESPONSE_ACCEPTED,
      responseJson: json({
        status: 'success',
        knowledge_base: KB_NAME_PLACEHOLDER,
        accepted: [{ type: 'file', name: 'handbook.pdf', status: 'processing' }],
        failed: [],
      }),
    },
    {
      id: 'deleteFile',
      group: 'sources',
      label: 'Delete file',
      method: 'DELETE',
      path: `${sources}/files/${FILE_NAME_PLACEHOLDER}`,
      placeholders: [KB_NAME_PLACEHOLDER, FILE_NAME_PLACEHOLDER],
      summary: 'Delete an uploaded file and everything embedded from it.',
      curl: bareCurl('DELETE', `${base}${sources}/files/${FILE_NAME_PLACEHOLDER}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: sourceDeleted(
        'file',
        FILE_NAME_PLACEHOLDER,
        `Successfully deleted document '${FILE_NAME_PLACEHOLDER}'`
      ),
    },
  ];
}
