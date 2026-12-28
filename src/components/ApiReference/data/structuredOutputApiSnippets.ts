import { IDEMPOTENCY_KEY_PLACEHOLDER } from './campaignApiSnippets';

export const OUTPUT_ID_PLACEHOLDER = '<OUTPUT_ID>';
export const LIBRARY_ID_PLACEHOLDER = '<LIBRARY_ID>';

export const CALL_ID_PLACEHOLDER = '<CALL_ID>';
export const API_KEY_PLACEHOLDER = '<YOUR_API_KEY>';

export type StructuredOutputApiEndpointId =
  | 'list'
  | 'get'
  | 'create'
  | 'update'
  | 'delete'
  | 'duplicate'
  | 'library'
  | 'libraryEntry'
  | 'testRun';

export type StructuredOutputApiGroup = 'structuredOutputs' | 'library';

export interface StructuredOutputApiEndpoint {
  id: StructuredOutputApiEndpointId;
  group: StructuredOutputApiGroup;
  label: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;

  placeholders: string[];
  summary: string;
  curl: string;
  requestJson: string;
  requestLabel: string;
  responseJson: string;
  responseLabel: string;
}

export const STRUCTURED_OUTPUT_ITEM_FIELDS = [
  'output_id',
  'name',
  'description',
  'schema_type',
  'input_type',
  'schema_config',
  'advanced_settings',
  'linked_agents_count',
  'created_by',
  'created_at',
  'updated_by',
  'updated_at',
] as const;

export const LIBRARY_ITEM_FIELDS = [
  'output_id',
  'name',
  'description',
  'schema_type',
  'input_type',
  'schema_config',
  'advanced_settings',
  'channels',
] as const;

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
const EMPTY_REQUEST = json({});
const RESPONSE_OK = 'Response — 200 OK';
const RESPONSE_CREATED = 'Response — 201 Created';

const DEFAULT_AI = { ai_provider: 'openai', ai_model: 'gpt-4o-mini', temperature: null, max_tokens: null };

const LEAD_CONFIG = {
  instruction: 'Classify the lead by their interest and readiness to buy.',
  enum: ['hot', 'warm', 'cold'],
  enum_descriptions: { hot: 'asked to proceed, or gave a buying timeline under 30 days' },
};

const CREATE_BODY = {
  name: 'Lead temperature',
  description: 'How ready the caller is to buy.',
  schema_type: 'enum',
  input_type: 'ai',
  schema_config: LEAD_CONFIG,
};

const UPDATE_BODY = {
  description: 'How ready the caller is to buy, from the whole call.',
  advanced_settings: { temperature: 0.2 },
};

const TEST_RUN_BODY = {
  agent_type: 'voice',
  run_id: CALL_ID_PLACEHOLDER,
  output_id: OUTPUT_ID_PLACEHOLDER,
};

const outputItem = (outputId: string, overrides: Record<string, unknown> = {}) => ({
  output_id: outputId,
  name: 'Lead temperature',
  description: 'How ready the caller is to buy.',
  schema_type: 'enum',
  input_type: 'ai',
  schema_config: LEAD_CONFIG,
  advanced_settings: DEFAULT_AI,
  linked_agents_count: 2,
  created_by: 'api-key:crm-sync',
  created_at: '2026-11-17T09:30:00',
  updated_by: 'api-key:crm-sync',
  updated_at: '2026-11-17T10:05:12',
  ...overrides,
});

const libraryItem = {
  output_id: 'LSO-1',
  name: 'Customer Name',
  description: 'Name of the contacted user, learner, parent or customer, extracted only when clearly stated.',
  schema_type: 'string',
  input_type: 'ai',
  schema_config: { instruction: 'Extract the name of the contacted user, learner, parent or customer. …' },
  advanced_settings: DEFAULT_AI,
  channels: ['voice', 'chat'],
};

const bareCurl = (method: string, url: string): string => [`curl -X ${method} '${url}' \\`, authHeader].join('\n');

const jsonCurl = (method: string, url: string, body: unknown, ...headers: string[]): string =>
  [`curl -X ${method} '${url}' \\`, ...headers, jsonHeaderCont, authHeaderCont, dataLine(body)].join('\n');

