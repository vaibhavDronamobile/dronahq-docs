import type { ApiParam } from '../types';
import type { SipTrunkApiEndpointId } from './sipTrunkApiSnippets';

const SIP_TRUNK_UUID: ApiParam = {
  name: 'sip_trunk_uuid',
  in: 'path',
  type: 'string',
  required: true,
  description: "From List SIP trunks or the Add response. Another workspace's trunk is a 404.",
};

const IDEMPOTENCY_KEY: ApiParam = {
  name: 'Idempotency-Key',
  in: 'header',
  type: 'string',
  required: false,
  description:
    'Any unique value. If the request times out, send it again with the same value: you get the first response back instead of adding the trunk twice. Up to 255 characters; kept 24 hours.',
};

const fields = (required: boolean): ApiParam[] => [
  {
    name: 'label',
    in: 'body',
    type: 'string',
    required,
    description: 'A name for the trunk, unique in the workspace. Up to 128 characters.',
  },
  {
    name: 'sip_gateway_host',
    in: 'body',
    type: 'string',
    required,
    description:
      "Your carrier's SIP host name or IPv4 address, for example `acme.pstn.twilio.com`, without `sip:` or a port. One that is, or resolves to, an address off the public internet is a 422.",
  },
  {
    name: 'sip_gateway_port',
    in: 'body',
    type: 'integer',
    required: false,
    description: '1–65535. Default 5060, or 5061 with `tls`; with `tls`, 5060 becomes 5061.',
  },
  {
    name: 'sip_transport',
    in: 'body',
    type: 'string',
    required: false,
    description: '`udp` (default), `tcp` or `tls`. Twilio secure trunks need `tls`.',
  },
  {
    name: 'auth_username',
    in: 'body',
    type: 'string',
    required,
    description: "The trunk's SIP user name. Up to 255 characters.",
  },
  {
    name: 'auth_password',
    in: 'body',
    type: 'string',
    required,
    description: "The trunk's SIP password. Stored encrypted, never returned. Up to 512 characters.",
  },
];

const UPDATE_NOTES: Record<string, string> = {
  sip_gateway_host: ' A new host needs `auth_password` in the same request.',
  sip_gateway_port: ' `null` puts back the default.',
};

export const SIP_TRUNK_API_PARAMS: Record<SipTrunkApiEndpointId, ApiParam[]> = {
  list: [
    { name: 'limit', in: 'query', type: 'integer', required: false, description: 'Page size, 1–500. Default 100.' },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'How many to skip. Default 0. Keep paging while `has_more` is true.',
    },
  ],
  get: [SIP_TRUNK_UUID],
  create: [IDEMPOTENCY_KEY, ...fields(true)],
  update: [
    SIP_TRUNK_UUID,
    ...fields(false).map(p => ({ ...p, description: p.description + (UPDATE_NOTES[p.name] ?? '') })),
  ],
  delete: [SIP_TRUNK_UUID],
};
