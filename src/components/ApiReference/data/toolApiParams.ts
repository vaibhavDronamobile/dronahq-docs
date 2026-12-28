import type { ApiParam } from '../types';
import type { ToolApiEndpoint, ToolApiEndpointId } from './toolApiSnippets';
import { AGENT_UUID, RELEASE_NOTES, RELEASE_TYPE } from './voiceAgentApiParams';

const TOOL_ID: ApiParam = {
  name: 'tool_id',
  in: 'path',
  type: 'string',
  required: true,
  description: "The tool's `id`, from List tools or the Add tool response. One the agent doesn't have is a 404.",
};

const ACCOUNT_ID: ApiParam = {
  name: 'account_id',
  in: 'path',
  type: 'string',
  required: true,
  description:
    "From List accounts or the Connect account response. A Ready Tools account's id is a UUID; a DronaHQ MCP account's is a number. Another workspace's account is a 404.",
};

const KIND: ApiParam = {
  name: 'kind',
  in: 'path',
  type: 'string',
  required: true,
  description:
    '`http`, `code`, `voice_tool`, `inbuilt_tool`, `ready_tool`, `dronahq_mcp`, `custom_mcp` or `agent`, as List tool kinds names them.',
};

const settingsRows = (scope: string): ApiParam[] => [
  {
    name: 'settings',
    in: 'body',
    type: 'object',
    required: false,
    description: `${scope} Each section below is optional; \`null\` clears \`voice_configuration\`, \`bgtoolcall_configuration\` or \`transform\`.`,
  },
  {
    name: 'settings.voice_configuration',
    in: 'body',
    type: 'object',
    required: false,
    description:
      'What the agent says at each point of the call: `requestStart` (before it runs), `requestComplete`, `requestFailed` and `requestResponseDelayed` (when it runs long). Each takes `messageOption` (`default`, `custom` or `none`), `customMessage` (needed with `custom`), `endAfterMessage` (end the call after saying it); `requestStart` also `waitForMessage` (finish speaking before running), `requestResponseDelayed` also `timing`, after how many ms, default 5000. A phase sent replaces that phase; one left out is removed.',
  },
  {
    name: 'settings.bgtoolcall_configuration',
    in: 'body',
    type: 'object',
    required: false,
    description:
      'The sound played while the tool runs: `sound` (`none`, `keyboard`, `keyboard2`, `hold_music`, `office`, `cafe`, `city`, `forest`, `scribbling`, `mouse_click`, `page_flip`, or `custom` with an https `customUrl`) and `volume`, 0 to 1. Default `keyboard2` at 0.3.',
  },
  {
    name: 'settings.user_confirmation',
    in: 'body',
    type: 'boolean',
    required: false,
    description: 'Ask the caller to confirm before running it.',
  },
  {
    name: 'settings.async_execution',
    in: 'body',
    type: 'boolean',
    required: false,
    description:
      'Run it in the background while the conversation goes on; its `requestResponseDelayed` message is then dropped. `true` is a 422 on voice tools (transfer call, send DTMF, send text).',
  },
  {
    name: 'settings.transform',
    in: 'body',
    type: 'object',
    required: false,
    description: "Kept as sent for the builder. Voice calls don't use it.",
  },
];

const PARAMETER_FIELDS =
  "Each takes `name`, `type` (`string`, `number`, `integer`, `boolean`, `array`, `object`, `enum` or `datetime`), `description`, `required`, `enum` (the values allowed), `items_type` (an array's), `properties` (an object's, the same shape), `value` (a fixed value; `{{variable.NAME}}` reads an agent variable) and `agent_decides` (default: true unless `value` is set).";

const PUBLISH: ApiParam = {
  name: 'publish',
  in: 'body',
  type: 'boolean',
  required: false,
  description:
    'Also publish the agent, so live calls use the change. Default `false`: the change stays in the draft until the agent is published. An AI client should send `true` only when the user has asked for the change to go live.',
};

const TRANSFER_DESTINATIONS: ApiParam = {
  name: 'transfer_destinations',
  in: 'body',
  type: 'array of objects',
  required: false,
  description:
    '`transfer_call` only: where calls can go. Each takes `kind` (`phone` with `phone_number` in E.164, or `sip` with `sip_uri`), `name` (letters, digits, `-` and `_`; unique), `extension`, `caller_id` and `transfer_plan`: `mode` (`blind` (default), `blind_summary`, `warm_transfer_with_message` with `operator_message`, `warm_transfer_with_summary` with `system_message`, or `warm_transfer_with_twiml` with `custom_twiml`).',
};

