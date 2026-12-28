import type { ApiParam } from '../types';
import type { PhoneNumberApiEndpointId } from './phoneNumberApiSnippets';

const PHONE_UUID: ApiParam = {
  name: 'phone_uuid',
  in: 'path',
  type: 'string',
  required: true,
  description: "From List numbers or the Add response. Another workspace's number is a 404.",
};

const IDEMPOTENCY_KEY: ApiParam = {
  name: 'Idempotency-Key',
  in: 'header',
  type: 'string',
  required: false,
  description:
    'Any unique value. If the request times out, send it again with the same value: you get the first response back instead of adding the number twice. Up to 255 characters; kept 24 hours.',
};

export const PHONE_NUMBER_API_PARAMS: Record<PhoneNumberApiEndpointId, ApiParam[]> = {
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
  get: [PHONE_UUID],
  providers: [],
  create: [
    IDEMPOTENCY_KEY,
    {
      name: 'provider',
      in: 'body',
      type: 'string',
      required: true,
      description: '`twilio`, `plivo`, `vobiz` or `sip`: a `provider_id` whose `is_supported` is true.',
    },
    {
      name: 'phone_number',
      in: 'body',
      type: 'string',
      required: true,
      description: 'E.164, for example `+14155550100`. Up to 32 characters.',
    },
    {
      name: 'auth_config',
      in: 'body',
      type: 'object',
      required: true,
      description:
        'String values only. Twilio: `account_sid`, `auth_token`. Plivo and Vobiz: `auth_id`, `auth_token`. SIP: `sip_trunk_uuid`, from List SIP trunks (`/voice/sip_trunks`) or SIP Trunking. Stored encrypted, never returned.',
    },
    {
      name: 'label',
      in: 'body',
      type: 'string',
      required: false,
      description: 'A name for the number. Up to 128 characters.',
    },
    {
      name: 'country_code',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Two-letter country code, for example `US`. Up to 8 characters.',
    },
    {
      name: 'country_label',
      in: 'body',
      type: 'string',
      required: false,
      description: "The country's name. Up to 128 characters.",
    },
    {
      name: 'sms_enabled',
      in: 'body',
      type: 'boolean',
      required: false,
      description:
        "Marks the number as able to send SMS when the provider doesn't report it. Default `false`; ignored for `sip`.",
    },
  ],
  link: [
    PHONE_UUID,
    {
      name: 'agent_uuid',
      in: 'body',
      type: 'string',
      required: true,
      description:
        "The voice agent to link. One off the key's Agent Access list is a 403; one not in this workspace is a 404.",
    },
    {
      name: 'direction',
      in: 'body',
      type: 'string',
      required: true,
      description:
        '`inbound`: the agent answers calls to this number, once published. A number another agent already answers on is a 409. `outbound`: the agent can call from it.',
    },
    {
      name: 'is_default',
      in: 'body',
      type: 'boolean',
      required: false,
      description:
        "Outbound only: calls that name no number dial from this one. Default `false`, which leaves the agent's default where it is; an agent's first outbound number is its default either way.",
    },
    {
      name: 'settings',
      in: 'body',
      type: 'object',
      required: false,
      description:
        "Outbound only: the number's call settings, with the keys below. A key sent replaces that setting, `null` resets it to the provider's default, and the rest are kept. A newly linked number starts with the defaults. A key or value the provider doesn't take is a 422: see List providers.",
    },
    {
      name: 'settings.amd',
      in: 'body',
      type: 'boolean or object',
      required: false,
      description:
        'Answering-machine detection: `false` for off, or `machineDetection` (`HangUp` or `Voicemail`) with an optional `timeout`, the seconds to hold the greeting while the carrier decides. Not on SIP numbers.',
    },
    {
      name: 'settings.amd.voicemail',
      in: 'body',
      type: 'object',
      required: false,
      description:
        "Needed with `Voicemail`: `type` `tts` with a `message`, said as written (variables aren't filled in; at most 400 characters on Plivo and Vobiz), or `audio` with a `url`. `hangupAfter` is `true` unless sent.",
    },
    {
      name: 'settings.timeout',
      in: 'body',
      type: 'string',
      required: false,
      description: "Seconds to ring before it counts as not answered, one of the provider's values.",
    },
    {
      name: 'settings.timeLimit',
      in: 'body',
      type: 'string',
      required: false,
      description:
        "The longest a call may last, in seconds, one of the provider's values. Vobiz and SIP numbers take none. The agent's total call timeout applies to every call.",
    },
    {
      name: 'settings.dtmf',
      in: 'body',
      type: 'boolean',
      required: false,
      description: 'Keypad input during the call. Not on Vobiz numbers.',
    },
    {
      name: 'settings.connectSound',
      in: 'body',
      type: 'object',
      required: false,
      description:
        'Played from the answer until the agent speaks: `sound` is `off`, `ring` or `custom`, and `custom` needs a `url`.',
    },
  ],
  unlink: [
    PHONE_UUID,
    {
      name: 'agent_uuids',
      in: 'body',
      type: 'array of strings',
      required: false,
      description:
        "The agents to unlink, at least one; an agent not linked to the number is skipped. Leave it out to unlink every agent the key can access. Naming an agent off the key's Agent Access list is a 403.",
    },
  ],
  delete: [PHONE_UUID],
};
