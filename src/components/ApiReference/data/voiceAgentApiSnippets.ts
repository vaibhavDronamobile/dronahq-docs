import { API_KEY_PLACEHOLDER, IDEMPOTENCY_KEY_PLACEHOLDER } from './campaignApiSnippets';

export const AGENT_UUID_PLACEHOLDER = '<AGENT_UUID>';

export const EXAMPLE_NEW_AGENT_UUID = '3b7e1c2a-5d4f-4e8a-9b6c-0f1e2d3c4b5a';

export const EXAMPLE_COPY_AGENT_UUID = '8d2f4a6c-0b1e-4c3d-9e5f-7a8b9c0d1e2f';

export const VARIABLE_NAME_PLACEHOLDER = '<NAME>';

export const WEBHOOK_HOOK_PLACEHOLDER = '<HOOK>';

export const VERSION_UUID_PLACEHOLDER = '<VERSION_UUID>';

export const FOLDER_UUID_PLACEHOLDER = '<FOLDER_UUID>';

export const EXAMPLE_FOLDER_UUID = '9a4c6e8b-2d1f-4b3a-8c5e-7f9a1b3c5d7e';

export type VoiceAgentApiEndpointId =
  | 'agents-list'
  | 'agent-create'
  | 'agent-duplicate'
  | 'agent-get'
  | 'agent-update'
  | 'agent-delete'
  | 'agent-schema'
  | 'webhook-test'
  | 'variables-list'
  | 'variable-set'
  | 'variable-delete'
  | 'versions-list'
  | 'version-get'
  | 'version-rollback'
  | 'version-delete'
  | 'folders-list'
  | 'folder-create'
  | 'folder-get'
  | 'folder-rename'
  | 'folder-delete'
  | 'folder-agent-add'
  | 'folder-agent-remove'
  | 'llm-models'
  | 'voices';

export type VoiceAgentApiGroupId = 'list' | 'agent' | 'variables' | 'versions' | 'folders' | 'catalog';

export const VOICE_AGENT_API_GROUP_LABELS: Record<VoiceAgentApiGroupId, string> = {
  list: 'Agent list',
  agent: 'Manage agents',
  variables: 'Agent variables',
  versions: 'Versions',
  folders: 'Folders',
  catalog: 'Models and voices',
};

export interface VoiceAgentApiEndpoint {
  id: VoiceAgentApiEndpointId;
  label: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;

  agentScoped: boolean;
  group: VoiceAgentApiGroupId;
  summary: string;
  curl: string;
  requestJson: string;
  requestLabel: string;
  responseJson: string;
  responseLabel: string;
}

const trimBase = (base: string): string => base.replace(/\/+$/, '');

const json = (value: unknown): string => JSON.stringify(value, null, 2);

const authHeader = `  -H 'api-key: ${API_KEY_PLACEHOLDER}'`;
const authHeaderCont = `${authHeader} \\`;
const jsonContentType = `  -H 'Content-Type: application/json' \\`;
const idempotencyHeader = `  -H 'Idempotency-Key: ${IDEMPOTENCY_KEY_PLACEHOLDER}' \\`;

const dataArg = (body: unknown): string => `  -d '${JSON.stringify(body, null, 2).split('\n').join('\n  ')}'`;

const QUERY_PARAMS = 'Query parameters';
const REQUEST_BODY = 'Request body';
const NO_BODY = 'No request body';
const EMPTY_REQUEST = json({});
const RESPONSE_OK = 'Response — 200 OK';
const ABRIDGED = 'config abridged';

export const JSON_SCHEMA_DIALECT = 'https://json-schema.org/draft/2020-12/schema';

const llmSchemaExample = {
  $schema: JSON_SCHEMA_DIALECT,
  type: 'object',
  title: 'Language model',
  description: "The model that writes the agent's replies: provider, model, sampling, guardrails.",
  properties: {
    provider: {
      type: 'string',
      default: 'openai',
      description:
        'The model vendor. Case-insensitive, and the spellings in `x-aliases` are accepted too (stored as sent); any other value is refused with a 422.',
      enum: ['openai', 'anthropic', 'google', 'sarvam', 'azure_openai', 'amazon_bedrock', 'vertex_ai'],
      'x-aliases': ['gemini', 'azure-openai', 'azureopenai', 'bedrock', 'vertex'],
    },
    temperature: {
      type: 'number',
      default: 0.7,
      description: "Lower is more predictable, higher more varied. Dropped on models that don't take it.",
      minimum: 0,
      maximum: 2,
    },
    promptCache: {
      type: 'object',
      description: 'Prompt caching between turns. Cuts cost and response time.',
      properties: {
        ttl: {
          type: 'string',
          default: '1h',
          description: 'How long Anthropic keeps the cache. Bedrock always uses `5m`.',
          enum: ['5m', '1h'],
          'x-providers': ['anthropic'],
        },
      },
    },
    recursion_limit: {
      type: 'integer',
      default: 25,
      description: 'Not read by calls; setting it has no effect.',
      deprecated: true,
    },
  },
};