const SEND_TEXT: ApiParam = {
  name: 'send_text',
  in: 'body',
  type: 'object',
  required: false,
  description:
    "`send_text` only: `from_phone_uuid` (one of the workspace's numbers, from List phone numbers), `to_phone_number` (E.164; left out, the caller) and `message_body` (up to 1600 characters; left out, the agent writes it).",
};

const ACTION_KEYS: ApiParam = {
  name: 'actions',
  in: 'body',
  type: 'array of strings',
  required: false,
  description:
    '`ready_tool`, `dronahq_mcp` and `custom_mcp`: the actions the agent may use, by `key` from Get catalog item. Required for those kinds; up to 100.',
};

const SEARCH: ApiParam = {
  name: 'search',
  in: 'query',
  type: 'string',
  required: false,
  description: 'Only items whose id, name or description contain this, case ignored.',
};

const CURSOR: ApiParam = {
  name: 'cursor',
  in: 'query',
  type: 'string',
  required: false,
  description: "The previous page's `next_cursor`. Left out: the first page.",
};

const LIMIT: ApiParam = {
  name: 'limit',
  in: 'query',
  type: 'integer',
  required: false,
  description: 'Items per page, 1 to 200. Default 50.',
};

const queryOf = (param: ApiParam): ApiParam => ({ ...param, in: 'query' });

const IDEMPOTENCY_KEY: ApiParam = {
  name: 'Idempotency-Key',
  in: 'header',
  type: 'string',
  required: false,
  description:
    'Any unique value. If the request times out, send it again with the same value: you get the first response back instead of a second one. The same value with a different request is a 409. Up to 255 characters; kept 24 hours.',
};

