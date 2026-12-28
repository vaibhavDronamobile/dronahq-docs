import { IDEMPOTENCY_KEY_PLACEHOLDER } from './campaignApiSnippets';

export const SIP_TRUNK_UUID_PLACEHOLDER = '<SIP_TRUNK_UUID>';
export const API_KEY_PLACEHOLDER = '<YOUR_API_KEY>';
export const SIP_PASSWORD_PLACEHOLDER = '<SIP_PASSWORD>';

export const EXAMPLE_NEW_SIP_TRUNK_UUID = '9f3c2a71-5d4e-4b8a-a6c1-0e7b3d9f2c45';

export type SipTrunkApiEndpointId = 'list' | 'get' | 'create' | 'update' | 'delete';

export interface SipTrunkApiEndpoint {
  id: SipTrunkApiEndpointId;
  label: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;

  scoped: boolean;
  summary: string;
  curl: string;
  requestJson: string;
  requestLabel: string;
  responseJson: string;
  responseLabel: string;
}

export const SIP_TRUNK_ITEM_FIELDS = [
  'sip_trunk_uuid',
  'label',
  'sip_gateway_host',
  'sip_gateway_port',
  'sip_transport',
  'auth_username',
  'phone_number_count',
  'phone_numbers',
  'created_at',
  'updated_at',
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
  label: 'Production Twilio trunk',
  sip_gateway_host: 'acme.pstn.twilio.com',
  sip_transport: 'tls',
  auth_username: 'acme-sip',
  auth_password: SIP_PASSWORD_PLACEHOLDER,
};

const UPDATE_BODY = {
  sip_gateway_host: 'acme-backup.pstn.twilio.com',
  auth_password: SIP_PASSWORD_PLACEHOLDER,
};

const item = (trunkUuid: string, overrides: Record<string, unknown> = {}) => ({
  sip_trunk_uuid: trunkUuid,
  label: 'Production Twilio trunk',
  sip_gateway_host: 'acme.pstn.twilio.com',
  sip_gateway_port: 5061,
  sip_transport: 'tls',
  auth_username: 'acme-sip',
  phone_number_count: 1,
  phone_numbers: ['+14155550100'],
  created_at: '2026-11-20T09:30:00+00:00',
  updated_at: '2026-11-21T10:00:00+00:00',
  ...overrides,
});

const bareCurl = (method: string, url: string): string => [`curl -X ${method} '${url}' \\`, authHeader].join('\n');

export function buildSipTrunkApiEndpoints(opts: { baseUrl: string }): SipTrunkApiEndpoint[] {
  const base = trimBase(opts.baseUrl);
  const root = `${base}/voice/sip_trunks`;
  const one = `/voice/sip_trunks/${SIP_TRUNK_UUID_PLACEHOLDER}`;

  return [
    {
      id: 'list',
      label: 'List SIP trunks',
      method: 'GET',
      path: '/voice/sip_trunks',
      scoped: false,
      summary:
        "The workspace's SIP trunks, newest first. `limit` (1–500, default 100) and `offset` page them: keep going while `has_more` is true. To call from a number on a trunk, add the number with the Phone Numbers API: `provider` `sip`, and the trunk's `sip_trunk_uuid` in `auth_config`. The password is never returned.",
      curl: bareCurl('GET', `${root}?limit=100&offset=0`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        count: 2,
        has_more: false,
        sip_trunks: [
          item(EXAMPLE_NEW_SIP_TRUNK_UUID),
          item('2d8e6b14-7a3f-4c95-b0e2-61f4a9c3d7b8', {
            label: 'Backup carrier',
            sip_gateway_host: 'sip.carrier.example',
            sip_gateway_port: 5060,
            sip_transport: 'udp',
            auth_username: 'acme-backup',
            phone_number_count: 0,
            phone_numbers: [],
          }),
        ],
      }),
    },
    {
      id: 'get',
      label: 'Get SIP trunk',
      method: 'GET',
      path: one,
      scoped: true,
      summary:
        "One trunk, in the same shape as an item of List SIP trunks. A trunk in another workspace, or a `sip_trunk_uuid` that isn't a UUID, is a 404.",
      curl: bareCurl('GET', `${base}${one}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({ status: 'success', sip_trunk: item(SIP_TRUNK_UUID_PLACEHOLDER) }),
    },
    {
      id: 'create',
      label: 'Add SIP trunk',
      method: 'POST',
      path: '/voice/sip_trunks',
      scoped: false,
      summary:
        "Add your carrier's SIP trunk, as Add SIP trunk on this page does. Nothing is dialled yet: the trunk is set up for calls when the first number is added on it, so wrong credentials show up then. The host must be on the public internet. A label already in the workspace is a 409. Send an `Idempotency-Key` so that a retry after a timeout can't add the trunk twice.",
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
        sip_trunk: item(EXAMPLE_NEW_SIP_TRUNK_UUID, {
          phone_number_count: 0,
          phone_numbers: [],
          updated_at: '2026-11-20T09:30:00+00:00',
        }),
      }),
    },
    {
      id: 'update',
      label: 'Update SIP trunk',
      method: 'PATCH',
      path: one,
      scoped: true,
      summary:
        "Change the fields sent; the rest are kept. When numbers use the trunk, the change reaches the telephony service first and is saved only once it's taken: a 422, 502 or 503 means nothing was saved, so the same request can be sent again. `synced` is false when no number uses the trunk yet. Moving the trunk to another host needs `auth_password` in the same request, as in the example.",
      curl: [`curl -X PATCH '${base}${one}' \\`, jsonHeaderCont, authHeaderCont, dataLine(UPDATE_BODY)].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json(UPDATE_BODY),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        changed: ['sip_gateway_host', 'auth_password'],
        synced: true,
        sip_trunk: item(SIP_TRUNK_UUID_PLACEHOLDER, {
          sip_gateway_host: UPDATE_BODY.sip_gateway_host,
          updated_at: '2026-11-28T08:15:00+00:00',
        }),
      }),
    },
    {
      id: 'delete',
      label: 'Delete SIP trunk',
      method: 'DELETE',
      path: one,
      scoped: true,
      summary: 'Delete the trunk, permanently. Refused (409) while a phone number uses it: delete those numbers first.',
      curl: bareCurl('DELETE', `${base}${one}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        message: 'SIP trunk deleted successfully',
        sip_trunk_uuid: SIP_TRUNK_UUID_PLACEHOLDER,
      }),
    },
  ];
}
