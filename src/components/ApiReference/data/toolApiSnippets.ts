import type { ApiReferenceExample } from '../types';
import { API_KEY_PLACEHOLDER, IDEMPOTENCY_KEY_PLACEHOLDER } from './campaignApiSnippets';
import { PHONE_UUID_PLACEHOLDER } from './phoneNumberApiSnippets';
import { AGENT_UUID_PLACEHOLDER } from './voiceAgentApiSnippets';

export const TOOL_ID_PLACEHOLDER = '<TOOL_ID>';

export const ACTION_KEY_PLACEHOLDER = '<ACTION_KEY>';

export const ACTION_TO_ADD_PLACEHOLDER = '<ACTION_TO_ADD>';
export const ACTION_TO_REMOVE_PLACEHOLDER = '<ACTION_TO_REMOVE>';

export const ACCOUNT_ID_PLACEHOLDER = '<ACCOUNT_ID>';

export const KIND_PLACEHOLDER = '<KIND>';
export const ITEM_ID_PLACEHOLDER = '<ITEM_ID>';

export const MCP_ID_PLACEHOLDER = '<MCP_ID>';
export const SERVER_ID_PLACEHOLDER = '<SERVER_ID>';

export const CALLED_AGENT_PLACEHOLDER = '<CALLED_AGENT_UUID>';

export const NEXT_CURSOR_PLACEHOLDER = '<NEXT_CURSOR>';

export const TOOLKIT_API_KEY_PLACEHOLDER = '<FRESHDESK_API_KEY>';
export const CLIENT_ID_PLACEHOLDER = '<CLIENT_ID>';
export const CLIENT_SECRET_PLACEHOLDER = '<CLIENT_SECRET>';

export { IDEMPOTENCY_KEY_PLACEHOLDER, PHONE_UUID_PLACEHOLDER };

export const EXAMPLE_KIND = 'ready_tool';
export const EXAMPLE_SLUG = 'gmail';

export const EXAMPLE_TOOL_ID = '5c9e2f4a-7b1d-4e3a-8f6c-2d0b9a8e7c61';

export const EXAMPLE_ACCOUNT_ID = 'e4b8d2f6-3a1c-4f5e-9d7b-6c2a0e8f4b13';

export type ToolApiEndpointId =
  | 'tools-list'
  | 'tool-add'
  | 'tool-get'
  | 'tool-update'
  | 'tool-remove'
  | 'tool-kinds'
  | 'catalog-list'
  | 'catalog-item'
  | 'accounts-list'
  | 'account-connect'
  | 'account-get'
  | 'account-reconnect'
  | 'account-delete';

export type ToolApiGroupId = 'agentTools' | 'catalog' | 'accounts';

export const TOOL_API_GROUP_LABELS: Record<ToolApiGroupId, string> = {
  agentTools: 'Agent tools',
  catalog: 'Catalog',
  accounts: 'Accounts',
};

export interface ToolApiEndpoint {
  id: ToolApiEndpointId;
  label: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;

  toolScope: 'agents' | 'tools';

  agentScoped: boolean;
  group: ToolApiGroupId;
  summary: string;
  curl: string;
  requestJson: string;
  requestLabel: string;
  responseJson: string;
  responseLabel: string;

  examples?: ApiReferenceExample[];
  examplesLabel?: string;
}

const trimBase = (base: string): string => base.replace(/\/+$/, '');

const json = (value: unknown): string => JSON.stringify(value, null, 2);

const authHeader = `  -H 'api-key: ${API_KEY_PLACEHOLDER}'`;
const authHeaderCont = `${authHeader} \\`;
const jsonContentType = `  -H 'Content-Type: application/json' \\`;

const idempotencyHeader = `  -H 'Idempotency-Key: ${IDEMPOTENCY_KEY_PLACEHOLDER}' \\`;

const dataArg = (body: unknown): string => `  -d '${JSON.stringify(body, null, 2).split('\n').join('\n  ')}'`;

const query = (pairs: [string, string | number | boolean][]): string =>
  '?' +
  pairs
    .map(([k, v]) => {
      const s = String(v);
      return `${k}=${/^<[A-Z_]+>$/.test(s) ? s : encodeURIComponent(s)}`;
    })
    .join('&');

const QUERY_PARAMS = 'Query parameters';
const REQUEST_BODY = 'Request body';
const NO_BODY = 'No request body';
const EMPTY_REQUEST = json({});
const RESPONSE_OK = 'Response — 200 OK';
const RESPONSE_CREATED = 'Response — 201 Created';

const CREATED_ON = '2026-11-10T09:12:44.120394+00:00';

type PhaseName = 'requestStart' | 'requestComplete' | 'requestFailed' | 'requestResponseDelayed';
const PHASES: PhaseName[] = ['requestStart', 'requestComplete', 'requestFailed', 'requestResponseDelayed'];

interface PhaseIn {
  messageOption: 'default' | 'custom' | 'none';
  customMessage?: string;
  waitForMessage?: boolean;
  endAfterMessage?: boolean;
  timing?: number;
}

interface SettingsIn {
  voice_configuration?: Partial<Record<PhaseName, PhaseIn>>;
  bgtoolcall_configuration?: { sound?: string; customUrl?: string; volume?: number };
  async_execution?: boolean;
  user_confirmation?: boolean;
}

type Json = Record<string, unknown>;

const storedVoice = (sent: Partial<Record<PhaseName, PhaseIn>>): Json => {
  const out: Json = {};
  for (const name of PHASES) {
    const p = sent[name];
    if (!p) continue;
    out[name] = {
      messageOption: p.messageOption,
      customMessage: p.customMessage ?? '',
      ...(name === 'requestStart' ? { waitForMessage: p.waitForMessage ?? false } : {}),
      endAfterMessage: p.endAfterMessage ?? false,
      conditions: [{ parameter: '', operator: '', value: '' }],
      ...(name === 'requestResponseDelayed' ? { timing: p.timing ?? 5000 } : {}),
    };
  }
  return out;
};

const storedSound = (s: NonNullable<SettingsIn['bgtoolcall_configuration']>) => ({
  sound: s.sound ?? 'keyboard2',
  customUrl: s.customUrl ?? '',
  volume: s.volume ?? 0.3,
});