const llmModel = (model: string, description: string, intelligence: number, latencyMs: number) => ({
  model,
  description,
  context_window: 128000,
  max_output_tokens: 16384,
  temperature: true,
  thinking: false,
  intelligence,
  latency_ms: latencyMs,
});

const voiceItem = (voiceId: string, name: string, gender: string, featured: boolean) => ({
  voice_id: voiceId,
  name,
  provider: 'deepgram',
  model: 'aura-2',
  description: `${name}: a clear, friendly American English voice for support calls.`,
  gender,
  accent: 'american',
  age_group: 'adult',
  languages: ['en-US'],
  tags: ['aura-2'],
  preview_url: null,
  featured,
  source: 'library',
});

const EXAMPLE_INSTRUCTIONS =
  'You help callers check their order status. Ask for the order number, then call get_order_status.';
const EXAMPLE_GREETING = 'Hi, this is Order Helper at {{variable.store_name}}. How can I help?';

const EXAMPLE_VARIABLES = { store_name: 'Acme Store' };

const EXAMPLE_RELEASE_NOTES = 'First version: answers order status questions.';
const variableItem = (updated = false) => ({
  name: 'store_name',
  value: 'Ac***re',
  created_at: CREATED_AT,
  updated_at: updated ? UPDATED_AT : CREATED_AT,
});
const EXAMPLE_ACTOR = 'api-key:Production backend';
const CREATED_AT = '2026-11-10T09:12:44.120394+00:00';
const PUBLISHED_AT = '2026-11-10T09:12:45.318204+00:00';
const UPDATED_AT = '2026-11-12T06:40:03.774512+00:00';
const EXAMPLE_TOOL_ID = 'f4513ecc-50e6-41c5-8961-27e5ece2824c';
const EXAMPLE_VERSION_UUID = 'a6f0d2c4-1b3e-4d5f-8a7b-9c0e1f2a3b4c';

const EXAMPLE_LIVE_VERSION_UUID = 'c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f';
const EXAMPLE_ROLLBACK_VERSION_UUID = 'e7f8a9b0-c1d2-4e3f-a4b5-c6d7e8f9a0b1';
const ROLLED_BACK_AT = '2026-11-14T11:05:27.402981+00:00';
const EXAMPLE_PHONE_UUID = '5c9e2b7a-3f1d-4a6e-8b0c-2d4f6a8b0c1e';
const FOLDER_CREATED_AT = '2026-11-09T08:30:12.402113+00:00';
const EXAMPLE_FOLDER_NAME = 'Support';

const folderItem = (name: string, agentCount: number, updatedAt = FOLDER_CREATED_AT) => ({
  folder_uuid: EXAMPLE_FOLDER_UUID,
  name,
  agent_count: agentCount,
  created_at: FOLDER_CREATED_AT,
  updated_at: updatedAt,
});

const httpToolSpec = {
  name: 'get_order_status',
  description: 'Look up an order by its number. Returns the order status and the delivery date.',
  method: 'GET',
  url: 'https://api.example.com/orders/{{order_number}}',
  parameters: [
    {
      name: 'order_number',
      in: 'path',
      required: true,
      description: 'The order number the caller gives, digits only.',
    },
    { name: 'x-api-key', in: 'header', value: '<your-api-key>' },
  ],
};

const storedTool = (apiKeyValue: string) => ({
  id: EXAMPLE_TOOL_ID,
  key: 'get_order_status',
  name: 'get_order_status',
  tools: [],
  active: true,
  metadata: {
    url: httpToolSpec.url,
    body: '',
    type: 'http',
    method: 'GET',
    aliases: [],
    headers: [],
    timeout: '10000',
    response: { properties: [] },
    body_type: 'raw',
    encryption: { type: 'AES', paths: [], scope: 'field', config: {}, enabled: false },
    body_params: [],
    static_body: [],
    query_params: [],
    response_mapping: '',
    user_confirmation: false,
    voice_configuration: {
      requestStart: {
        messageOption: 'default',
        customMessage: '',
        waitForMessage: false,
        endAfterMessage: false,
        conditions: [{ parameter: '', operator: '', value: '' }],
      },
    },
    bgtoolcall_configuration: { sound: 'keyboard2', customUrl: '', volume: 0.3 },
  },
  tool_type: 'http',
  description: httpToolSpec.description,
  input_schema: {
    type: 'object',
    required: ['order_number'],
    properties: {
      order_number: {
        type: 'str',
        title: 'order_number',
        dynamic: true,
        nullable: false,
        description: httpToolSpec.parameters[0].description,
        value: '-- let agent decide --',
      },
      'x-api-key': {
        type: 'str',
        title: 'x-api-key',
        dynamic: false,
        nullable: false,
        description: '',
        target: 'header',
        value: apiKeyValue,
      },
    },
  },
});

