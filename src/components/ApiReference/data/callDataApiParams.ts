import type { ApiParam } from '../types';
import type { CallDataApiEndpointId } from './callDataApiSnippets';

const DISPATCH_ID: ApiParam = {
  name: 'dispatch_id',
  in: 'path',
  type: 'string',
  required: true,
  description: 'The `dispatch_id` Dispatch calls returned. Dispatches are kept for 30 days.',
};

const LIVE_CALL_ID: ApiParam = {
  name: 'call_id',
  in: 'path',
  type: 'string',
  required: true,
  description:
    '32 hex characters; anything else is a 422. No API key: the `call_id` is the credential, so keep it private.',
};

const CALL_ID: ApiParam = {
  name: 'call_id',
  in: 'path',
  type: 'string',
  required: true,
  description: 'From List calls, Dispatch status or List attempts. A call older than 30 days is a 404.',
};

const IDEMPOTENCY_KEY: ApiParam = {
  name: 'Idempotency-Key',
  in: 'header',
  type: 'string',
  required: false,
  description: 'Up to 255 characters. A retry with the same key and body returns the first response; kept 24 hours.',
};

const CALL_OPTIONS: ApiParam[] = [
  {
    name: 'agent_overrides',
    in: 'body',
    type: 'object',
    required: false,
    description:
      "Config changes for these calls only, merged onto the agent. Keys it can't change are ignored and listed in `ignored_overrides`.",
  },
  {
    name: 'agent_overrides.dynamic_variables',
    in: 'body',
    type: 'object',
    required: false,
    description:
      "Values for the agent's `{{variable.name}}` placeholders. Names the agent doesn't declare are dropped and listed in `ignored_variables`.",
  },
  {
    name: 'agent_overrides.firstMessage',
    in: 'body',
    type: 'string',
    required: false,
    description:
      "The opening line, spoken as written even when the agent's greeting is dynamic. Same as `greeting.firstMessage`.",
  },
  {
    name: 'agent_overrides.greeting',
    in: 'body',
    type: 'object',
    required: false,
    description:
      'How the call opens: `firstMessage`, `agentSpeaksFirst`, `speakingBehaviourType`, and the silence and welcome-delay settings.',
  },
  {
    name: 'agent_overrides.llm',
    in: 'body',
    type: 'object',
    required: false,
    description:
      "LLM settings, e.g. `provider`, `model`. A new provider needs a usable key and a model it offers, or it's a 400.",
  },
  {
    name: 'agent_overrides.voice',
    in: 'body',
    type: 'object',
    required: false,
    description:
      'Text-to-speech settings, e.g. `provider`, `model`; `voice_config` is accepted too. Same checks as `llm`.',
  },
  {
    name: 'agent_overrides.transcriber',
    in: 'body',
    type: 'object',
    required: false,
    description: 'Speech-to-text settings, e.g. `provider`, `model`. Same checks as `llm`.',
  },
  {
    name: 'agent_overrides.languages',
    in: 'body',
    type: 'array of strings',
    required: false,
    description: 'Language codes for these calls. A single legacy `language` code is accepted too.',
  },
  {
    name: 'agent_overrides.timezone',
    in: 'body',
    type: 'string',
    required: false,
    description: "The agent's timezone for these calls.",
  },
  {
    name: 'agent_overrides.speech_recovery',
    in: 'body',
    type: 'object',
    required: false,
    description: 'How the agent recovers from unclear or missed speech.',
  },
  {
    name: 'agent_overrides.conversation_settings',
    in: 'body',
    type: 'object',
    required: false,
    description: 'Call-level conversation limits, such as the total call timeout.',
  },
  {
    name: 'metadata',
    in: 'body',
    type: 'object',
    required: false,
    description:
      'Your own key/values, up to 8 KB as JSON, returned on every webhook and on live control. Platform keys like `campaign_uuid` are dropped.',
  },
];