interface SettingsOut {
  voice_configuration: Json | null;
  bgtoolcall_configuration: Json | null;
  async_execution: boolean;
  user_confirmation: boolean;
  transform: null;
}

const DEFAULT_SETTINGS: SettingsOut = {
  voice_configuration: storedVoice({ requestStart: { messageOption: 'default' } }),
  bgtoolcall_configuration: storedSound({}),
  async_execution: false,
  user_confirmation: false,
  transform: null,
};

const withSettings = (base: SettingsOut, sent: SettingsIn | undefined): SettingsOut => ({
  voice_configuration: sent?.voice_configuration ? storedVoice(sent.voice_configuration) : base.voice_configuration,
  bgtoolcall_configuration: sent?.bgtoolcall_configuration
    ? storedSound(sent.bgtoolcall_configuration)
    : base.bgtoolcall_configuration,
  async_execution: sent?.async_execution ?? base.async_execution,
  user_confirmation: sent?.user_confirmation ?? base.user_confirmation,
  transform: null,
});

const ADD_SETTINGS: SettingsIn = {
  voice_configuration: {
    requestStart: { messageOption: 'custom', customMessage: 'One moment.', waitForMessage: true },
    requestComplete: { messageOption: 'none' },
    requestFailed: { messageOption: 'custom', customMessage: "Sorry, that didn't work." },
    requestResponseDelayed: { messageOption: 'custom', customMessage: 'Still working on it.', timing: 4000 },
  },
  bgtoolcall_configuration: { sound: 'keyboard2', volume: 0.4 },
  async_execution: false,
  user_confirmation: true,
};
const ADDED = withSettings(DEFAULT_SETTINGS, ADD_SETTINGS);

const UPDATE_SETTINGS: SettingsIn = {
  voice_configuration: {
    requestStart: { messageOption: 'custom', customMessage: 'Let me look that up.' },
    requestFailed: { messageOption: 'custom', customMessage: "Sorry, I couldn't get that." },
  },
  bgtoolcall_configuration: { sound: 'office', volume: 0.3 },
  async_execution: false,
  user_confirmation: false,
};

const SEND_EMAIL = 'GMAIL_SEND_EMAIL';
const FETCH_EMAILS = 'GMAIL_FETCH_EMAILS';
const CREATE_DRAFT = 'GMAIL_CREATE_EMAIL_DRAFT';
const GMAIL_DESCRIPTION = "Gmail is Google's email service: send, read and organise email.";

const ACTION_NAMES: Record<string, string> = {
  [SEND_EMAIL]: 'Send Email',
  [FETCH_EMAILS]: 'Fetch emails',
  [CREATE_DRAFT]: 'Create email draft',
};

const action = (key: string, settings: SettingsOut, name = ACTION_NAMES[key] ?? key) => ({ key, name, ...settings });

const ADD_PUBLISH = { release_notes: 'Add the tool.', release_type: 'minor' } as const;
const UPDATE_PUBLISH = { release_notes: "Change the tool's messages.", release_type: 'patch' } as const;
const REMOVE_PUBLISH = { release_notes: 'Stop reading the inbox.', release_type: 'patch' } as const;

const publishBlock = (release: { release_notes: string; release_type: string }, version: string) => ({
  version,
  version_uuid: '9a7c5e3b-1d2f-4a6b-8c0e-4f2a6b8d0c1e',
  ...release,
  published: true,
});

const gmailTool = () => ({
  id: EXAMPLE_TOOL_ID,
  name: 'Gmail',
  kind: 'ready_tool',
  tool_type: 'composio',
  active: true,
  description: GMAIL_DESCRIPTION,
  timeout_ms: 10000,
  slug: EXAMPLE_SLUG,
  actions: [action(SEND_EMAIL, ADDED), action(FETCH_EMAILS, ADDED)],
  account_id: EXAMPLE_ACCOUNT_ID,
  account_variable: null,
  is_configured: true,
});

const readyToolAccount = (
  status: 'initiated' | 'active',
  { slug = EXAMPLE_SLUG, name = 'Support inbox', auth_scheme = 'OAUTH2', id = EXAMPLE_ACCOUNT_ID } = {}
) => ({
  id,
  kind: 'ready_tool',
  name,
  slug,
  auth_scheme,
  status,
  usable: status === 'active',
  created_by: 'api-key:Order sync',
  created_on: CREATED_ON,
});

const mcpAccount = () => ({
  id: 118,
  kind: 'dronahq_mcp',
  name: 'Sales team',
  mcp_id: 2,
  auth_type: 'OAUTH_V2',
  status: 'active',
  usable: true,
  is_default: true,
  created_by: 'owner@example.com',
  created_on: CREATED_ON,
});

const KINDS_OVERVIEW = [
  ['http', 'http', false, false, 'Call an HTTP endpoint you describe: method, URL, parameters.'],
  ['code', 'code_block', false, false, 'Run a JavaScript or Python snippet you write.'],
  [
    'voice_tool',
    'voice_tool',
    false,
    false,
    'Call control: transfer the call, send DTMF digits, or send the caller a text.',
  ],
  [
    'inbuilt_tool',
    'inbuilt_tool',
    false,
    false,
    'Built-in skills: web search, calculator, time, delay, URL and file parsing.',
  ],
  [
    'ready_tool',
    'composio',
    true,
    true,
    'Ready Tools: prebuilt integrations (Gmail, Slack, HubSpot, Google Calendar…). Pick a toolkit and the actions the agent may use; each needs a connected account.',
  ],
  [
    'dronahq_mcp',
    'mcp',
    true,
    true,
    'DronaHQ MCP servers (Salesforce, Airtable…). Pick a server and its tools; each needs an account connected in the DronaHQ app.',
  ],
  [
    'custom_mcp',
    'custom_mcp',
    true,
    false,
    'MCP servers your workspace added in the app. Pick a server and its tools.',
  ],
  ['agent', 'agent', false, false, 'Hand a task to another deployed agent of the workspace that has an Agent trigger.'],
].map(([kind, tool_type, has_actions, needs_account, description]) => ({
  kind,
  tool_type,
  has_actions,
  needs_account,
  description,
}));