export const TOOL_API_PARAMS: Record<ToolApiEndpointId, ApiParam[]> = {
  'tools-list': [AGENT_UUID],
  'tool-add': [
    AGENT_UUID,
    IDEMPOTENCY_KEY,
    {
      name: 'kind',
      in: 'body',
      type: 'string',
      required: true,
      description:
        "`http`, `code`, `voice_tool`, `inbuilt_tool`, `ready_tool`, `dronahq_mcp`, `custom_mcp` or `agent`. The other fields a kind doesn't take are a 422.",
    },
    {
      name: 'key',
      in: 'body',
      type: 'string',
      required: false,
      description:
        '`voice_tool` (`transfer_call`, `send_dtmf`, `send_text`) and `inbuilt_tool` (`web_search_tool`, `calculator_tool`, `time_tool` …): which one, from List catalog.',
    },
    {
      name: 'slug',
      in: 'body',
      type: 'string',
      required: false,
      description: "`ready_tool`: the toolkit's `id` from List catalog, e.g. `gmail`.",
    },
    {
      name: 'mcp_id',
      in: 'body',
      type: 'integer',
      required: false,
      description: "`dronahq_mcp`: the server's `id` from List catalog.",
    },
    {
      name: 'server_id',
      in: 'body',
      type: 'string',
      required: false,
      description:
        "`custom_mcp`: the server's `id` from List catalog. It must be reachable: its actions are read from it.",
    },
    ACTION_KEYS,
    {
      name: 'account_id',
      in: 'body',
      type: 'string or integer',
      required: false,
      description:
        "`ready_tool` and `dronahq_mcp`: the connected account the tool acts through. It must be `usable` and for the same toolkit or server. Left out: the workspace's first working account, if it has one.",
    },
    {
      name: 'agent_uuid',
      in: 'body',
      type: 'string',
      required: false,
      description: '`agent`: the agent to hand tasks to. It must be deployed with an active Agent trigger.',
    },
    {
      name: 'http',
      in: 'body',
      type: 'object',
      required: false,
      description: '`http`: the tool, with the fields below. Required for that kind.',
    },
    {
      name: 'http.name',
      in: 'body',
      type: 'string',
      required: true,
      description: "Letters, digits and underscores; unique among the agent's tools.",
    },
    {
      name: 'http.description',
      in: 'body',
      type: 'string',
      required: true,
      description: 'What the tool does. The agent reads it to decide when to call it.',
    },
    {
      name: 'http.method',
      in: 'body',
      type: 'string',
      required: false,
      description: '`GET` (default), `POST`, `PUT`, `PATCH`, `DELETE` or `HEAD`.',
    },
    {
      name: 'http.url',
      in: 'body',
      type: 'string',
      required: true,
      description: "The endpoint. `{{name}}` puts in a `path` parameter's value.",
    },
    {
      name: 'http.parameters',
      in: 'body',
      type: 'array of objects',
      required: false,
      description: `The inputs, each sent where its \`in\` says: \`body\` (default), \`query\`, \`header\` or \`path\`. ${PARAMETER_FIELDS}`,
    },
    {
      name: 'http.static_body',
      in: 'body',
      type: 'object',
      required: false,
      description: 'Fields sent in every request body, whatever the agent fills in.',
    },
    {
      name: 'http.timeout_ms',
      in: 'body',
      type: 'integer',
      required: false,
      description: '1000 to 120000. Default 10000.',
    },
    {
      name: 'http.active',
      in: 'body',
      type: 'boolean',
      required: false,
      description: '`false` adds it switched off. Default `true`.',
    },
    {
      name: 'name',
      in: 'body',
      type: 'string',
      required: false,
      description: "`code`: the tool's name, letters, digits and underscores.",
    },
    {
      name: 'description',
      in: 'body',
      type: 'string',
      required: false,
      description: '`code`: what the tool does. The agent reads it to decide when to call it.',
    },
    {
      name: 'language',
      in: 'body',
      type: 'string',
      required: false,
      description: '`code`: `javascript` or `python`.',
    },
    {
      name: 'script',
      in: 'body',
      type: 'string',
      required: false,
      description: '`code`: the code to run.',
    },
    {
      name: 'parameters',
      in: 'body',
      type: 'array of objects',
      required: false,
      description: `\`code\`: the inputs the agent fills in, passed to the script. ${PARAMETER_FIELDS}`,
    },
    {
      name: 'timeout_ms',
      in: 'body',
      type: 'integer',
      required: false,
      description: '`code`: how long it may run, 1000 to 120000 ms. Default 10000.',
    },
    TRANSFER_DESTINATIONS,
    SEND_TEXT,
    ...settingsRows('Applies to the tool, or to the actions named on a tool with actions.'),
    PUBLISH,
    RELEASE_NOTES,
    RELEASE_TYPE,
  ],
  'tool-get': [AGENT_UUID, TOOL_ID],
  'tool-update': [
    AGENT_UUID,
    TOOL_ID,
    {
      name: 'name',
      in: 'body',
      type: 'string',
      required: false,
      description: 'A new name. Voice and inbuilt tools keep theirs.',
    },
    {
      name: 'description',
      in: 'body',
      type: 'string',
      required: false,
      description: 'What the tool does. The agent reads it to decide when to call it.',
    },
    {
      name: 'active',
      in: 'body',
      type: 'boolean',
      required: false,
      description: '`false` turns the tool off without removing it.',
    },
    {
      name: 'timeout_ms',
      in: 'body',
      type: 'integer',
      required: false,
      description: 'How long a call may take, 1000 to 120000 ms.',
    },
    {
      name: 'account_id',
      in: 'body',
      type: 'string or integer',
      required: false,
      description: 'Ready Tools and DronaHQ MCP tools: switch to another usable account of the same toolkit or server.',
    },
    ...settingsRows("The tool's settings, or every action's on a tool with actions."),
    {
      name: 'actions',
      in: 'body',
      type: 'object',
      required: false,
      description:
        'Tools with actions: settings per action, `{"ACTION_KEY": {…settings}}`, each as `settings` takes them. Applied after `settings`.',
    },
    {
      name: 'add_actions',
      in: 'body',
      type: 'array of strings',
      required: false,
      description: 'Tools with actions: more actions to allow, by `key`.',
    },
    {
      name: 'remove_actions',
      in: 'body',
      type: 'array of strings',
      required: false,
      description: 'Tools with actions: actions to take away. Taking the last one is a 422: remove the tool instead.',
    },
    { ...TRANSFER_DESTINATIONS, description: `${TRANSFER_DESTINATIONS.description} Replaces the destinations.` },
    { ...SEND_TEXT, description: `${SEND_TEXT.description} Replaces all three.` },
    {
      name: 'http',
      in: 'body',
      type: 'object',
      required: false,
      description: 'HTTP tools only: the fields below to change; the rest are kept.',
    },
    {
      name: 'http.method',
      in: 'body',
      type: 'string',
      required: false,
      description: '`GET`, `POST`, `PUT`, `PATCH`, `DELETE` or `HEAD`.',
    },
    { name: 'http.url', in: 'body', type: 'string', required: false, description: 'The new endpoint.' },
    {
      name: 'http.parameters',
      in: 'body',
      type: 'array of objects',
      required: false,
      description: `Inputs to add, or to replace by \`name\`. ${PARAMETER_FIELDS}`,
    },
    {
      name: 'http.remove_parameters',
      in: 'body',
      type: 'array of strings',
      required: false,
      description: 'Inputs to take away, by `name`.',
    },
    {
      name: 'http.static_body',
      in: 'body',
      type: 'object',
      required: false,
      description:
        'Fields sent in every request body: these are added or replaced, `null` removes one, the rest are kept.',
    },
    {
      name: 'script',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Code tools only: the new code.',
    },
    {
      name: 'language',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Code tools only: `javascript` or `python`.',
    },
    PUBLISH,
    RELEASE_NOTES,
    RELEASE_TYPE,
  ],
  'tool-remove': [
    AGENT_UUID,
    TOOL_ID,
    {
      name: 'action',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Remove only this action of a Ready Tools or MCP tool, by `key`. Left out: the whole tool.',
    },
    queryOf(PUBLISH),
    queryOf(RELEASE_NOTES),
    queryOf(RELEASE_TYPE),
  ],
  'tool-kinds': [],
  'catalog-list': [KIND, SEARCH, CURSOR, LIMIT],
  'catalog-item': [
    KIND,
    {
      name: 'item_id',
      in: 'path',
      type: 'string',
      required: true,
      description:
        "An item's `id` from List catalog: a toolkit slug, an MCP server id, an agent's uuid, or a voice or inbuilt tool's key. `http` and `code` have no items.",
    },
  ],
  'accounts-list': [
    {
      name: 'kind',
      in: 'query',
      type: 'string',
      required: false,
      description: '`ready_tool` or `dronahq_mcp`. Left out: both.',
    },
    {
      name: 'slug',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Only Ready Tools accounts of this toolkit.',
    },
    {
      name: 'mcp_id',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Only DronaHQ MCP accounts of this server.',
    },
  ],
  'account-connect': [
    IDEMPOTENCY_KEY,
    {
      name: 'kind',
      in: 'body',
      type: 'string',
      required: false,
      description: '`ready_tool`, the default. `dronahq_mcp` is a 422: those are connected in the DronaHQ app.',
    },
    {
      name: 'slug',
      in: 'body',
      type: 'string',
      required: true,
      description: 'The Ready Tools toolkit, e.g. `gmail`.',
    },
    {
      name: 'name',
      in: 'body',
      type: 'string',
      required: false,
      description: 'What the account is called in the app. Default: the toolkit\'s name and "account".',
    },
    {
      name: 'auth_scheme',
      in: 'body',
      type: 'string',
      required: false,
      description: "One of the toolkit's `auth_schemes` from Get catalog item. Default: the first one DronaHQ manages.",
    },
    {
      name: 'credentials',
      in: 'body',
      type: 'object',
      required: false,
      description:
        "The scheme's `account_fields`, for key-based schemes (an API key, a subdomain …). Stored like the builder stores them and never returned.",
    },
    {
      name: 'auth_config',
      in: 'body',
      type: 'object',
      required: false,
      description: "Your own app's `app_fields` (client id and secret), for a scheme DronaHQ doesn't manage.",
    },
  ],
  'account-get': [
    ACCOUNT_ID,
    {
      name: 'kind',
      in: 'query',
      type: 'string',
      required: false,
      description: '`ready_tool` or `dronahq_mcp`. Left out: read from the id.',
    },
  ],
  'account-reconnect': [ACCOUNT_ID],
  'account-delete': [ACCOUNT_ID],
};

export function toolApiParams(endpoint: ToolApiEndpoint, exampleId?: string): ApiParam[] {
  const rows = TOOL_API_PARAMS[endpoint.id];
  if (!endpoint.examples?.length) return rows;
  const example = endpoint.examples.find(x => x.id === exampleId) ?? endpoint.examples[0];
  const payload = JSON.parse(example.requestJson) as Record<string, unknown>;
  const sent = new Set(Object.keys(payload).filter(k => payload[k] !== null));
  return rows.filter(p => p.in === 'path' || p.in === 'header' || sent.has(p.name.split('.')[0]));
}