const agentDocument = (agentUuid: string, updated = false) => ({
  agent_uuid: agentUuid,
  name: 'Order Helper',
  description: '',
  published: true,
  last_published_version: '0.1.0',
  last_published_version_uuid: EXAMPLE_VERSION_UUID,
  last_published_at: PUBLISHED_AT,
  last_published_by: EXAMPLE_ACTOR,
  created_by: EXAMPLE_ACTOR,
  created_at: CREATED_AT,
  updated_by: EXAMPLE_ACTOR,
  updated_at: updated ? UPDATED_AT : CREATED_AT,
  instructions: EXAMPLE_INSTRUCTIONS,
  tools: [storedTool(updated ? '<your-new-api-key>' : '<your-api-key>')],
  variables: [variableItem()],
  config: {
    llm: {
      provider: 'openai',
      model: 'gpt-4o-mini',
      system_instructions: EXAMPLE_INSTRUCTIONS,
      temperature: updated ? 0.4 : 0.7,
      max_tokens: 4000,
    },
    voice_config: { provider: 'elevenlabs', model: 'eleven_turbo_v2_5', voiceId: 'Ms9OTvWb99V6DwRHZn6q' },
    transcriber: { provider: 'deepgram', model: 'flux-general-en' },
    call: {
      inbound: [],
      outbound: [],
      conversationSettings: { totalCallTimeout: { timeoutSeconds: 900 } },
    },
    knowledge_base: {},
    memory: {},
    runtime_behaviour: {
      language: 'en',
      timezone: 'Asia/Calcutta',
      speakingBehaviourType: 'custom',
      firstMessage: EXAMPLE_GREETING,
      agentSpeaksFirst: true,
    },
    avatar: { enabled: false, provider: 'simli' },
    privacy: {
      dataResidency: { region: 'global' },
      artifacts: {
        recording: { enabled: false },
        transcript: { enabled: true },
        call_logging: { enabled: true },
      },
    },
    webhook_settings: {
      pre_call: { url: '', method: 'GET' },
      post_call: { url: '', method: 'POST', events: ['call_ended'] },
    },
    structured_outputs_json: [],
  },
});