const storedAction = (key: string) => ({
  key,
  name: ACTION_NAMES[key],
  tags: null,
  description: key === SEND_EMAIL ? 'Sends an email via the Gmail API.' : 'Fetches emails from the inbox.',
  input_schema: { type: 'object', properties: {}, required: [] },
  user_confirmation: ADDED.user_confirmation,
  transform: null,
  voice_configuration: ADDED.voice_configuration,
  bgtoolcall_configuration: ADDED.bgtoolcall_configuration,
  async_execution: ADDED.async_execution,
});

const TRANSFER_DESCRIPTION =
  'Cold-transfer the caller to another phone number via SIP REFER. The agent drops once the new leg connects. Works across all telephony providers without configuration.';
const SEND_TEXT_DESCRIPTION =
  'Send an SMS to the customer on the live call. Useful for sharing a link, a confirmation code, a callback number, an order ID, or an address that\'s easier to read than to hear. Just describe the use case in your agent\'s instructions (e.g. "if the customer asks for our address, send it to them by text") — the agent will fire this tool when the conversation calls for it.';

const BILLING_DEST = {
  kind: 'phone',
  name: 'billing',
  phone_number: '+14155550123',
  caller_id: '+14155550100',
  transfer_plan: { mode: 'warm_transfer_with_message', operator_message: 'A caller about a billing question.' },
};
const SUPPORT_DEST = {
  kind: 'sip',
  name: 'support_desk',
  sip_uri: 'sip:support@pbx.example.com',
  extension: '204',
  transfer_plan: {
    mode: 'warm_transfer_with_summary',
    system_message: "Summarise the caller's issue in one sentence.",
  },
};

const storedDest = ({ kind, name, transfer_plan, ...rest }: Json, id: string): Json => {
  const { phone_number, sip_uri, extension, caller_id } = rest as Record<string, string | undefined>;
  return {
    name,
    ...(extension ? { extension } : {}),
    ...(caller_id ? { caller_id } : {}),
    transfer_plan,
    kind,
    ...(phone_number ? { phone_number } : { sip_uri }),
    id,
  };
};

const SEND_TEXT_IN = {
  from_phone_uuid: PHONE_UUID_PLACEHOLDER,
  to_phone_number: '+14155550199',
  message_body: 'Our address: 1 Market St, San Francisco.',
};
const EXAMPLE_PHONE_UUID = '3f6d2c1a-8b4e-4a7f-9c2d-5e1b0a7c4d93';

type KindExampleId =
  | 'ready_tool'
  | 'dronahq_mcp'
  | 'custom_mcp'
  | 'http'
  | 'code'
  | 'transfer_call'
  | 'send_text'
  | 'inbuilt_tool'
  | 'agent';

interface KindExample {
  id: KindExampleId;
  label: string;

  add: Json;

  added: Json;

  addedActions?: string[];

  update: Json;

  updated: Json;
  addedOnUpdate?: string[];
}

const leaf = (fields: Json, settings: SettingsOut, after: Json = {}): Json => {
  const { id, name, kind, tool_type, active = true, description, key, timeout_ms } = fields;
  return {
    id,
    name,
    kind,
    tool_type,
    active,
    description,
    ...(key ? { key } : {}),
    ...(timeout_ms ? { timeout_ms } : {}),
    settings,
    ...after,
  };
};

