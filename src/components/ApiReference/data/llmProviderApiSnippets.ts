export const PROVIDER_PLACEHOLDER = '<PROVIDER>';
export const API_KEY_PLACEHOLDER = '<YOUR_API_KEY>';

export const REDACTED = '<redacted>';

export type LlmProviderApiEndpointId = 'list' | 'get' | 'saveKey' | 'switchKey' | 'deleteKey';

export type LlmProviderApiGroup = 'providers' | 'key';

export const LLM_PROVIDER_API_GROUP_LABELS: Record<LlmProviderApiGroup, string> = {
  providers: 'LLM providers and models',
  key: 'Your own LLM key',
};

export interface LlmProviderApiEndpoint {
  id: LlmProviderApiEndpointId;
  group: LlmProviderApiGroup;
  label: string;
  method: 'GET' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;

  llmProviderScoped: boolean;
  summary: string;
  curl: string;
  requestJson: string;
  requestLabel: string;
  responseJson: string;
  responseLabel: string;
}

export const LLM_PROVIDER_ITEM_FIELDS = [
  'provider',
  'name',
  'description',
  'coming_soon',
  'managed',
  'connected',
  'enabled',
  'key_source',
  'credential_fields',
  'model_count',
  'updated_at',
] as const;

export const LLM_PROVIDER_DETAIL_FIELDS = [
  ...LLM_PROVIDER_ITEM_FIELDS,
  'credentials',
  'models',
  'also_used_by',
] as const;

export const ALSO_USED_BY =
  "This is the workspace's key: chat agents, knowledge-base embeddings and memory, structured outputs, evals " +
  "and the agent builder's copilot use it too, wherever they use this provider. Changes reach them within a minute.";

const trimBase = (base: string): string => base.replace(/\/+$/, '');

const json = (value: unknown): string => JSON.stringify(value, null, 2);

const authHeader = `  -H 'api-key: ${API_KEY_PLACEHOLDER}'`;
const authHeaderCont = `${authHeader} \\`;
const jsonHeaderCont = `  -H 'Content-Type: application/json' \\`;

const dataLine = (body: unknown): string =>
  `  -d '${json(body)
    .split('\n')
    .map((line, i) => (i === 0 ? line : `  ${line}`))
    .join('\n')}'`;

const REQUEST_BODY = 'Request body';
const NO_BODY = 'No request body';
const EMPTY_REQUEST = json({});
const RESPONSE_OK = 'Response — 200 OK';
const MODELS_ABRIDGED = 'models abridged';

const UPDATED_AT = '2026-11-26T10:42:07';

const field = (name: string, label: string, required: boolean, secret: boolean) => ({
  name,
  label,
  required,
  secret,
  hint: null,
});

const openai = (connected: boolean, enabled: boolean) => ({
  provider: 'openai',
  name: 'OpenAI',
  description: "Access OpenAI's GPT models by configuring your API credentials.",
  coming_soon: false,
  managed: true,
  connected,
  enabled,
  key_source: connected && enabled ? 'workspace' : 'managed',
  credential_fields: [
    field('api_key', 'API key', true, true),
    field('base_url', 'Base URL', false, false),
    field('custom_headers', 'Custom headers', false, true),
  ],
  model_count: 12,
  updated_at: connected ? UPDATED_AT : null,
});

const azure = {
  provider: 'azure_openai',
  name: 'Azure OpenAI',
  description: 'OpenAI models on your own Azure resource.',
  coming_soon: false,
  managed: false,
  connected: false,
  enabled: false,
  key_source: 'none',
  credential_fields: [
    field('api_key', 'API key', true, true),
    field('base_url', 'Endpoint', true, false),
    field('model_map', 'Model map', false, false),
  ],
  model_count: 4,
  updated_at: null,
};

const model = {
  model: 'gpt-4o',
  description: 'Fast, capable model for real-time voice.',
  context_window: 128000,
  max_output_tokens: 16384,
  temperature: true,
  thinking: false,
  intelligence: 9,
  latency_ms: 1040,
};

const openaiDetail = (connected: boolean, enabled: boolean) => ({
  ...openai(connected, enabled),
  credentials: connected ? { enabled, updated_at: UPDATED_AT, fields: { api_key: REDACTED } } : null,
  models: [model],
  also_used_by: ALSO_USED_BY,
});

const SAVE_BODY = { credentials: { api_key: 'sk-your-openai-key' } };
const SWITCH_BODY = { enabled: false };

const bareCurl = (method: string, url: string): string => [`curl -X ${method} '${url}' \\`, authHeader].join('\n');

const jsonCurl = (method: string, url: string, body: unknown): string =>
  [`curl -X ${method} '${url}' \\`, jsonHeaderCont, authHeaderCont, dataLine(body)].join('\n');