export function buildStructuredOutputApiEndpoints(opts: { baseUrl: string }): StructuredOutputApiEndpoint[] {
  const base = trimBase(opts.baseUrl);
  const root = `${base}/structured_outputs`;
  const one = `/structured_outputs/${OUTPUT_ID_PLACEHOLDER}`;
  const libraryOne = `/structured_outputs/library/${LIBRARY_ID_PLACEHOLDER}`;
  const newId = '8b0c6a52-3e1d-4c7f-9f2a-61d4e8b3c0a7';

  return [
    {
      id: 'list',
      group: 'structuredOutputs',
      label: 'List structured outputs',
      method: 'GET',
      path: '/structured_outputs',
      placeholders: [],
      summary:
        "The workspace's structured outputs, newest first. `limit` (1–1000, default 100) and `offset` page them: keep going while `has_more` is true. `total_count` counts all of them. The shipped library is separate.",
      curl: bareCurl('GET', `${root}?limit=100&offset=0`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        total_count: 1,
        limit: 100,
        offset: 0,
        has_more: false,
        structured_outputs: [outputItem(OUTPUT_ID_PLACEHOLDER)],
      }),
    },
    {
      id: 'get',
      group: 'structuredOutputs',
      label: 'Get structured output',
      method: 'GET',
      path: one,
      placeholders: [OUTPUT_ID_PLACEHOLDER],
      summary: 'One structured output, in the same shape as an item of List structured outputs.',
      curl: bareCurl('GET', `${base}${one}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', structured_output: outputItem(OUTPUT_ID_PLACEHOLDER) }),
    },
    {
      id: 'create',
      group: 'structuredOutputs',
      label: 'Create structured output',
      method: 'POST',
      path: '/structured_outputs',
      placeholders: [],
      summary:
        "Create a structured output. It is linked to no agent: add its `output_id` to a voice agent's `config.structured_outputs_json` with Update voice agent, or link it in the builder. Left out, `advanced_settings` uses the default model. Send an `Idempotency-Key`: without one, a retry after a timeout makes a second output.",
      curl: jsonCurl('POST', root, CREATE_BODY, idempotencyHeader),
      requestLabel: REQUEST_BODY,
      requestJson: json(CREATE_BODY),
      responseLabel: RESPONSE_CREATED,
      responseJson: json({
        status: 'success',
        structured_output: outputItem(newId, { linked_agents_count: 0, updated_at: '2026-11-17T09:30:00' }),
      }),
    },
    {
      id: 'update',
      group: 'structuredOutputs',
      label: 'Update structured output',
      method: 'PATCH',
      path: one,
      placeholders: [OUTPUT_ID_PLACEHOLDER],
      summary:
        'Change only what you send. `schema_config` is replaced whole; `advanced_settings` is merged onto the stored settings. Every agent using the output extracts with the new definition from its next call or chat, published ones included.',
      curl: jsonCurl('PATCH', `${base}${one}`, UPDATE_BODY),
      requestLabel: REQUEST_BODY,
      requestJson: json(UPDATE_BODY),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        structured_output: outputItem(OUTPUT_ID_PLACEHOLDER, {
          description: UPDATE_BODY.description,
          advanced_settings: { ...DEFAULT_AI, temperature: 0.2 },
        }),
      }),
    },
    {
      id: 'delete',
      group: 'structuredOutputs',
      label: 'Delete structured output',
      method: 'DELETE',
      path: one,
      placeholders: [OUTPUT_ID_PLACEHOLDER],
      summary:
        "Delete the structured output, permanently. Agents that use it keep its id and stop extracting it; `linked_agents_count` says how many. A key limited to some agents can't delete an output that other agents use (403).",
      curl: bareCurl('DELETE', `${base}${one}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', output_id: OUTPUT_ID_PLACEHOLDER, linked_agents_count: 2 }),
    },
    {
      id: 'duplicate',
      group: 'structuredOutputs',
      label: 'Duplicate structured output',
      method: 'POST',
      path: `${one}/duplicate`,
      placeholders: [OUTPUT_ID_PLACEHOLDER],
      summary:
        'Copy a structured output, or a library entry by its `LSO-` id, into a new one you can edit. The copy is linked to no agent. A workspace output\'s copy is named "Copy of" the original; a library entry\'s keeps its name. Send an `Idempotency-Key`: without one, a retry after a timeout makes a second copy.',
      curl: [`curl -X POST '${base}${one}/duplicate' \\`, idempotencyHeader, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_CREATED,
      responseJson: json({
        status: 'success',
        structured_output: outputItem(newId, { name: 'Copy of Lead temperature', linked_agents_count: 0 }),
      }),
    },
    {
      id: 'testRun',
      group: 'structuredOutputs',
      label: 'Test a structured output',
      method: 'POST',
      path: '/structured_outputs/test_runs',
      placeholders: [],
      summary:
        "Run one structured output over a finished voice call or chat run and get the result back, without changing any agent. Send a saved one as `output_id` (a library id works too) or an unsaved definition as `structured_output`. It runs for real, so an `ai` output uses AI credits. A key limited to some agents can only test against its own agents' calls and runs.",
      curl: jsonCurl('POST', `${root}/test_runs`, TEST_RUN_BODY),
      requestLabel: REQUEST_BODY,
      requestJson: json(TEST_RUN_BODY),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        test_run_id: '5d2e9c41-0a7b-4b6f-8e13-9f0c2a7d4b58',
        result: 'hot',
        error: null,
        rejected_value: null,
        notes: [],
      }),
    },
    {
      id: 'library',
      group: 'library',
      label: 'List library',
      method: 'GET',
      path: '/structured_outputs/library',
      placeholders: [],
      summary:
        'The ready-made structured outputs that ship with the product. Link one to a voice agent by its `LSO-` id as it is, or duplicate it to edit a copy. `channels` says which agent types the builder offers it on; `channel` filters to one.',
      curl: bareCurl('GET', `${root}/library?channel=voice`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', total_count: 1, library: [libraryItem] }),
    },
    {
      id: 'libraryEntry',
      group: 'library',
      label: 'Get library entry',
      method: 'GET',
      path: libraryOne,
      placeholders: [LIBRARY_ID_PLACEHOLDER],
      summary: 'One library entry, in the same shape as an item of List library.',
      curl: bareCurl('GET', `${base}${libraryOne}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', structured_output: libraryItem }),
    },
  ];
}