const KIND_EXAMPLES = (): KindExample[] => {
  const mcpActionAdded = action('create_lead', ADDED, 'Create lead');
  const customActionAdded = action('check_stock', ADDED);
  const updatedAll = withSettings(ADDED, UPDATE_SETTINGS);
  const sendUpdate: SettingsIn = {
    voice_configuration: {
      requestStart: { messageOption: 'custom', customMessage: 'Sending that email now.' },
      requestFailed: { messageOption: 'custom', customMessage: "Sorry, that email didn't go through." },
    },
    user_confirmation: true,
  };
  const httpIds = { id: '1b7f3e9c-5a2d-4c8e-b6f0-3d9a7e1c5b24', kind: 'http', tool_type: 'http' };
  const codeIds = { id: '8e2a6c4f-1d9b-4f7a-a3e5-6b0c2d8f4a19', kind: 'code', tool_type: 'code_block' };
  const transferIds = {
    id: 'c4f8a2e6-9b1d-4d3f-8a7c-1e5b9d3f7a62',
    name: 'Transfer Call',
    kind: 'voice_tool',
    tool_type: 'voice_tool',
    key: 'transfer_call',
  };
  const textIds = {
    id: 'f2d6b0a4-7e3c-4b9f-a1d5-8c2e6a0b4f37',
    name: 'Send Text',
    kind: 'voice_tool',
    tool_type: 'voice_tool',
    key: 'send_text',
  };
  const inbuiltIds = {
    id: 'a9c3e7b1-4f2d-4a6e-9b8c-0d4f8b2e6c15',
    name: 'Web Search',
    kind: 'inbuilt_tool',
    tool_type: 'inbuilt_tool',
    key: 'web_search_tool',
  };
  const agentIds = { id: 'd5b9f3a7-2e6c-4c1a-b8d4-7f1a5c9e3b28', kind: 'agent', tool_type: 'agent' };
  const calledAgent = '7d1e4b9a-2c3f-4e8d-a6b5-0f9c8e7d6a52';
  const destIds = ['9702b4d7-0e3c-4478-a71e-96ea2f495256', '46657af4-13e2-4a88-9ae3-c67093850aaf'];
  const updatedDest = { ...BILLING_DEST, phone_number: '+14155550124', transfer_plan: { mode: 'blind' } };
  const textUpdate = { ...SEND_TEXT_IN, message_body: 'Our new address: 500 Howard St, San Francisco.' };

  return [
    {
      id: 'ready_tool',
      label: 'Ready Tools',
      add: {
        kind: 'ready_tool',
        slug: EXAMPLE_SLUG,
        actions: [SEND_EMAIL, FETCH_EMAILS],
        account_id: ACCOUNT_ID_PLACEHOLDER,
      },
      added: gmailTool(),
      addedActions: [SEND_EMAIL, FETCH_EMAILS],
      update: {
        name: 'Support Gmail',
        description: 'Send and draft email from the support inbox.',
        active: true,
        timeout_ms: 15000,
        account_id: ACCOUNT_ID_PLACEHOLDER,
        add_actions: [CREATE_DRAFT],
        remove_actions: [FETCH_EMAILS],
        settings: UPDATE_SETTINGS,
        actions: { [ACTION_KEY_PLACEHOLDER]: sendUpdate },
      },
      updated: {
        ...gmailTool(),
        name: 'Support Gmail',
        description: 'Send and draft email from the support inbox.',
        timeout_ms: 15000,
        actions: [
          action(SEND_EMAIL, withSettings(updatedAll, sendUpdate)),
          action(CREATE_DRAFT, withSettings(DEFAULT_SETTINGS, UPDATE_SETTINGS)),
        ],
      },
      addedOnUpdate: [CREATE_DRAFT],
    },
    {
      id: 'dronahq_mcp',
      label: 'DronaHQ MCP',
      add: {
        kind: 'dronahq_mcp',
        mcp_id: MCP_ID_PLACEHOLDER,
        actions: [ACTION_KEY_PLACEHOLDER],
        account_id: ACCOUNT_ID_PLACEHOLDER,
      },
      added: {
        id: '6a0e4c8b-3f7d-4b2a-9e1c-5d8b2f6a0c47',
        name: 'Salesforce',
        kind: 'dronahq_mcp',
        tool_type: 'mcp',
        active: true,
        description: 'Salesforce CRM: leads, contacts and opportunities.',
        timeout_ms: 10000,
        mcp_id: 2,
        actions: [mcpActionAdded],
        account_id: 118,
        account_variable: null,
        is_configured: true,
      },
      addedActions: ['create_lead'],
      update: {
        name: 'Salesforce leads',
        description: 'Create and update Salesforce leads.',
        active: true,
        timeout_ms: 20000,
        account_id: ACCOUNT_ID_PLACEHOLDER,
        add_actions: [ACTION_TO_ADD_PLACEHOLDER],
        remove_actions: [ACTION_TO_REMOVE_PLACEHOLDER],
        settings: UPDATE_SETTINGS,
        actions: { [ACTION_KEY_PLACEHOLDER]: { user_confirmation: true } },
      },
      updated: {
        id: '6a0e4c8b-3f7d-4b2a-9e1c-5d8b2f6a0c47',
        name: 'Salesforce leads',
        kind: 'dronahq_mcp',
        tool_type: 'mcp',
        active: true,
        description: 'Create and update Salesforce leads.',
        timeout_ms: 20000,
        mcp_id: 2,
        actions: [
          action(
            'update_lead',
            withSettings(withSettings(DEFAULT_SETTINGS, UPDATE_SETTINGS), { user_confirmation: true }),
            'Update lead'
          ),
        ],
        account_id: 118,
        account_variable: null,
        is_configured: true,
      },
      addedOnUpdate: ['update_lead'],
    },
    {
      id: 'custom_mcp',
      label: 'Custom MCP',
      add: { kind: 'custom_mcp', server_id: SERVER_ID_PLACEHOLDER, actions: [ACTION_KEY_PLACEHOLDER] },
      added: {
        id: '0f4b8d2a-6c1e-4e9b-a7f3-2b6d0f4a8e53',
        name: 'Inventory',
        kind: 'custom_mcp',
        tool_type: 'custom_mcp',
        active: true,
        description: 'Stock levels from the warehouse system.',
        timeout_ms: 10000,
        server_id: 'b2c46e8a-0d1f-4a3b-8c5e-7f9a1b3d5e60',
        actions: [customActionAdded],
      },
      addedActions: ['check_stock'],
      update: {
        name: 'Warehouse',
        description: 'Reorder dates from the warehouse system.',
        active: true,
        timeout_ms: 12000,
        add_actions: [ACTION_TO_ADD_PLACEHOLDER],
        remove_actions: [ACTION_TO_REMOVE_PLACEHOLDER],
        settings: UPDATE_SETTINGS,
        actions: { [ACTION_KEY_PLACEHOLDER]: { user_confirmation: true } },
      },
      updated: {
        id: '0f4b8d2a-6c1e-4e9b-a7f3-2b6d0f4a8e53',
        name: 'Warehouse',
        kind: 'custom_mcp',
        tool_type: 'custom_mcp',
        active: true,
        description: 'Reorder dates from the warehouse system.',
        timeout_ms: 12000,
        server_id: 'b2c46e8a-0d1f-4a3b-8c5e-7f9a1b3d5e60',
        actions: [
          action(
            'reorder_date',
            withSettings(withSettings(DEFAULT_SETTINGS, UPDATE_SETTINGS), { user_confirmation: true })
          ),
        ],
      },
      addedOnUpdate: ['reorder_date'],
    },
    {
      id: 'http',
      label: 'HTTP',
      add: {
        kind: 'http',
        http: {
          name: 'lookup_order',
          description: 'Look up an order by its number.',
          method: 'POST',
          url: 'https://api.example.com/{{store}}/orders/lookup',
          timeout_ms: 8000,
          active: true,
          parameters: [
            { name: 'store', in: 'path', type: 'string', value: 'us', agent_decides: false },
            {
              name: 'order_number',
              in: 'body',
              type: 'string',
              description: 'The order number the caller gives.',
              required: true,
            },
            { name: 'items', in: 'body', type: 'array', items_type: 'string', description: 'Items to check.' },
            {
              name: 'include',
              in: 'query',
              type: 'string',
              enum: ['items', 'shipping'],
              description: 'What else to return.',
            },
            {
              name: 'Authorization',
              in: 'header',
              type: 'string',
              value: 'Bearer {{variable.ORDERS_TOKEN}}',
              agent_decides: false,
            },
          ],
          static_body: { source: 'voice_agent' },
        },
      },
      added: leaf(
        { ...httpIds, name: 'lookup_order', description: 'Look up an order by its number.', timeout_ms: 8000 },
        ADDED
      ),
      update: {
        name: 'find_order',
        description: "Find an order by its number or the caller's email.",
        active: true,
        timeout_ms: 10000,
        settings: UPDATE_SETTINGS,
        http: {
          method: 'POST',
          url: 'https://api.example.com/{{store}}/orders/find',
          parameters: [{ name: 'email', in: 'body', type: 'string', description: "The caller's email." }],
          remove_parameters: ['include'],
          static_body: { source: 'voice_agent', version: 2 },
        },
      },
      updated: leaf(
        {
          ...httpIds,
          name: 'find_order',
          description: "Find an order by its number or the caller's email.",
          timeout_ms: 10000,
        },
        updatedAll
      ),
    },
    {
      id: 'code',
      label: 'Code',
      add: {
        kind: 'code',
        name: 'tip_calculator',
        description: 'Work out a tip for a bill.',
        language: 'python',
        script: 'def main(amount, percent=15):\n    return {"tip": round(amount * percent / 100, 2)}',
        parameters: [
          { name: 'amount', type: 'number', description: 'The bill amount.', required: true },
          { name: 'percent', type: 'number', description: 'The tip, in percent.' },
        ],
        timeout_ms: 5000,
      },
      added: leaf(
        { ...codeIds, name: 'tip_calculator', description: 'Work out a tip for a bill.', timeout_ms: 5000 },
        ADDED
      ),
      update: {
        name: 'tip_and_split',
        description: 'Work out a tip and split the bill.',
        active: true,
        timeout_ms: 6000,
        settings: UPDATE_SETTINGS,
        language: 'javascript',
        script:
          'function main({ amount, percent = 15, people = 1 }) {\n  const tip = amount * percent / 100;\n  return { tip, each: (amount + tip) / people };\n}',
      },
      updated: leaf(
        { ...codeIds, name: 'tip_and_split', description: 'Work out a tip and split the bill.', timeout_ms: 6000 },
        updatedAll
      ),
    },
    {
      id: 'transfer_call',
      label: 'Transfer call',
      add: { kind: 'voice_tool', key: 'transfer_call', transfer_destinations: [BILLING_DEST, SUPPORT_DEST] },
      added: leaf({ ...transferIds, description: TRANSFER_DESCRIPTION }, ADDED, {
        transfer_destinations: [storedDest(BILLING_DEST, destIds[0]), storedDest(SUPPORT_DEST, destIds[1])],
      }),
      update: {
        description: 'Transfer the caller to billing.',
        active: true,
        timeout_ms: 30000,
        settings: UPDATE_SETTINGS,
        transfer_destinations: [updatedDest],
      },
      updated: leaf({ ...transferIds, description: 'Transfer the caller to billing.', timeout_ms: 30000 }, updatedAll, {
        transfer_destinations: [storedDest(updatedDest, '2b8e4a0c-6d3f-4f1b-9c7e-5a1d3b9f7e46')],
      }),
    },
    {
      id: 'send_text',
      label: 'Send text',
      add: { kind: 'voice_tool', key: 'send_text', send_text: SEND_TEXT_IN },
      added: leaf({ ...textIds, description: SEND_TEXT_DESCRIPTION }, ADDED, {
        send_text: { ...SEND_TEXT_IN, from_phone_uuid: EXAMPLE_PHONE_UUID },
      }),
      update: {
        description: 'Text the caller our address when they ask for it.',
        active: true,
        timeout_ms: 10000,
        settings: UPDATE_SETTINGS,
        send_text: textUpdate,
      },
      updated: leaf(
        { ...textIds, description: 'Text the caller our address when they ask for it.', timeout_ms: 10000 },
        updatedAll,
        { send_text: { ...textUpdate, from_phone_uuid: EXAMPLE_PHONE_UUID } }
      ),
    },
    {
      id: 'inbuilt_tool',
      label: 'Inbuilt tool',
      add: { kind: 'inbuilt_tool', key: 'web_search_tool' },
      added: leaf({ ...inbuiltIds, description: 'Search the internet and retrieve real-time results.' }, ADDED),
      update: {
        description: 'Search the web for store opening hours.',
        active: false,
        timeout_ms: 15000,
        settings: UPDATE_SETTINGS,
      },
      updated: leaf(
        {
          ...inbuiltIds,
          active: false,
          description: 'Search the web for store opening hours.',
          timeout_ms: 15000,
        },
        updatedAll
      ),
    },
    {
      id: 'agent',
      label: 'Agent',
      add: { kind: 'agent', agent_uuid: CALLED_AGENT_PLACEHOLDER },
      added: leaf(
        {
          ...agentIds,
          name: 'Billing Assistant',
          description: 'Answers billing questions: invoices, refunds, plans.',
          timeout_ms: 900,
        },
        ADDED,
        { agent_uuid: calledAgent }
      ),

      update: {
        name: 'Billing desk',
        description: 'Hand billing questions to the billing desk.',
        active: true,
        settings: UPDATE_SETTINGS,
      },
      updated: leaf(
        {
          ...agentIds,
          name: 'Billing desk',
          description: 'Hand billing questions to the billing desk.',
          timeout_ms: 900,
        },
        updatedAll,
        { agent_uuid: calledAgent }
      ),
    },
  ];
};