export function buildVoiceAgentApiEndpoints(opts: {
  baseUrl: string;

  agentUuid?: string | null;
}): VoiceAgentApiEndpoint[] {
  const base = trimBase(opts.baseUrl);
  const trimmedAgent = (opts.agentUuid ?? '').trim();
  const agentUuid = trimmedAgent.length > 0 ? trimmedAgent : AGENT_UUID_PLACEHOLDER;
  const agentPath = `/voice/agents/${agentUuid}`;
  const variablesPath = `${agentPath}/variables`;
  const variablePath = `${variablesPath}/${VARIABLE_NAME_PLACEHOLDER}`;
  const setVariableBody = { value: 'Acme Store, Pune' };
  const webhookTestPath = `${agentPath}/webhooks/${WEBHOOK_HOOK_PLACEHOLDER}/test`;
  const webhookTestBody = { overrides: { timeout_ms: 2000 } };
  const duplicatePath = `${agentPath}/duplicate`;
  const duplicateBody = { name: 'Order Helper (Hindi)' };
  const versionsPath = `${agentPath}/versions`;
  const versionPath = `${versionsPath}/${VERSION_UUID_PLACEHOLDER}`;
  const rollbackPath = `${versionPath}/rollback`;
  const rollbackBody = { publish: true };
  const savedVersion = agentDocument(agentUuid);
  const foldersPath = '/voice/folders';
  const folderPath = `${foldersPath}/${FOLDER_UUID_PLACEHOLDER}`;
  const folderAgentPath = `${folderPath}/agents/${agentUuid}`;
  const createFolderBody = { name: EXAMPLE_FOLDER_NAME };
  const renameFolderBody = { name: 'Customer support' };
  const FOLDER_NAME_RULE =
    'A name is 1 to 128 characters, and spaces around it are dropped. A name another folder already has is a 409 whose `detail.folder_uuid` names that folder.';
  const LIMITED_KEY_RULE =
    'A key with an Agent Access list can do this only when every agent in the folder is on its list; otherwise a 403.';

  const createBody = {
    name: 'Order Helper',
    instructions: EXAMPLE_INSTRUCTIONS,
    tools: [httpToolSpec],
    config: {
      runtime_behaviour: { speakingBehaviourType: 'custom', firstMessage: EXAMPLE_GREETING },
    },
    variables: EXAMPLE_VARIABLES,
    publish: true,
    release_notes: EXAMPLE_RELEASE_NOTES,
    release_type: 'minor',
  };
  const updateBody = {
    tools: [{ name: 'get_order_status', parameters: [{ name: 'x-api-key', value: '<your-new-api-key>' }] }],
    config: { llm: { temperature: 0.4 } },
  };

  const byId: Record<VoiceAgentApiEndpointId, VoiceAgentApiEndpoint> = {
    'agents-list': {
      id: 'agents-list',
      label: 'List agents',
      method: 'GET',
      path: '/voice/agents',
      agentScoped: false,
      group: 'list',
      summary:
        "The voice agents the key can see — the whole workspace, or only the agents on its Agent Access list — most recently changed first. Page with `offset`/`limit` and keep going while `has_more` is true — never on page length. `published` says whether the agent has a published version, which dispatch and campaigns need; `last_published_version` and `last_published_at` name the latest one. `folder` is the folder the agent is in, null at the top level; send `folder_uuid` to list one folder's agents. Times are UTC.",
      curl: [`curl -X GET '${base}/voice/agents?limit=100&offset=0' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ limit: 100, offset: 0, folder_uuid: null }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        count: 1,
        has_more: false,
        agents: [
          {
            agent_uuid: EXAMPLE_NEW_AGENT_UUID,
            name: 'Order Helper',
            description: '',
            published: true,
            last_published_version: '0.1.0',
            last_published_at: PUBLISHED_AT,
            created_at: CREATED_AT,
            updated_at: CREATED_AT,
            folder: { folder_uuid: EXAMPLE_FOLDER_UUID, name: EXAMPLE_FOLDER_NAME },
          },
        ],
      }),
    },
    'agent-create': {
      id: 'agent-create',
      label: 'Create agent',
      method: 'POST',
      path: '/voice/agents',
      agentScoped: false,
      group: 'agent',
      summary:
        "Create a voice agent. Every field is optional: what you leave out takes the defaults New agent uses in the builder. `tools` takes HTTP tools in a flat form, and `config` is deep-merged onto the default settings. `variables` sets the values `{{variable.NAME}}` fills in, in the instructions, the greeting and webhooks; a dispatch's `dynamic_variables` can override them per call. `add_knowledge_bases` attaches knowledge bases by name. The agent starts as a draft, which dispatch and campaigns refuse — send `publish: true` to publish it as well, with `release_notes` for its version history. A key with an Agent Access list gets the new agent added to it. Unknown fields are a 422. The response is the whole new agent; add `?response=summary` for a short one, without its config, that says its `publish_state`. Send an `Idempotency-Key` — without one, a client retrying a timeout gets a second agent.",
      curl: [
        `curl -X POST '${base}/voice/agents' \\`,
        idempotencyHeader,
        jsonContentType,
        authHeaderCont,
        dataArg(createBody),
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({
        name: createBody.name,
        description: null,
        instructions: createBody.instructions,
        tools: createBody.tools,
        config: createBody.config,
        variables: createBody.variables,
        add_knowledge_bases: null,
        publish: true,
        release_notes: createBody.release_notes,
        release_type: createBody.release_type,
      }),
      responseLabel: `Response — 201 Created, ${ABRIDGED}`,
      responseJson: json({
        status: 'success',
        agent: agentDocument(EXAMPLE_NEW_AGENT_UUID),
        tools: { added: ['get_order_status'], updated: [], removed: [] },
        variables: { added: ['store_name'], updated: [], removed: [] },
        publish: {
          version: '0.1.0',
          version_uuid: EXAMPLE_VERSION_UUID,
          release_notes: EXAMPLE_RELEASE_NOTES,
          release_type: 'minor',
          published: true,
        },
      }),
    },
    'agent-duplicate': {
      id: 'agent-duplicate',
      label: 'Duplicate agent',
      method: 'POST',
      path: duplicatePath,
      agentScoped: true,
      group: 'agent',
      summary:
        "Copy the agent into a new agent, from its draft: the instructions, tools, variables and every `config` setting, knowledge bases, structured outputs and webhooks included. Phone numbers aren't copied, since a number reaches only the agents it is linked to: `phone_numbers_not_copied` lists them, to link with the Phone Numbers API. Skills and the version history aren't copied either. The copy takes the source's name with \" (Copy)\" unless you send `name`, and starts as an unpublished draft: publish it with Update agent. A key with an Agent Access list gets the copy added to it. Add `?response=summary` for a short reply. Send an `Idempotency-Key` — without one, a client retrying a timeout gets a second copy.",
      curl: [
        `curl -X POST '${base}${duplicatePath}' \\`,
        idempotencyHeader,
        jsonContentType,
        authHeaderCont,
        `  -d '${JSON.stringify(duplicateBody)}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json(duplicateBody),
      responseLabel: `Response — 201 Created, ${ABRIDGED}`,
      responseJson: json({
        status: 'success',
        agent: {
          ...agentDocument(EXAMPLE_COPY_AGENT_UUID),
          name: duplicateBody.name,
          published: false,
          last_published_version: null,
          last_published_version_uuid: null,
          last_published_at: null,
          last_published_by: null,
          created_at: UPDATED_AT,
          updated_at: UPDATED_AT,
          variables: [{ ...variableItem(), created_at: UPDATED_AT, updated_at: UPDATED_AT }],
        },
        tools: { added: ['get_order_status'], updated: [], removed: [] },
        variables: { added: ['store_name'], updated: [], removed: [] },
        publish: null,
        duplicated_from: { agent_uuid: agentUuid, name: 'Order Helper' },
        phone_numbers_not_copied: [{ phone_uuid: EXAMPLE_PHONE_UUID, direction: 'inbound' }],
      }),
    },
    'agent-get': {
      id: 'agent-get',
      label: 'Get agent',
      method: 'GET',
      path: agentPath,
      agentScoped: true,
      group: 'agent',
      summary:
        "The agent's draft, in full: name, publish state, `instructions`, every tool as stored, its `variables` with masked values, and every other setting under `config`, with the defaults the builder shows for any you never set — including secrets you put in, such as a tool's API key, so call this from your backend. Webhook tokens, passwords, header values and query parameters come back as `<redacted>`; send that back unchanged to keep them. Inbound numbers, dispatch and campaigns run the published version, which differs while the draft has unpublished changes. Add `query` to get one part instead, e.g. `tools[name=get_order_status]` or `config.llm.model`: the answer is then `{agent_uuid, query, result}`, and a path that matches nothing is a 404 naming the step.",
      curl: [`curl -X GET '${base}${agentPath}' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ query: null }),
      responseLabel: `${RESPONSE_OK}, ${ABRIDGED}`,
      responseJson: json({ status: 'success', agent: agentDocument(agentUuid) }),
    },
    'agent-update': {
      id: 'agent-update',
      label: 'Update agent',
      method: 'PATCH',
      path: agentPath,
      agentScoped: true,
      group: 'agent',
      summary:
        "Change only what you send. A `tools` entry updates the tool with the same `id` or `name` — its parameters merge by name — or adds a new one; `remove_tools` deletes by name or `id`. `config` is deep-merged: send just the keys you change, though an array replaces the old one whole. `variables` sets each named variable, and `null` deletes one. `add_knowledge_bases` / `remove_knowledge_bases` and `add_structured_outputs` / `remove_structured_outputs` attach or detach one at a time, without resending the whole list. Pointing a webhook's `url` at another host is a 422 while its saved token, password or `<redacted>` header and query values would go with it: send them again in the same request, or `null` them. A query on the pre-call URL moves to its `query_params`. Changes go to the draft, which the playground and test calls use at once; inbound numbers, dispatch and campaigns keep the published version until you send `publish: true`. `release_notes` says what the version changes; left out, it is written from the changes. If that publish fails, the edit is still saved and `publish.error` says so. `changed` lists what the request actually changed (`name`, `description`, `instructions`, `config.<section>`, `tools`, `variables`); `[]` means nothing. Add `?response=summary` to get it without the whole agent back.",
      curl: [`curl -X PATCH '${base}${agentPath}' \\`, jsonContentType, authHeaderCont, dataArg(updateBody)].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({
        name: null,
        description: null,
        instructions: null,
        tools: updateBody.tools,
        remove_tools: null,
        config: updateBody.config,
        variables: null,
        add_knowledge_bases: null,
        remove_knowledge_bases: null,
        add_structured_outputs: null,
        remove_structured_outputs: null,
        publish: false,
        release_notes: null,
        release_type: null,
      }),
      responseLabel: `${RESPONSE_OK}, ${ABRIDGED}`,
      responseJson: json({
        status: 'success',
        agent: agentDocument(agentUuid, true),
        changed: ['config.llm', 'tools'],
        tools: { added: [], updated: ['get_order_status'], removed: [] },
        variables: { added: [], updated: [], removed: [] },
        publish: null,
      }),
    },
    'variables-list': {
      id: 'variables-list',
      label: 'List variables',
      method: 'GET',
      path: variablesPath,
      agentScoped: true,
      group: 'variables',
      summary:
        "The agent's variables: the values `{{variable.NAME}}` fills in, in the instructions, the greeting and webhooks. Values are masked, because variables often hold credentials; they are never returned in full. These are the draft's: live calls use the variables of the published version, and a dispatch's `dynamic_variables` may only name variables of the version it calls.",
      curl: [`curl -X GET '${base}${variablesPath}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        count: 1,
        variables: [variableItem()],
      }),
    },
    'variable-set': {
      id: 'variable-set',
      label: 'Set variable',
      method: 'PUT',
      path: variablePath,
      agentScoped: true,
      group: 'variables',
      summary:
        "Create the variable, or replace its value. A name starts with a letter or underscore and holds only letters, digits and underscores; the value is a string, stored encrypted. It goes to the draft: publish the agent (Update agent with `publish: true`) before live calls or a dispatch's `dynamic_variables` use it. `created` says whether it is new, and `changed` is false when it already had this value.",
      curl: [
        `curl -X PUT '${base}${variablePath}' \\`,
        jsonContentType,
        authHeaderCont,
        `  -d '${JSON.stringify(setVariableBody)}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json(setVariableBody),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        variable: { ...variableItem(true), value: 'Ac***ne' },
        created: false,
        changed: true,
      }),
    },
    'variable-delete': {
      id: 'variable-delete',
      label: 'Delete variable',
      method: 'DELETE',
      path: variablePath,
      agentScoped: true,
      group: 'variables',
      summary:
        "Delete the variable from the draft. A placeholder for it is then left as written in the instructions and the greeting. Live calls keep the published version's value until the agent is published again. A name the agent doesn't have is a 404.",
      curl: [`curl -X DELETE '${base}${variablePath}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', agent_uuid: agentUuid, name: 'store_name' }),
    },
    'versions-list': {
      id: 'versions-list',
      label: 'List versions',
      method: 'GET',
      path: versionsPath,
      agentScoped: true,
      group: 'versions',
      summary:
        "The agent's version history, newest first: every publish, and every version saved without one. `live` marks the version calls, dispatch and campaigns run, and `live_version` names it (null while the agent was never published). Deleted versions aren't listed. Page with `offset`/`limit` and keep going while `has_more` is true. Times are UTC.",
      curl: [`curl -X GET '${base}${versionsPath}?limit=100&offset=0' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ limit: 100, offset: 0 }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        live_version: { version_uuid: EXAMPLE_LIVE_VERSION_UUID, version: '0.2.0' },
        count: 2,
        has_more: false,
        versions: [
          {
            version_uuid: EXAMPLE_LIVE_VERSION_UUID,
            version: '0.2.0',
            release_type: 'minor',
            release_notes: 'Changed the greeting.',
            created_by: EXAMPLE_ACTOR,
            created_at: UPDATED_AT,
            live: true,
          },
          {
            version_uuid: EXAMPLE_VERSION_UUID,
            version: '0.1.0',
            release_type: 'minor',
            release_notes: EXAMPLE_RELEASE_NOTES,
            created_by: EXAMPLE_ACTOR,
            created_at: PUBLISHED_AT,
            live: false,
          },
        ],
      }),
    },
    'version-get': {
      id: 'version-get',
      label: 'Get version',
      method: 'GET',
      path: versionPath,
      agentScoped: true,
      group: 'versions',
      summary:
        'One version as it was saved, shaped like Get agent: its name, instructions, tools, variables and config. Variable values are masked and webhook secrets read `<redacted>`, as on the agent. `variables` is null for a version saved before variables were versioned. Add `query` to return one part, as on Get agent. A deleted version is a 404.',
      curl: [`curl -X GET '${base}${versionPath}' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ query: null }),
      responseLabel: `${RESPONSE_OK}, ${ABRIDGED}`,
      responseJson: json({
        status: 'success',
        version: {
          version_uuid: EXAMPLE_VERSION_UUID,
          version: '0.1.0',
          release_type: 'minor',
          release_notes: EXAMPLE_RELEASE_NOTES,
          created_by: EXAMPLE_ACTOR,
          created_at: PUBLISHED_AT,
          live: false,
          name: savedVersion.name,
          description: savedVersion.description,
          instructions: savedVersion.instructions,
          tools: savedVersion.tools,
          variables: [{ name: 'store_name', value: 'Ac***re' }],
          config: savedVersion.config,
        },
      }),
    },
    'version-rollback': {
      id: 'version-rollback',
      label: 'Roll back',
      method: 'POST',
      path: rollbackPath,
      agentScoped: true,
      group: 'versions',
      summary:
        "Roll the agent back to this version, as Rollback does in the builder: the version replaces the draft, unsaved changes included. Calls keep running the live version until a publish, so send `publish: true` to make it live in the same request; without `release_notes` its note says which version it rolled back to, then what changed. Phone numbers follow the version: the ones it names are linked to the agent again and the rest unlinked, but an inbound number another agent answers on now isn't taken back — `phone_numbers_not_restored` lists it. Refused before anything changes: a 422 when the key may not attach a knowledge base or structured output the version brings back, a 403 over the plan's tool limit. A deleted version is a 404.",
      curl: [
        `curl -X POST '${base}${rollbackPath}' \\`,
        jsonContentType,
        authHeaderCont,
        `  -d '${JSON.stringify(rollbackBody)}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({ publish: true, release_notes: null, release_type: null }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        agent: {
          agent_uuid: agentUuid,
          name: 'Order Helper',
          description: '',
          published: true,
          last_published_version: '0.3.0',
          last_published_at: ROLLED_BACK_AT,
          created_at: CREATED_AT,
          updated_at: ROLLED_BACK_AT,
          folder: null,
        },
        rolled_back_to: { version_uuid: EXAMPLE_VERSION_UUID, version: '0.1.0' },
        phone_numbers_linked: [],
        phone_numbers_unlinked: [],
        phone_numbers_not_restored: [],
        missing_phone_numbers: [],
        phone_number_notice: null,
        publish: {
          version: '0.3.0',
          version_uuid: EXAMPLE_ROLLBACK_VERSION_UUID,
          release_notes: 'Rolled back to v0.1.0.\n\nChanged the greeting back.',
          release_type: 'minor',
          published: true,
        },
        publish_state: 'up_to_date',
      }),
    },
    'version-delete': {
      id: 'version-delete',
      label: 'Delete version',
      method: 'DELETE',
      path: versionPath,
      agentScoped: true,
      group: 'versions',
      summary:
        "Delete a version from the agent's history, as Delete does in the builder: it leaves the list, and can no longer be read or rolled back to. The live version can't be deleted (409): publish another one first.",
      curl: [`curl -X DELETE '${base}${versionPath}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        version_uuid: EXAMPLE_VERSION_UUID,
        version: '0.1.0',
      }),
    },
    'folders-list': {
      id: 'folders-list',
      label: 'List folders',
      method: 'GET',
      path: foldersPath,
      agentScoped: false,
      group: 'folders',
      summary:
        "The workspace's folders, by name, as the Voice Agents page shows them. `agent_count` counts the agents in the folder that the key can see. Page with `offset`/`limit` and keep going while `has_more` is true. To see what is in a folder, send its `folder_uuid` to List agents. Times are UTC.",
      curl: [`curl -X GET '${base}${foldersPath}?limit=100&offset=0' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ limit: 100, offset: 0 }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        count: 2,
        has_more: false,
        folders: [
          { ...folderItem('Sales', 4), folder_uuid: '2e5b8d1f-6a3c-4f7e-9b2d-4c6e8a0b2d4f' },
          folderItem(EXAMPLE_FOLDER_NAME, 1),
        ],
      }),
    },
    'folder-create': {
      id: 'folder-create',
      label: 'Create folder',
      method: 'POST',
      path: foldersPath,
      agentScoped: false,
      group: 'folders',
      summary: `Create a folder, as New folder does on the Voice Agents page. ${FOLDER_NAME_RULE} Send an \`Idempotency-Key\`, so a retry after a timeout gets the folder back instead of that 409.`,
      curl: [
        `curl -X POST '${base}${foldersPath}' \\`,
        idempotencyHeader,
        jsonContentType,
        authHeaderCont,
        `  -d '${JSON.stringify(createFolderBody)}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json(createFolderBody),
      responseLabel: 'Response — 201 Created',
      responseJson: json({ status: 'success', folder: folderItem(EXAMPLE_FOLDER_NAME, 0) }),
    },
    'folder-get': {
      id: 'folder-get',
      label: 'Get folder',
      method: 'GET',
      path: folderPath,
      agentScoped: false,
      group: 'folders',
      summary:
        "One folder, with how many of the key's agents are in it. An unknown folder, or another workspace's, is a 404.",
      curl: [`curl -X GET '${base}${folderPath}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', folder: folderItem(EXAMPLE_FOLDER_NAME, 1) }),
    },
    'folder-rename': {
      id: 'folder-rename',
      label: 'Rename folder',
      method: 'PATCH',
      path: folderPath,
      agentScoped: false,
      group: 'folders',
      summary: `Rename the folder. ${FOLDER_NAME_RULE} Sending the name it already has changes nothing, and \`changed\` is false. ${LIMITED_KEY_RULE}`,
      curl: [
        `curl -X PATCH '${base}${folderPath}' \\`,
        jsonContentType,
        authHeaderCont,
        `  -d '${JSON.stringify(renameFolderBody)}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json(renameFolderBody),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        folder: folderItem(renameFolderBody.name, 1, UPDATED_AT),
        changed: true,
      }),
    },
    'folder-delete': {
      id: 'folder-delete',
      label: 'Delete folder',
      method: 'DELETE',
      path: folderPath,
      agentScoped: false,
      group: 'folders',
      summary: `Delete the folder, as Delete does on the Voice Agents page. Its agents go back to the top level, and none is deleted; \`agents_moved_out\` says how many there were. ${LIMITED_KEY_RULE}`,
      curl: [`curl -X DELETE '${base}${folderPath}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', folder_uuid: EXAMPLE_FOLDER_UUID, agents_moved_out: 1 }),
    },
    'folder-agent-add': {
      id: 'folder-agent-add',
      label: 'Move agent into folder',
      method: 'PUT',
      path: folderAgentPath,
      agentScoped: true,
      group: 'folders',
      summary:
        'Move one agent into the folder, and out of any other: an agent is in one folder at most. `moved` is false when it was already there. A folder only groups agents on the Voice Agents page; it changes nothing about how they run.',
      curl: [`curl -X PUT '${base}${folderAgentPath}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', folder_uuid: EXAMPLE_FOLDER_UUID, agent_uuid: agentUuid, moved: true }),
    },
    'folder-agent-remove': {
      id: 'folder-agent-remove',
      label: 'Move agent out of folder',
      method: 'DELETE',
      path: folderAgentPath,
      agentScoped: true,
      group: 'folders',
      summary: "Move one agent out of the folder, back to the top level. An agent that isn't in that folder is a 404.",
      curl: [`curl -X DELETE '${base}${folderAgentPath}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', folder_uuid: EXAMPLE_FOLDER_UUID, agent_uuid: agentUuid }),
    },
    'agent-schema': {
      id: 'agent-schema',
      label: 'Config schema',
      method: 'GET',
      path: '/voice/agents/schema',
      agentScoped: false,
      group: 'agent',
      summary:
        "Every `config` setting Create and Update take, as JSON Schema: each section and key with its type, default, allowed values and range, and what it does. `x-providers` marks a key only some providers read, `deprecated` one no call reads, `readOnly` one Update refuses, `x-values-from` the route that lists its allowed values. Unknown sections, provider ids and webhook settings are refused, but other keys inside a section aren't checked, so validate against this before you send. Add `section` to get one section only, e.g. `voice_config`.",
      curl: [`curl -X GET '${base}/voice/agents/schema?section=llm' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ section: 'llm' }),
      responseLabel: `${RESPONSE_OK}, schema abridged`,
      responseJson: json({ status: 'success', section: 'llm', schema: llmSchemaExample }),
    },
    'webhook-test': {
      id: 'webhook-test',
      label: 'Test webhook',
      method: 'POST',
      path: webhookTestPath,
      agentScoped: true,
      group: 'agent',
      summary:
        "Send one sample request to the draft's webhook, without placing a call. It sends what a call would: the same shape with sample values, your method, headers, auth and variables, and it waits as long as a call would. The body is optional: `overrides` are checked and merged as Update agent would, for this test only, and can't move the test to another host. The answer is a 200 whatever the endpoint does; `delivered` says whether it was a 2xx. Variable values are masked in `request`, and every value the request carried is taken out of `response`. A 422 means there was nothing to send: no URL on the draft, an override that isn't valid, or a URL on a private network. At most 20 tests a minute per workspace.",
      curl: [
        `curl -X POST '${base}${webhookTestPath}' \\`,
        jsonContentType,
        authHeaderCont,
        `  -d '${JSON.stringify(webhookTestBody)}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json(webhookTestBody),
      responseLabel: `${RESPONSE_OK}, body abridged`,
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        hook: 'post_call',
        delivered: true,
        request: {
          method: 'POST',
          url: 'https://example.com/hooks/call-ended',
          query: {},
          body: {
            event: 'post_call',
            metadata: {},
            agent: { id: agentUuid, name: 'Shopping Cart Assistant' },
            call_data: { call_id: 'sample-call-id-00000000', status: 'completed' },
            custom_payload: {},
          },
        },
        response: { status_code: 200, elapsed_ms: 212, body: { received: true }, truncated: false },
        error: null,
        unfilled_variables: [],
      }),
    },
    'llm-models': {
      id: 'llm-models',
      label: 'LLM models',
      method: 'GET',
      path: '/voice/llm_models',
      agentScoped: false,
      group: 'catalog',
      summary:
        "The language models a voice agent can use, by provider: the values of `config.llm.provider` and `config.llm.model`, as the builder's model dropdown offers them, minus providers calls can't run. `key_source` is what a call on the provider would use now: `workspace` (your own key), `managed` (the platform's) or `none`, which fails the call. Send the agent's data-residency `region`: with `in`, providers that don't process data in India read `available: false`, with the reason.",
      curl: [`curl -X GET '${base}/voice/llm_models?provider=openai' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ provider: 'openai', region: null }),
      responseLabel: `${RESPONSE_OK}, models abridged`,
      responseJson: json({
        status: 'success',
        region: 'global',
        plan_uses_own_keys: false,
        count: 1,
        providers: [
          {
            provider: 'openai',
            name: 'OpenAI',
            available: true,
            unavailable_reason: null,
            managed: true,
            key_source: 'managed',
            models: [
              llmModel('gpt-4o', 'Fast, capable model for conversational agents.', 9, 1040),
              llmModel('gpt-4o-mini', 'Smaller, cheaper and faster than gpt-4o.', 7, 820),
            ],
          },
        ],
      }),
    },
    voices: {
      id: 'voices',
      label: 'Voices',
      method: 'GET',
      path: '/voice/voices',
      agentScoped: false,
      group: 'catalog',
      summary:
        "Voices for `config.voice_config.voiceId`: the shared voice library plus the voices your workspace added, as the builder's voice picker lists them. Cloned voices aren't listed. A voice works on one provider, and on the `model` it names (none: every model of the provider), so send the agent's `provider` and `model`. `language` takes a code: `hi` matches `hi` and `hi-IN`. Page with `limit` and `offset` while `has_more` is true. TTS models and their languages are under GET /voice/providers/{provider}.",
      curl: [`curl -X GET '${base}/voice/voices?provider=deepgram&model=aura-2&language=en' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({
        provider: 'deepgram',
        model: 'aura-2',
        language: 'en',
        gender: null,
        accent: null,
        search: null,
        limit: 50,
        offset: 0,
      }),
      responseLabel: `${RESPONSE_OK}, voices abridged`,
      responseJson: json({
        status: 'success',
        total: 64,
        count: 50,
        has_more: true,
        voices: [
          voiceItem('aura-2-thalia-en', 'Thalia', 'female', true),
          voiceItem('aura-2-apollo-en', 'Apollo', 'male', false),
        ],
      }),
    },
    'agent-delete': {
      id: 'agent-delete',
      label: 'Delete agent',
      method: 'DELETE',
      path: agentPath,
      agentScoped: true,
      group: 'agent',
      summary:
        "Delete the agent for good, as Delete does in the builder: its draft and published versions, history, tools, variables, share link and agent memories. Call logs, recordings and finished campaigns stay as history. Its phone numbers are unlinked, never deleted. The agent leaves every key's Agent Access list, and a key left with none is disabled — that can be the key making this request, and `this_key_disabled` says so. Refused before anything is deleted: 409 while a call is live on the agent or a campaign using it hasn't finished, 503 if live calls can't be checked.",
      curl: [`curl -X DELETE '${base}${agentPath}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        unlinked_numbers: ['+918041234567'],
        disabled_keys: 0,
        this_key_disabled: false,
      }),
    },
  };

  const order: VoiceAgentApiEndpointId[] = [
    'agent-create',
    'agent-duplicate',
    'agent-get',
    'agent-update',
    'agent-delete',
    'agent-schema',
    'webhook-test',
    'variables-list',
    'variable-set',
    'variable-delete',
    'versions-list',
    'version-get',
    'version-rollback',
    'version-delete',
    'folder-create',
    'folders-list',
    'folder-get',
    'folder-rename',
    'folder-delete',
    'folder-agent-add',
    'folder-agent-remove',
    'llm-models',
    'voices',
    'agents-list',
  ];
  return order.map(id => byId[id]);
}