export const CALL_DATA_API_PARAMS: Record<CallDataApiEndpointId, ApiParam[]> = {
  'dispatch-create': [
    IDEMPOTENCY_KEY,
    {
      name: 'agent_id',
      in: 'body',
      type: 'string',
      required: true,
      description: "The voice agent's UUID. It must be published unless `agent_version` is `draft`.",
    },
    {
      name: 'destination_phonenumber',
      in: 'body',
      type: 'string or array of strings',
      required: true,
      description: 'One E.164 number, like `+14155550100`, or a list of up to 500. A repeated number is dialed once.',
    },
    {
      name: 'source_phone_number',
      in: 'body',
      type: 'string',
      required: false,
      description:
        "The number to dial from, E.164: any active number in the workspace. Default: the agent's outbound FROM number.",
    },
    {
      name: 'agent_version',
      in: 'body',
      type: 'string',
      required: false,
      description: "`published` or `draft`; default `published`. `draft` runs the agent's unpublished draft.",
    },
    ...CALL_OPTIONS,
    {
      name: 'schedule_plan',
      in: 'body',
      type: 'string (date-time)',
      required: false,
      description:
        'Dial at this time instead of now: ISO 8601 with a UTC offset or `Z`, like `2026-09-17T09:30:00+05:30`, at least 10 seconds and up to 30 days ahead; a time in the past or closer than that is a 400 (leave the field out to dial now), and a time without an offset is a 422. Not with `agent_version` `draft`. Responses return it in UTC as `scheduled_at`.',
    },
  ],
  'test-call': [
    IDEMPOTENCY_KEY,
    {
      name: 'agent_id',
      in: 'body',
      type: 'string',
      required: true,
      description: "The voice agent's UUID. Its current draft runs; it needn't be published.",
    },
    {
      name: 'destination_phonenumber',
      in: 'body',
      type: 'string',
      required: true,
      description: 'One E.164 number, like `+14155550100`. A list is a 422.',
    },
    {
      name: 'source_phone_number',
      in: 'body',
      type: 'string',
      required: false,
      description:
        "The number to dial from, E.164: any active number in the workspace. Default: the draft's outbound FROM number.",
    },
    ...CALL_OPTIONS,
  ],
  'web-call-link': [
    {
      name: 'voice_agent_uuid',
      in: 'path',
      type: 'string',
      required: true,
      description:
        "The voice agent's UUID, the `agent_id` dispatch takes. One off the key's Agent Access list, or not in the workspace, is a 403.",
    },
    {
      name: 'version',
      in: 'body',
      type: 'string',
      required: false,
      description:
        '`published` or `draft`; default `published`, a 409 if the agent has none. `draft` runs the draft as it is when the call starts.',
    },
    {
      name: 'dynamic_variables',
      in: 'body',
      type: 'object',
      required: false,
      description:
        "Values for the agent's `{{variable.name}}` placeholders on this call: strings, numbers, booleans or null, up to 100. Names the version doesn't declare are dropped and listed in `ignored_variables`.",
    },
  ],
  'dispatch-get': [DISPATCH_ID],
  'dispatch-list': [
    {
      name: 'status',
      in: 'query',
      type: 'string',
      required: false,
      description:
        "`scheduled`, the default and only value: dispatches whose time hasn't come yet. Anything else is a 400.",
    },
    {
      name: 'agent_id',
      in: 'query',
      type: 'string',
      required: false,
      description: "Only this voice agent's dispatches. An agent the key can't use is a 403.",
    },
    {
      name: 'limit',
      in: 'query',
      type: 'integer',
      required: false,
      description: '1 to 100; default 25.',
    },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Dispatches to skip; default 0. Keep paging while `has_more` is true.',
    },
  ],
  'dispatch-reschedule': [
    DISPATCH_ID,
    {
      name: 'schedule_plan',
      in: 'body',
      type: 'string (date-time)',
      required: true,
      description:
        'The new time: ISO 8601 with a UTC offset or `Z`, at least 2 minutes and at most 30 days from now. The only field taken; any other is a 422.',
    },
  ],
  'dispatch-cancel': [
    DISPATCH_ID,
    {
      name: 'indexes',
      in: 'body',
      type: 'array of integers',
      required: false,
      description:
        'Calls to cancel, by `index` in Dispatch status (at least one). Omit it, or send no body, to cancel every waiting call.',
    },
  ],
  'control-get': [LIVE_CALL_ID],
  'control-command': [
    LIVE_CALL_ID,
    {
      name: 'type',
      in: 'body',
      type: 'string',
      required: true,
      description:
        "`end_call`, `say`, `add_context`, `transfer`, `assistant_control` or `ping`. Must be in the call's `capabilities` (`ping` always works).",
    },
    {
      name: 'command_id',
      in: 'body',
      type: 'string',
      required: false,
      description:
        '8–64 letters, digits, `-` or `_`; the idempotency key. Required for `end_call`, `say` and `transfer`.',
    },
    {
      name: 'goodbye_message',
      in: 'body',
      type: 'string',
      required: false,
      description: '`end_call`: a line spoken before hanging up, up to 500 characters.',
    },
    {
      name: 'content',
      in: 'body',
      type: 'string',
      required: false,
      description: '`say`: the line to speak, 1–2000 characters. Required for `say`.',
    },
    {
      name: 'interrupt',
      in: 'body',
      type: 'boolean',
      required: false,
      description: '`say`: cut off whatever the agent is saying first; default `true`.',
    },
    {
      name: 'allow_barge_in',
      in: 'body',
      type: 'boolean',
      required: false,
      description: '`say`: let the caller talk over the line; default `true`.',
    },
    {
      name: 'message',
      in: 'body',
      type: 'object',
      required: false,
      description: '`add_context`: the note, as `{role, content}`. Required for `add_context`.',
    },
    {
      name: 'message.content',
      in: 'body',
      type: 'string',
      required: false,
      description: "`add_context`: the note's text, 1–2000 characters. Required in `message`.",
    },
    {
      name: 'message.role',
      in: 'body',
      type: 'string',
      required: false,
      description:
        '`add_context`: `system` (default), a note the agent reads silently, or `user`, as if the caller said it.',
    },
    {
      name: 'trigger_response',
      in: 'body',
      type: 'boolean',
      required: false,
      description:
        '`add_context`: with `role: user`, whether the agent answers it now; default `true`. Ignored for `system`.',
    },
    {
      name: 'target',
      in: 'body',
      type: 'string',
      required: false,
      description:
        '`transfer`: an E.164 number or `sip:` URI, 3–128 characters; required. `assistant_control`: `agent` (default) or `caller`.',
    },
    {
      name: 'target_type',
      in: 'body',
      type: 'string',
      required: false,
      description: '`transfer`: `phone` (default) or `sip`.',
    },
    {
      name: 'transfer_mode',
      in: 'body',
      type: 'string',
      required: false,
      description: '`transfer`: `blind` (default), or `warm` to brief whoever answers before connecting.',
    },
    {
      name: 'summary',
      in: 'body',
      type: 'string',
      required: false,
      description: '`transfer`: the `warm` briefing when there is no `announcement`, up to 2000 characters.',
    },
    {
      name: 'announcement',
      in: 'body',
      type: 'string',
      required: false,
      description:
        '`transfer`: spoken on the call just before the transfer, up to 500 characters; also the `warm` briefing.',
    },
    {
      name: 'action',
      in: 'body',
      type: 'string',
      required: false,
      description: '`assistant_control`: `mute` or `unmute`. Required for `assistant_control`; web calls only.',
    },
  ],
  'observer-token': [
    LIVE_CALL_ID,
    {
      name: 'identity',
      in: 'body',
      type: 'string',
      required: false,
      description:
        '`observer_` then letters, digits, `-` or `_`, up to 64 characters; generated if omitted. Resend it to refresh the token.',
    },
  ],
  'calls-list': [
    {
      name: 'agent_uuid',
      in: 'query',
      type: 'string',
      required: false,
      description: "Only calls handled by these agents. Repeatable; an agent the key can't use is a 403.",
    },
    {
      name: 'campaign_uuid',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Only calls placed by this campaign.',
    },
    {
      name: 'phone_number',
      in: 'query',
      type: 'string',
      required: false,
      description:
        'Your line: calls placed from it (outbound) or received on it (inbound). Any formatting; no digits is a 400.',
    },
    {
      name: 'start_datetime',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Calls started at or after this time. ISO 8601; UTC when no offset is given.',
    },
    {
      name: 'end_datetime',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Calls started at or before this time, ISO 8601. Before `start_datetime` is a 422.',
    },
    {
      name: 'status',
      in: 'query',
      type: 'string',
      required: false,
      description: '`completed` or `failed`; any other value is ignored.',
    },
    {
      name: 'direction',
      in: 'query',
      type: 'string',
      required: false,
      description: '`inbound` or `outbound`. Repeatable.',
    },
    {
      name: 'type',
      in: 'query',
      type: 'string',
      required: false,
      description: '`web`, `inbound-phone` or `outbound-phone`. Repeatable.',
    },
    {
      name: 'ended_reason',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Exact end reason, like `customer-ended-call` or `no-answer`. Repeatable.',
    },
    {
      name: 'hangup_cause_code',
      in: 'query',
      type: 'string',
      required: false,
      description: "The carrier's hangup code, like `4000`. Repeatable.",
    },
    {
      name: 'hangup_source',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Who hung up, per the carrier, like `Callee`. Repeatable.',
    },
    {
      name: 'search',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Case-insensitive substring of `call_id`.',
    },
    {
      name: 'updated_since',
      in: 'query',
      type: 'string',
      required: false,
      description:
        'Calls whose record changed at or after this time, ISO 8601. With `sort_key=updated_at&sort_dir=asc`, the sync cursor.',
    },
    {
      name: 'sort_key',
      in: 'query',
      type: 'string',
      required: false,
      description:
        '`start_time`, `duration_ms` or `updated_at`; default `start_time`. Other values sort by `start_time`.',
    },
    {
      name: 'sort_dir',
      in: 'query',
      type: 'string',
      required: false,
      description: '`asc` or `desc`; default `desc`. Other values read as `desc`.',
    },
    {
      name: 'limit',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Rows per page, 1–500; default 25.',
    },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Rows to skip; default 0. Keep paging while `has_more` is true.',
    },
  ],
  'call-get': [CALL_ID],
  'call-transcript': [
    CALL_ID,
    {
      name: 'format',
      in: 'query',
      type: 'string',
      required: false,
      description: '`text`, `turns` or `full`; default `text`. Any other value is a 422.',
    },
  ],
  'call-messages': [CALL_ID],
  'call-structured-output': [CALL_ID],
  'call-latency': [CALL_ID],
  'call-cost': [CALL_ID],
  'call-events': [
    CALL_ID,
    {
      name: 'limit',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Events per page, 1–5000; default 1000.',
    },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Events to skip; default 0. Keep paging while `has_more` is true.',
    },
    {
      name: 'severity',
      in: 'query',
      type: 'string',
      required: false,
      description:
        '`debug`, `info`, `warn`, `error` or `fatal`, matched exactly. Repeatable; an unknown value is a 400.',
    },
    {
      name: 'category',
      in: 'query',
      type: 'string',
      required: false,
      description:
        '`call`, `telephony`, `pipeline`, `transcriber`, `model`, `voice`, `knowledge_base`, `memory`, `latency`, `transport`, `structured_output`, `webhook`, `skill` or `system`. Repeatable; unknown is a 400.',
    },
  ],
  'call-recording': [
    CALL_ID,
    {
      name: 'Range',
      in: 'header',
      type: 'string',
      required: false,
      description:
        'A byte range like `bytes=0-1048575`; the answer is a 206 with `Content-Range`. Past the end is a 416.',
    },
    {
      name: 'channel',
      in: 'query',
      type: 'string',
      required: false,
      description:
        '`stereo` (default, the only one produced today), `combined`, `user` or `agent`. Any other value is a 400.',
    },
    {
      name: 'download',
      in: 'query',
      type: 'boolean',
      required: false,
      description: '`true` adds `Content-Disposition: attachment` so a browser saves the file; default `false`.',
    },
  ],
  'call-recording-link': [CALL_ID],
  'call-actions': [
    CALL_ID,
    {
      name: 'limit',
      in: 'query',
      type: 'integer',
      required: false,
      description:
        'Actions to return, 1–500; default 100. You get the latest ones; `has_more` is true when there are older ones.',
    },
  ],
  'campaign-attempts': [
    {
      name: 'campaign_uuid',
      in: 'path',
      type: 'string',
      required: true,
      description: "The campaign's UUID.",
    },
    {
      name: 'limit',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Attempts per page, 1–500; default 100.',
    },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Attempts to skip; default 0. `total` counts every match.',
    },
    {
      name: 'contact_index',
      in: 'query',
      type: 'integer',
      required: false,
      description: "Only this contact's attempts, by its 0-based `contact_index`.",
    },
    {
      name: 'attempt',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Only the Nth attempt per contact; `1` is the first dial.',
    },
    {
      name: 'call_discovery',
      in: 'query',
      type: 'string',
      required: false,
      description: 'The outcome: `picked`, `voicemail`, `no-answer`, `busy` or `failed`. Repeatable.',
    },
    {
      name: 'call_status',
      in: 'query',
      type: 'string',
      required: false,
      description: '`pending`, `dialing`, `active`, `ended`, `skipped`, `cancelled` or `trigger_failed`. Repeatable.',
    },
  ],
};