const UPDATE_LABELS: Record<KindExampleId, string> = {
  ready_tool: 'Ready Tools',
  dronahq_mcp: 'DronaHQ MCP',
  custom_mcp: 'Custom MCP',
  http: 'HTTP',
  code: 'Code',
  transfer_call: 'Transfer call',
  send_text: 'Send text',
  inbuilt_tool: 'Inbuilt tool',
  agent: 'Agent',
};

export function buildToolApiEndpoints(opts: {
  baseUrl: string;

  agentUuid?: string | null;

  appUrl?: string;
}): ToolApiEndpoint[] {
  const base = trimBase(opts.baseUrl);
  const appUrl = trimBase(opts.appUrl ?? opts.baseUrl);
  const trimmedAgent = (opts.agentUuid ?? '').trim();
  const agentUuid = trimmedAgent.length > 0 ? trimmedAgent : AGENT_UUID_PLACEHOLDER;

  const toolsPath = `/voice/agents/${agentUuid}/tools`;
  const toolPath = `${toolsPath}/${TOOL_ID_PLACEHOLDER}`;
  const catalogPath = '/voice/tools/catalog';
  const kindPath = `${catalogPath}/${KIND_PLACEHOLDER}`;
  const itemPath = `${kindPath}/${ITEM_ID_PLACEHOLDER}`;
  const accountsPath = '/voice/tools/accounts';
  const accountPath = `${accountsPath}/${ACCOUNT_ID_PLACEHOLDER}`;
  const reconnectPath = `${accountPath}/reconnect`;
  const connectUrl = `${appUrl}/tools/connect/${EXAMPLE_ACCOUNT_ID}`;
  const nextStep =
    'Ask the user to open connect_url. They sign in to DronaHQ, approve access and see a Connected page; ' +
    `then call GET /voice/tools/accounts/${EXAMPLE_ACCOUNT_ID} until status is 'active'.`;

  const postCurl = (method: 'POST' | 'PATCH', path: string, body: unknown, ...headers: string[]) =>
    [`curl -X ${method} '${base}${path}' \\`, jsonContentType, authHeaderCont, ...headers, dataArg(body)].join('\n');
  const getCurl = (method: 'GET' | 'POST' | 'DELETE', pathAndQuery: string) =>
    [`curl -X ${method} '${base}${pathAndQuery}' \\`, authHeader].join('\n');

  const kinds = KIND_EXAMPLES();

  const addExamples: ApiReferenceExample[] = kinds.map(k => {
    const body = { ...k.add, settings: ADD_SETTINGS, publish: true, ...ADD_PUBLISH };
    return {
      id: k.id,
      label: k.label,
      curl: postCurl('POST', toolsPath, body, idempotencyHeader),
      requestJson: json(body),
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        tool: k.added,
        created: true,
        ...(k.addedActions ? { added_actions: k.addedActions } : {}),
        publish_state: 'up_to_date',
        publish: publishBlock(ADD_PUBLISH, '0.3.0'),
      }),
    };
  });

  const updateExamples: ApiReferenceExample[] = kinds.map(k => {
    const body = { ...k.update, publish: true, ...UPDATE_PUBLISH };
    return {
      id: k.id,
      label: UPDATE_LABELS[k.id],
      curl: postCurl('PATCH', toolPath, body),
      requestJson: json(body),
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        tool: k.updated,
        changed: true,
        ...(k.addedOnUpdate ? { added_actions: k.addedOnUpdate } : {}),
        publish_state: 'up_to_date',
        publish: publishBlock(UPDATE_PUBLISH, '0.3.1'),
      }),
    };
  });

  const removeQuery = query([
    ['action', ACTION_KEY_PLACEHOLDER],
    ['publish', true],
    ['release_notes', REMOVE_PUBLISH.release_notes],
    ['release_type', REMOVE_PUBLISH.release_type],
  ]);

  const catalogQuery = query([
    ['search', 'mail'],
    ['cursor', NEXT_CURSOR_PLACEHOLDER],
    ['limit', 50],
  ]);

  const accountsExamples: ApiReferenceExample[] = [
    {
      id: 'ready_tool',
      label: 'Ready Tools',
      curl: getCurl(
        'GET',
        `${accountsPath}${query([
          ['kind', 'ready_tool'],
          ['slug', EXAMPLE_SLUG],
        ])}`
      ),
      requestJson: json({ kind: 'ready_tool', slug: EXAMPLE_SLUG }),
      responseJson: json({ status: 'success', count: 1, accounts: [readyToolAccount('active')] }),
    },
    {
      id: 'dronahq_mcp',
      label: 'DronaHQ MCP',
      curl: getCurl(
        'GET',
        `${accountsPath}${query([
          ['kind', 'dronahq_mcp'],
          ['mcp_id', MCP_ID_PLACEHOLDER],
        ])}`
      ),
      requestJson: json({ kind: 'dronahq_mcp', mcp_id: MCP_ID_PLACEHOLDER }),
      responseJson: json({ status: 'success', count: 1, accounts: [mcpAccount()] }),
    },
  ];

  const oauthBody = { kind: 'ready_tool', slug: EXAMPLE_SLUG, name: 'Support inbox', auth_scheme: 'OAUTH2' };
  const apiKeyBody = {
    kind: 'ready_tool',
    slug: 'freshdesk',
    name: 'Helpdesk',
    auth_scheme: 'API_KEY',
    credentials: { subdomain: 'acme', generic_api_key: TOOLKIT_API_KEY_PLACEHOLDER },
  };
  const ownAppBody = {
    ...oauthBody,
    auth_config: { client_id: CLIENT_ID_PLACEHOLDER, client_secret: CLIENT_SECRET_PLACEHOLDER },
  };
  const oauthResponse = json({
    status: 'success',
    account: readyToolAccount('initiated'),
    connect_url: connectUrl,
    next: nextStep,
  });
  const connectExamples: ApiReferenceExample[] = [
    {
      id: 'oauth',
      label: "OAuth, DronaHQ's app",
      curl: postCurl('POST', accountsPath, oauthBody, idempotencyHeader),
      requestJson: json(oauthBody),
      responseJson: oauthResponse,
    },
    {
      id: 'api_key',
      label: 'API key',
      curl: postCurl('POST', accountsPath, apiKeyBody, idempotencyHeader),
      requestJson: json(apiKeyBody),
      responseJson: json({
        status: 'success',
        account: readyToolAccount('active', {
          slug: 'freshdesk',
          name: 'Helpdesk',
          auth_scheme: 'API_KEY',
          id: 'a3f7c1e9-5b2d-4e8a-9c6f-0d4b8e2a6c71',
        }),
      }),
    },
    {
      id: 'own_app',
      label: 'OAuth, your own app',
      curl: postCurl('POST', accountsPath, ownAppBody, idempotencyHeader),
      requestJson: json(ownAppBody),
      responseJson: oauthResponse,
    },
  ];

  const fromFirst = (examples: ApiReferenceExample[]) => ({
    curl: examples[0].curl,
    requestJson: examples[0].requestJson,
    responseJson: examples[0].responseJson,
    examples,
  });

  const byId: Record<ToolApiEndpointId, ToolApiEndpoint> = {
    'tools-list': {
      id: 'tools-list',
      label: 'List tools',
      method: 'GET',
      path: toolsPath,
      toolScope: 'agents',
      agentScoped: true,
      group: 'agentTools',
      summary:
        "The draft's tools, each with its `id`, `kind` and settings. A Ready Tools or MCP tool lists its `actions`, each with its own settings, and the account it uses (`account_id`, `is_configured`). Ending the call and knowledge-base search are not tools here: they're `config.call` and `config.knowledge_base` on the agent.",
      curl: getCurl('GET', toolsPath),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', agent_uuid: agentUuid, count: 1, tools: [gmailTool()] }),
    },
    'tool-add': {
      id: 'tool-add',
      label: 'Add tool',
      method: 'POST',
      path: toolsPath,
      toolScope: 'agents',
      agentScoped: true,
      group: 'agentTools',
      summary:
        'Add one tool to the draft. `kind` says what it is, and the fields it takes follow from it: pick a kind above to see them all. Pick the item from the catalog; its `example` is a ready body. `settings` sets the messages the agent says around the call, the background sound and confirmation; on a tool with actions it applies to the actions named. Adding actions to a Ready Tools or MCP tool the agent already has merges them into it (`created: false`). Without `account_id` the workspace\'s first working account is attached; with none, `needs_account` says how to connect one. The same tool twice is a 409. The tool is added to the draft: live calls keep using the published version until the agent is published. `publish: true` publishes it in the same call. An AI client should send it only when the user has asked for the change to go live. For several changes, leave it off and publish once at the end with Update agent `{"publish": true}`, which makes one version instead of one per change. Send an `Idempotency-Key` so that a retry after a timeout gets the first response back, not a 409 or a second published version.',
      requestLabel: REQUEST_BODY,
      responseLabel: RESPONSE_CREATED,
      examplesLabel: 'Kind',
      ...fromFirst(addExamples),
    },
    'tool-get': {
      id: 'tool-get',
      label: 'Get tool',
      method: 'GET',
      path: toolPath,
      toolScope: 'agents',
      agentScoped: true,
      group: 'agentTools',
      summary:
        "One tool: `summary` is the entry List tools shows, `tool` the whole entry as the builder stores it (an HTTP tool's encrypted values masked). A tool id the agent doesn't have is a 404.",
      curl: getCurl('GET', toolPath),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        summary: gmailTool(),
        tool: {
          id: EXAMPLE_TOOL_ID,
          key: EXAMPLE_SLUG,
          name: 'Gmail',
          description: GMAIL_DESCRIPTION,
          active: true,
          tool_type: 'composio',
          input_schema: { type: 'object', properties: {}, required: [] },
          metadata: {
            icon: 'https://logos.composio.dev/api/gmail',
            slug: EXAMPLE_SLUG,
            timeout: '10000',
            environments: { production: EXAMPLE_ACCOUNT_ID },
            user_confirmation: false,
            require_enduser_account_configuration: false,
            is_configured: 1,
          },
          tools: [storedAction(SEND_EMAIL), storedAction(FETCH_EMAILS)],
        },
      }),
    },
    'tool-update': {
      id: 'tool-update',
      label: 'Update tool',
      method: 'PATCH',
      path: toolPath,
      toolScope: 'agents',
      agentScoped: true,
      group: 'agentTools',
      summary:
        "Change what you send and keep the rest. Which fields a tool takes follows from its kind: pick it above to see them all. `settings` covers the tool, or every action of a tool with actions; `actions` sets them per action, keyed by the action's `key` from Get tool, after `settings`. In `voice_configuration`, a phase you send replaces that phase, and a phase you leave out is removed. `add_actions` / `remove_actions` change which actions a Ready Tools or MCP tool has, `account_id` switches its account, and `active: false` turns the tool off without removing it. Fields that don't fit the tool's kind are a 422, as is a body with nothing to change. `changed` is false when the tool already matched. The change goes to the draft. `publish: true` also publishes it, with `release_notes` and `release_type` for the version history. An AI client should send it only when the user has asked for the change to go live.",
      requestLabel: REQUEST_BODY,
      responseLabel: RESPONSE_OK,
      examplesLabel: 'Tool',
      ...fromFirst(updateExamples),
    },
    'tool-remove': {
      id: 'tool-remove',
      label: 'Remove tool',
      method: 'DELETE',
      path: toolPath,
      toolScope: 'agents',
      agentScoped: true,
      group: 'agentTools',
      summary:
        'Remove the tool from the draft, or with `action` only that action of a Ready Tools or MCP tool, by its `key` from Get tool; removing its last action removes the tool (`tool_removed`). The response shows Gmail with Fetch emails removed. The account stays connected for other agents. The change goes to the draft. `publish=true` also publishes it, with `release_notes` and `release_type` as on Update tool. An AI client should send it only when the user has asked for the change to go live.',
      curl: getCurl('DELETE', `${toolPath}${removeQuery}`),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ action: ACTION_KEY_PLACEHOLDER, publish: true, ...REMOVE_PUBLISH }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        agent_uuid: agentUuid,
        tool: { ...gmailTool(), actions: gmailTool().actions.slice(0, 1) },
        removed: { tool_id: EXAMPLE_TOOL_ID, name: 'Gmail', action: FETCH_EMAILS },
        tool_removed: false,
        publish_state: 'up_to_date',
        publish: publishBlock(REMOVE_PUBLISH, '0.3.2'),
      }),
    },
    'tool-kinds': {
      id: 'tool-kinds',
      label: 'List tool kinds',
      method: 'GET',
      path: catalogPath,
      toolScope: 'tools',
      agentScoped: false,
      group: 'catalog',
      summary:
        "The kinds of tool an agent can have. `has_actions` kinds are picked by item and then by action; `needs_account` kinds need a connected account before their calls work. Automation and connector tools aren't offered through the API: add those in the builder.",
      curl: getCurl('GET', catalogPath),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', kinds: KINDS_OVERVIEW }),
    },
    'catalog-list': {
      id: 'catalog-list',
      label: 'List catalog',
      method: 'GET',
      path: kindPath,
      toolScope: 'tools',
      agentScoped: false,
      group: 'catalog',
      summary:
        "What there is to add for one kind: Ready Tools toolkits (the ones the workspace has accounts for first), DronaHQ MCP servers, the workspace's custom MCP servers, callable agents, or the fixed voice and inbuilt tools. `http` and `code` have nothing to pick and return an `example` body instead. Page with `cursor`: pass the previous page's `next_cursor` until it is null.",
      curl: getCurl('GET', `${kindPath}${catalogQuery}`),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ search: 'mail', cursor: NEXT_CURSOR_PLACEHOLDER, limit: 50 }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        kind: EXAMPLE_KIND,
        count: 1,
        total: 51,
        items: [
          {
            id: EXAMPLE_SLUG,
            name: 'Gmail',
            description: GMAIL_DESCRIPTION,
            categories: ['Productivity'],
            actions_count: 61,
            auth_schemes: ['OAUTH2'],
            no_auth: false,
            connected_accounts: 1,
          },
        ],
        next_cursor: null,
      }),
    },
    'catalog-item': {
      id: 'catalog-item',
      label: 'Get catalog item',
      method: 'GET',
      path: itemPath,
      toolScope: 'tools',
      agentScoped: false,
      group: 'catalog',
      summary:
        "One item with what it takes to add it: a toolkit's or server's actions (pick their `key`s), the workspace's accounts for it, a toolkit's `auth_schemes` with the fields each asks for, and `example`, a body for Add tool. A custom MCP server's actions are read from the server, so one that can't be reached is a 502.",
      curl: getCurl('GET', itemPath),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        kind: EXAMPLE_KIND,
        item: {
          id: EXAMPLE_SLUG,
          name: 'Gmail',
          description: GMAIL_DESCRIPTION,
          logo: 'https://logos.composio.dev/api/gmail',
          no_auth: false,
          auth_schemes: [
            {
              auth_scheme: 'OAUTH2',
              managed_by_dronahq: true,
              account_fields: [],
              app_fields: [
                {
                  name: 'client_id',
                  label: 'Client id',
                  type: 'string',
                  description: 'Client id of the app',
                  required: true,
                },
                {
                  name: 'client_secret',
                  label: 'Client secret',
                  type: 'string',
                  description: 'Client secret of the app',
                  required: true,
                },
              ],
            },
          ],
          actions: [
            {
              key: SEND_EMAIL,
              name: 'Send Email',
              description: 'Sends an email via the Gmail API.',
              input_schema: { type: 'object', properties: { recipient_email: { type: 'string' } } },
            },
          ],
          accounts: [readyToolAccount('active')],
        },
        example: { kind: EXAMPLE_KIND, slug: EXAMPLE_SLUG, actions: [SEND_EMAIL, FETCH_EMAILS] },
      }),
    },
    'accounts-list': {
      id: 'accounts-list',
      label: 'List accounts',
      method: 'GET',
      path: accountsPath,
      toolScope: 'tools',
      agentScoped: false,
      group: 'accounts',
      summary:
        "The workspace's connected accounts: Ready Tools accounts and DronaHQ MCP accounts, narrowed by `kind`, a toolkit `slug` or an MCP server's `mcp_id`. `slug` leaves out MCP accounts and `mcp_id` Ready Tools ones. Only a `usable` account can be attached; `disconnected` means the provider dropped it, so reconnect it.",
      requestLabel: QUERY_PARAMS,
      responseLabel: RESPONSE_OK,
      examplesLabel: 'Kind',
      ...fromFirst(accountsExamples),
    },
    'account-connect': {
      id: 'account-connect',
      label: 'Connect account',
      method: 'POST',
      path: accountsPath,
      toolScope: 'tools',
      agentScoped: false,
      group: 'accounts',
      summary:
        "Connect a Ready Tools account; pick how the toolkit signs in above. Get catalog item lists a toolkit's `auth_schemes`: `account_fields` go in `credentials`, and `app_fields` in `auth_config` when you bring your own OAuth app. A key-based scheme is ready at once. For OAuth the reply carries `connect_url`, a DronaHQ page: the user signs in to DronaHQ, approves access at the provider and sees a Connected page. Poll Get account until `status` is `active`, then attach it with Add tool or Update tool. DronaHQ MCP accounts are connected in the DronaHQ app, not here. Send an `Idempotency-Key`: without one, a retry after a timeout connects a second account.",
      requestLabel: REQUEST_BODY,
      responseLabel: RESPONSE_CREATED,
      examplesLabel: 'Sign-in',
      ...fromFirst(connectExamples),
    },
    'account-get': {
      id: 'account-get',
      label: 'Get account',
      method: 'GET',
      path: accountPath,
      toolScope: 'tools',
      agentScoped: false,
      group: 'accounts',
      summary:
        "One account, with a Ready Tools account's status read from the provider: poll this after Connect account until `status` is `active`. A connection that failed or expired is removed, and this is then a 404. A numeric id is a DronaHQ MCP account.",
      curl: getCurl('GET', `${accountPath}${query([['kind', 'ready_tool']])}`),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ kind: 'ready_tool' }),
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', account: readyToolAccount('active') }),
    },
    'account-reconnect': {
      id: 'account-reconnect',
      label: 'Reconnect account',
      method: 'POST',
      path: reconnectPath,
      toolScope: 'tools',
      agentScoped: false,
      group: 'accounts',
      summary:
        "A new `connect_url` for an OAuth account that was disconnected or expired, keeping its id, so the agents using it need no change. Key-based accounts can't be reconnected: delete and connect them again.",
      curl: getCurl('POST', reconnectPath),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        account: readyToolAccount('initiated'),
        connect_url: connectUrl,
        next: nextStep,
      }),
    },
    'account-delete': {
      id: 'account-delete',
      label: 'Delete account',
      method: 'DELETE',
      path: accountPath,
      toolScope: 'tools',
      agentScoped: false,
      group: 'accounts',
      summary:
        'Disconnect a Ready Tools account and delete it. `affected_agents` lists the agents whose tools used it: their calls fail until another account is attached with Update tool. DronaHQ MCP accounts are removed in the DronaHQ app.',
      curl: getCurl('DELETE', accountPath),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        deleted: readyToolAccount('active'),
        affected_agents: [{ agent_uuid: agentUuid, name: 'Order Helper', tools: ['Gmail'] }],
      }),
    },
  };

  const order: ToolApiEndpointId[] = [
    'tools-list',
    'tool-add',
    'tool-get',
    'tool-update',
    'tool-remove',
    'tool-kinds',
    'catalog-list',
    'catalog-item',
    'accounts-list',
    'account-connect',
    'account-get',
    'account-reconnect',
    'account-delete',
  ];
  return order.map(id => byId[id]);
}
