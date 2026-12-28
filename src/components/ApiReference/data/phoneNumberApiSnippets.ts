import { IDEMPOTENCY_KEY_PLACEHOLDER } from './campaignApiSnippets';

export const PHONE_UUID_PLACEHOLDER = '<PHONE_UUID>';
export const AGENT_UUID_PLACEHOLDER = '<VOICE_AGENT_UUID>';
export const API_KEY_PLACEHOLDER = '<YOUR_API_KEY>';

export const EXAMPLE_NEW_PHONE_UUID = 'e5b0c2d4-6a1f-4c3e-9b7d-2f8a1c0e4d63';

export type PhoneNumberApiEndpointId = 'list' | 'get' | 'providers' | 'create' | 'link' | 'unlink' | 'delete';

export interface PhoneNumberApiEndpoint {
  id: PhoneNumberApiEndpointId;
  label: string;
  method: 'GET' | 'POST' | 'DELETE';
  path: string;

  scoped: boolean;
  summary: string;
  curl: string;
  requestJson: string;
  requestLabel: string;
  responseJson: string;
  responseLabel: string;
}

export const PHONE_NUMBER_ITEM_FIELDS = [
  'phone_uuid',
  'phone_number',
  'label',
  'provider',
  'agents',
  'other_agents_linked',
  'is_linked',
  'capabilities',
  'sip_trunk_uuid',
  'inbound_taken_elsewhere',
  'inbound_taken_by',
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

const CREATE_BODY = {
  provider: 'twilio',
  phone_number: '+14155550100',
  label: 'US support line',
  country_code: 'US',
  sms_enabled: true,
  auth_config: {
    account_sid: '<TWILIO_ACCOUNT_SID>',
    auth_token: '<TWILIO_AUTH_TOKEN>',
  },
};

const LINK_SETTINGS = {
  amd: {
    machineDetection: 'Voicemail',
    timeout: 4,
    voicemail: {
      type: 'tts',
      message: 'Hi, this is Acme returning your call. Please call us back.',
      hangupAfter: true,
    },
  },
  timeout: '30',
};

const LINK_BODY = {
  agent_uuid: AGENT_UUID_PLACEHOLDER,
  direction: 'outbound',
  is_default: true,
  settings: LINK_SETTINGS,
};

const UNLINK_BODY = { agent_uuids: [AGENT_UUID_PLACEHOLDER] };

const linkedItem = (phoneUuid: string) => ({
  phone_uuid: phoneUuid,
  phone_number: '+14155550100',
  label: 'US support line',
  provider: 'twilio',
  agents: [{ agent_uuid: AGENT_UUID_PLACEHOLDER, agent_name: 'Order Helper' }],
  other_agents_linked: 0,
  is_linked: true,
  capabilities: { voice: true, sms: true, mms: true, fax: false, sms_enabled: true },
  sip_trunk_uuid: null,
  inbound_taken_elsewhere: true,
  inbound_taken_by: AGENT_UUID_PLACEHOLDER,
});

const UNLINKED_ITEM = {
  phone_uuid: '7c41a9e0-2b8d-4f63-a51e-9d0c3b6f2e18',
  phone_number: '+918045550123',
  label: null,
  provider: 'plivo',
  agents: [],
  other_agents_linked: 0,
  is_linked: false,
  capabilities: { voice: true, sms: false, mms: false, fax: false, sms_enabled: false },
  sip_trunk_uuid: null,
  inbound_taken_elsewhere: false,
  inbound_taken_by: null,
};

const bareCurl = (method: string, url: string): string => [`curl -X ${method} '${url}' \\`, authHeader].join('\n');

export function buildPhoneNumberApiEndpoints(opts: { baseUrl: string }): PhoneNumberApiEndpoint[] {
  const base = trimBase(opts.baseUrl);
  const root = `${base}/voice/phone_numbers`;
  const one = `/voice/phone_numbers/${PHONE_UUID_PLACEHOLDER}`;

  return [
    {
      id: 'list',
      label: 'List numbers',
      method: 'GET',
      path: '/voice/phone_numbers',
      scoped: false,
      summary:
        "The workspace's numbers, newest first, with the agents each one is linked to. `limit` (1–500, default 100) and `offset` page them: keep going while `has_more` is true. A campaign takes `phone_uuid` as `from_phone_uuid`; dispatch takes `phone_number` as `source_phone_number`. For a key limited to some agents, `agents` names only those, and `other_agents_linked` counts the rest.",
      curl: bareCurl('GET', `${root}?limit=100&offset=0`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        count: 2,
        has_more: false,
        phone_numbers: [linkedItem(EXAMPLE_NEW_PHONE_UUID), UNLINKED_ITEM],
      }),
    },
    {
      id: 'get',
      label: 'Get number',
      method: 'GET',
      path: one,
      scoped: true,
      summary:
        "One number, in the same shape as an item of List numbers. A number in another workspace, or a `phone_uuid` that isn't a UUID, is a 404.",
      curl: bareCurl('GET', `${base}${one}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        phone_number: linkedItem(PHONE_UUID_PLACEHOLDER),
      }),
    },
    {
      id: 'providers',
      label: 'List providers',
      method: 'GET',
      path: '/voice/phone_numbers/providers',
      scoped: false,
      summary:
        "The telephony providers. A number can be added for a provider whose `is_supported` is true: send its `provider_id` as `provider`. `outbound_settings` is the call settings its numbers take in Link agent's `settings`, as JSON Schema; null when they take none.",
      curl: bareCurl('GET', `${root}/providers`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        providers: [
          {
            provider_id: 'twilio',
            provider_name: 'Twilio',
            short_description: '…',
            supports_sip: true,
            supports_sms: true,
            is_supported: true,
            outbound_settings: {
              type: 'object',
              properties: {
                timeout: {
                  type: 'string',
                  enum: ['15', '30', '60', '90'],
                  default: '60',
                  description: 'How long to ring before marking as no-answer.',
                },
                '…': 'timeLimit, connectSound, amd and dtmf',
              },
              additionalProperties: false,
            },
          },
        ],
      }),
    },
    {
      id: 'create',
      label: 'Add number',
      method: 'POST',
      path: '/voice/phone_numbers',
      scoped: false,
      summary:
        "Add a number you already own at Twilio, Plivo or Vobiz, or one on a SIP trunk (`/voice/sip_trunks`, or SIP Trunking in the app). The provider checks the credentials before anything is saved. A number already in the workspace is a 409. Send an `Idempotency-Key` so that a retry after a timeout can't add it twice. A new number is linked to no agent.",
      curl: [
        `curl -X POST '${root}' \\`,
        idempotencyHeader,
        jsonHeaderCont,
        authHeaderCont,
        dataLine(CREATE_BODY),
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json(CREATE_BODY),
      responseLabel: RESPONSE_CREATED,
      responseJson: json({
        status: 'success',
        phone_number: {
          ...linkedItem(EXAMPLE_NEW_PHONE_UUID),
          agents: [],
          other_agents_linked: 0,
          is_linked: false,
          inbound_taken_elsewhere: false,
          inbound_taken_by: null,
        },
      }),
    },
    {
      id: 'link',
      label: 'Link agent',
      method: 'POST',
      path: `${one}/link`,
      scoped: true,
      summary:
        "Link the number to an agent, as picking it in the agent's Call Configuration does: `inbound` to answer calls on it, `outbound` to call from it. It changes the agent's draft, so calls use it once the agent is published (see `publish_state`). A number answers inbound calls for one agent only: one another agent already answers on is a 409. Outbound numbers can be shared. With `is_default`, a call that names no number dials from this one. `settings` are the number's call settings: the example leaves a voicemail on a machine and rings for 30 seconds. Link a number again with `settings` to change them. Safe to repeat: `changed` is false when nothing changed.",
      curl: [`curl -X POST '${base}${one}/link' \\`, jsonHeaderCont, authHeaderCont, dataLine(LINK_BODY)].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json(LINK_BODY),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        message: 'Phone number linked successfully',
        phone_uuid: PHONE_UUID_PLACEHOLDER,
        agent_uuid: AGENT_UUID_PLACEHOLDER,
        direction: 'outbound',
        changed: true,
        is_default: true,

        settings: {
          timeLimit: '900',
          connectSound: { sound: 'off', url: '' },
          dtmf: false,
          ...LINK_SETTINGS,
        },
        linked_agent_uuids: [AGENT_UUID_PLACEHOLDER],
        other_agents_linked: 0,
        publish_state: 'unpublished_changes',
      }),
    },
    {
      id: 'unlink',
      label: 'Unlink agents',
      method: 'POST',
      path: `${one}/unlink`,
      scoped: true,
      summary:
        "Take the number away from agents, as Unlink does on this page. It is also removed from those agents' call settings, inbound and outbound. Safe to repeat: with nothing to unlink, `unlinked_agent_uuids` is empty.",
      curl: [
        `curl -X POST '${base}${one}/unlink' \\`,
        jsonHeaderCont,
        authHeaderCont,
        `  -d '${JSON.stringify(UNLINK_BODY)}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json(UNLINK_BODY),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        message: 'Phone number unlinked successfully',
        phone_uuid: PHONE_UUID_PLACEHOLDER,
        unlinked_agent_uuids: [AGENT_UUID_PLACEHOLDER],
        linked_agent_uuids: [],
        other_agents_linked: 0,
      }),
    },
    {
      id: 'delete',
      label: 'Delete number',
      method: 'DELETE',
      path: one,
      scoped: true,
      summary:
        "Remove the number from the workspace, permanently. It stays yours at the provider. Unlink it first: delete doesn't take it out of the call settings of the agents linked to it. A key limited to some agents can't delete a number that other agents are linked to or answer calls on (403).",
      curl: bareCurl('DELETE', `${base}${one}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        message: 'Phone number deleted successfully',
        phone_uuid: PHONE_UUID_PLACEHOLDER,
        phone_number: '+14155550100',
      }),
    },
  ];
}