export function buildLlmProviderApiEndpoints(opts: { baseUrl: string }): LlmProviderApiEndpoint[] {
  const base = trimBase(opts.baseUrl);
  const one = `/voice/llm_providers/${PROVIDER_PLACEHOLDER}`;
  const key = `${one}/credentials`;

  return [
    {
      id: 'list',
      group: 'providers',
      label: 'List LLM providers',
      method: 'GET',
      path: '/voice/llm_providers',
      llmProviderScoped: false,
      summary:
        "The language-model providers a voice agent can run, as the Models page lists them, and whether this workspace can use each one now. `key_source` is what a call would use: `workspace` (your own key, saved and enabled), `managed` (the platform's) or `none`, which fails the call. Every provider reads `none` while the plan isn't active. `credential_fields` are the fields Save key takes, named as calls read them: Bedrock's are `aws_access_key_id`, `aws_secret_access_key` and `aws_region`, Vertex's `gcp_project`, `gcp_location` and `service_account_json`. `provider` is the id an agent names in `llm.provider`.",
      curl: bareCurl('GET', `${base}/voice/llm_providers`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: `${RESPONSE_OK}, providers abridged`,
      responseJson: json({
        status: 'success',
        plan_uses_own_keys: true,
        count: 2,
        providers: [azure, openai(true, true)],
      }),
    },
    {
      id: 'get',
      group: 'providers',
      label: 'Get LLM provider',
      method: 'GET',
      path: one,
      llmProviderScoped: true,
      summary:
        "One provider: its models, as List LLM models gives them, and your saved key. Secrets (`api_key`, `custom_headers`, the AWS keys and the service account) read back as `<redacted>`; `credentials` is null while no key is saved. The key described is Production's, which calls use. `also_used_by` says what else in the workspace uses it.",
      curl: bareCurl('GET', `${base}${one}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: `${RESPONSE_OK}, ${MODELS_ABRIDGED}`,
      responseJson: json({ status: 'success', provider: openaiDetail(true, true) }),
    },
    {
      id: 'saveKey',
      group: 'key',
      label: 'Save key',
      method: 'PUT',
      path: key,
      llmProviderScoped: true,
      summary:
        "Save your workspace's own key for the provider, or change it. It is the workspace's key: chat agents, knowledge-base embeddings and memory, structured outputs, evals and the agent builder's copilot use it too. Send only the fields you change: a field left out, or sent as `<redacted>`, keeps its saved value. A new `api_key` is checked with the provider first, and a rejected one is a 422 with nothing saved; Bedrock and Vertex have no check, so their key is saved with `verified: false` and a wrong one fails on the first call. `base_url` must be https on a public host, and moving it to another host needs the saved key sent again. Saving switches the key on. A plan on the platform's managed keys can't call this (403), and a provider marked `coming_soon` is a 409. `created` is true, with a 201, for a first save.",
      curl: jsonCurl('PUT', `${base}${key}`, SAVE_BODY),
      requestLabel: REQUEST_BODY,
      requestJson: json(SAVE_BODY),
      responseLabel: `Response — 201 Created (200 on a change), ${MODELS_ABRIDGED}`,
      responseJson: json({ status: 'success', created: true, verified: true, provider: openaiDetail(true, true) }),
    },
    {
      id: 'switchKey',
      group: 'key',
      label: 'Enable or disable key',
      method: 'PATCH',
      path: key,
      llmProviderScoped: true,
      summary:
        "Switch your saved key off or back on, as the page's Enable / Disable does, in every environment. While it is off, calls use the platform's key if it has one (`key_source` shows which). A key limited to some agents can't switch it off (403), as with a delete, since chat agents and knowledge bases use it too; switching it on isn't limited. A provider with no saved key is a 404.",
      curl: jsonCurl('PATCH', `${base}${key}`, SWITCH_BODY),
      requestLabel: REQUEST_BODY,
      requestJson: json(SWITCH_BODY),
      responseLabel: `${RESPONSE_OK}, ${MODELS_ABRIDGED}`,
      responseJson: json({ status: 'success', provider: openaiDetail(true, false) }),
    },
    {
      id: 'deleteKey',
      group: 'key',
      label: 'Delete key',
      method: 'DELETE',
      path: key,
      llmProviderScoped: true,
      summary:
        "Remove your saved key (Production), as Reset configuration does. Calls, chat agents and the rest then use the platform's key if it has one, or fail. A key limited to some agents can't delete it (403), since chat agents and knowledge bases use it too. A provider with no saved key is a 404.",
      curl: bareCurl('DELETE', `${base}${key}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: `${RESPONSE_OK}, ${MODELS_ABRIDGED}`,
      responseJson: json({ status: 'success', provider: openaiDetail(false, false) }),
    },
  ];
}
