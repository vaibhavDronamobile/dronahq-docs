import { API_KEY_PLACEHOLDER, CAMPAIGN_UUID_PLACEHOLDER, IDEMPOTENCY_KEY_PLACEHOLDER } from './campaignApiSnippets';

export { API_KEY_PLACEHOLDER, CAMPAIGN_UUID_PLACEHOLDER, IDEMPOTENCY_KEY_PLACEHOLDER };

export const CALL_ID_PLACEHOLDER = '<CALL_ID>';
export const AGENT_UUID_PLACEHOLDER = '<VOICE_AGENT_UUID>';
export const DISPATCH_ID_PLACEHOLDER = '<DISPATCH_ID>';

export const EXAMPLE_DISPATCH_ID = '9a41c3e7-5d2b-4f8e-b6a0-2c7d1e9f3b58';

export const EXAMPLE_CALL_ID = '7c2e9b4d1f6a4e3b9d0c5a8f2b1e6d47';

export const EXAMPLE_DISPATCH_CALL_ID = '0d9c41e2a6f84b7c9e3f5a1b2c4d6e8f';

export const EXAMPLE_SCHEDULED_DISPATCH_ID = '4e7b2a90-1c3d-4f6e-8a5b-9d0c2e1f7a36';

const EXAMPLE_RESCHEDULE_AT = '2026-09-17T09:30:00+05:30';
const EXAMPLE_SCHEDULED_AT_UTC = '2026-09-17T04:00:00+00:00';

export type CallDataApiEndpointId =
  | 'dispatch-create'
  | 'test-call'
  | 'dispatch-get'
  | 'dispatch-list'
  | 'dispatch-reschedule'
  | 'dispatch-cancel'
  | 'web-call-link'
  | 'control-get'
  | 'control-command'
  | 'observer-token'
  | 'calls-list'
  | 'call-get'
  | 'call-transcript'
  | 'call-messages'
  | 'call-structured-output'
  | 'call-latency'
  | 'call-cost'
  | 'call-events'
  | 'call-recording'
  | 'call-recording-link'
  | 'call-actions'
  | 'campaign-attempts';

export type CallDataApiScope = 'none' | 'agent' | 'dispatch' | 'live' | 'call' | 'campaign';

export type CallDataApiGroupId = 'dispatch' | 'live' | 'calls' | 'call' | 'campaign';

export const CALL_DATA_API_GROUP_LABELS: Record<CallDataApiGroupId, string> = {
  dispatch: 'Place calls',
  live: 'Live call control',
  calls: 'Call list',
  call: 'Call details',
  campaign: 'Campaign',
};

export interface CallDataApiEndpoint {
  id: CallDataApiEndpointId;
  label: string;
  method: 'GET' | 'POST' | 'PATCH';

  path: string;
  scope: CallDataApiScope;
  group: CallDataApiGroupId;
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

const DISPATCH_NUMBERS = ['+919876543210', '+919812345678'];
const EXAMPLE_DISPATCH_METADATA = { order_id: 'A-1042' };

const TEST_CALL_NUMBER = '+919900112233';
export const EXAMPLE_TEST_CALL_DISPATCH_ID = 'c5e8a2f1-7b3d-4e9a-8c6f-0d1b2a3e4f59';

export const EXAMPLE_WEB_CALL_LINK_TOKEN = 'Jq3vT8xKp2LmN7wR4sB9dF6hC1zY5aE0gU_iO-tWkPe';

const SCHEDULED_CREATED_AT = '2026-09-16T05:20:44.108000+00:00';
const SCHEDULED_CALLS_UPDATED_AT = '2026-09-16T05:20:44.131877+00:00';

const EXAMPLE_COMMAND_ID = 'cmd_end_0001';

const EXAMPLE_START = '2026-09-01T00:00:00Z';
const EXAMPLE_END = '2026-09-30T23:59:59Z';

const PHONE_UUID_PLACEHOLDER = '<PHONE_UUID>';

const callLogItem = (agentUuid: string) => ({
  id: EXAMPLE_CALL_ID,
  call_id: EXAMPLE_CALL_ID,
  agent_uuid: agentUuid,
  agent_name: null,
  campaign_uuid: CAMPAIGN_UUID_PLACEHOLDER,
  has_recording: true,
  tools_used: 1,
  user_number: '+919876543210',
  from_number: '+918041234567',
  to_number: '+919876543210',
  provider: 'plivo',
  provider_call_sid: '4f3c2a1e-9b7d-4c6a-8e5f-1a2b3c4d5e6f',
  phone_uuid: PHONE_UUID_PLACEHOLDER,
  agent_draft: false,
  type: 'outbound-phone',
  direction: 'outbound',
  end_reason: 'customer-ended-call',
  end_reason_detail: '',
  hangup_cause_code: '4000',
  hangup_cause_name: 'Normal Hangup',
  hangup_source: 'Callee',
  stir_verification: '',
  answered_by: 'human',
  status: 'completed',
  start_time: '2026-09-16T04:12:09.120000+00:00',
  end_time: '2026-09-16T04:13:01.004000+00:00',
  updated_at: '2026-09-16T04:13:22.410000+00:00',
  duration_ms: 51884,
  cost: 0.0,
  credits: 1.42,
  llm_credits: 0.91,
  stt_credits: 0.27,
  tts_credits: 0.24,
  structured_output_credits: 0.0,
});

const EXAMPLE_TURNS = [
  {
    role: 'agent',
    text: "Hello Rahul, I'm calling about your pending payment of 1500 rupees.",
    seconds_from_start: 1.9,
    duration_ms: 4100,
    interrupted: false,
    filler: false,
  },
  {
    role: 'user',
    text: "Yes, I'll pay today.",
    seconds_from_start: 7.2,
    duration_ms: 1300,
    interrupted: false,
    filler: false,
  },
  {
    role: 'agent',
    text: "Thank you. I've noted that. Goodbye!",
    seconds_from_start: 9.4,
    duration_ms: 2200,
    interrupted: false,
    filler: false,
  },
];

const EXAMPLE_TRANSCRIPT_TEXT =
  "Agent: Hello Rahul, I'm calling about your pending payment of 1500 rupees.\nUser: Yes, I'll pay today.\nAgent: Thank you. I've noted that. Goodbye!\n";

const EXAMPLE_MESSAGES = EXAMPLE_TURNS.map(t => ({
  role: t.role,
  content: t.text,
  time_ms: Math.round(t.seconds_from_start * 1000),
  seconds_from_start: t.seconds_from_start,
  duration_ms: t.duration_ms,
  tool_calls: [],
}));

const EXAMPLE_STRUCTURED_OUTPUT = [
  {
    id: 'so_payment_confirmed',
    name: 'payment_confirmed',
    input_type: 'ai',
    schema_type: 'boolean',
    status: 'success',
    result: true,
    reason: null,
    model: 'gpt-4o-mini',
    provider: 'openai',
    metrics: { input_tokens: 412, output_tokens: 6, total_tokens: 418 },

    last_committed_at: '2026-09-16T04:13:03.512384+00:00',
  },
];

const EXAMPLE_LATENCY = {
  turnLatencyAverage: 812,
  transcriberLatencyAverage: 210,
  modelLatencyAverage: 380,
  voiceLatencyAverage: 222,
  endpointingLatencyAverage: 190,
  numAssistantInterrupted: 0,
  turnLatencies: [
    {
      turnId: 't1',
      transcriberLatency: 205,
      endpointingLatency: 188,
      modelFirstTokenLatency: 240,
      modelTotalLatency: 371,
      voiceFirstAudioLatency: 219,
      turnLatency: 795,
    },
  ],
};

const EXAMPLE_CONSUMPTION = {
  llm: {
    input_tokens: 3120,
    cached_input_tokens: 0,
    output_tokens: 214,
    model: 'gpt-4o-mini',
    provider: 'openai',
  },
  stt: { duration_seconds: 51.9, model: 'nova-3', provider: 'deepgram' },
  tts: {
    character_count: 148,
    model: 'eleven_flash_v2_5',
    provider: 'elevenlabs',
  },
  structured_output: {
    input_tokens: 412,
    output_tokens: 6,
    model: 'gpt-4o-mini',
    provider: 'openai',
  },
};

const EXAMPLE_CONSUMPTION_DETAIL = {
  billed: {
    llm: {
      input_tokens: 3120,
      cached_input_tokens: 0,
      cache_write_tokens: 0,
      output_tokens: 214,
      generation_count: 6,
      estimated_input_tokens: 0,
      estimated_output_tokens: 0,
      estimated_generations: 0,
      tool_call_generation_count: 0,
      provider: 'openai',
      model: 'gpt-4o-mini',
    },
    stt: { duration_seconds: 51.9, provider: 'deepgram', model: 'nova-3' },
    tts: {
      character_count: 148,
      provider: 'elevenlabs',
      model: 'eleven_flash_v2_5',
    },
    structured_output: {
      input_tokens: 412,
      output_tokens: 6,
      provider: 'openai',
      model: 'gpt-4o-mini',
    },
  },
  unbilled: {
    skills: {
      input_tokens: 0,
      output_tokens: 0,
      run_count: 0,
      invocation_count: 0,
      provider: '',
      model: '',
      reason: 'no skills section in the OpenMeter payload',
    },
    customer_key: {},
  },
  tts_verification: {
    billed_chars: 148,
    billed_source: 'provider_metric',
    provider_reported_chars: 148,
    text_channel_chars: 141,
    text_channel_delta_chars: -7,
    dispatch_chars: 148,
    dispatch_requests: 3,
    dispatch_minus_metric_chars: 0,
    text_channel_minus_dispatch_chars: -7,
    delta_chars: 0,
    delta_pct: 0.0,
    synthesis_requests: 3,
    cancelled_chars: 0,
    audio_seconds: 9.4,
    provider_reported_available: true,
  },
  waste: {
    llm_generations: 0,
    llm_input_tokens: 0,
    llm_output_tokens: 0,
    tts_character_count: 0,
    note: 'subset of the billed figures, not additional to them',
  },
  vendor: {
    call_seconds: 58.2,
    avatar_seconds: 0.0,
    avatar_provider: '',
    recording_seconds: 58.2,
    telephony_provider: 'twilio',
  },
  key_sources: {
    llm: 'managed',
    stt: 'managed',
    tts: 'managed',
    structured_output: 'managed',
  },
  summary: {
    has_unbilled_usage: false,
    unbilled_token_total: 0,
    tts_source: 'provider_metric',
    avatar_used: false,
    customer_key_components: [],
  },
};

const EXAMPLE_CREDITS = {
  total: 1.42,
  llm: 0.91,
  stt: 0.27,
  tts: 0.24,
  structured_output: 0.0,
};

const EXAMPLE_CAMPAIGN_FIELDS = {
  number: '+919876543210',
  customer_name: 'Rahul',
  outstanding_amount: '1500',
};

const EXAMPLE_CONTACT_COLUMNS = {
  customer_name: 'Rahul',
  outstanding_amount: '1500',
};

const exampleVariables = (agentUuid: string) => ({
  agent_id: agentUuid,
  channel_id: 1042,
  access_type: 'public',
  user_email: 'campaign-supervisor',
  phone_uuid: PHONE_UUID_PLACEHOLDER,
  provider: 'plivo',
  initiated_at_epoch_ms: 1789531929120,
  call: {
    direction: 'outbound',
    from: '+918041234567',
    to: '+919876543210',
    transport: 'livekit-ws',
  },
  created_by: { kind: 'campaign', id: CAMPAIGN_UUID_PLACEHOLDER },
  dispatch: {
    ...EXAMPLE_CONTACT_COLUMNS,
    campaign_uuid: CAMPAIGN_UUID_PLACEHOLDER,
    campaign_row_index: 12,
    campaign_fields: EXAMPLE_CAMPAIGN_FIELDS,
    dynamic_variables: EXAMPLE_CONTACT_COLUMNS,
  },
});

const EXAMPLE_EVENTS = [
  {
    timestamp: '2026-09-16T04:12:16.902000+00:00',
    seq: 41,
    category: 'transcriber',
    event_name: 'agent.transcriber.finalTranscript',
    turn_id: 'turn_2',
    span_id: null,
    parent_span_id: null,
    severity: 'debug',
    body: 'Deepgram final transcript',
    attributes: {
      transcript: "Yes, I'll pay today.",
      language: 'en',
      confidence: 0.97,
    },
    consumption: {},
    skill_selection: null,
    skill_execution: null,
    skill_extraction: null,
  },
  {
    timestamp: '2026-09-16T04:12:17.288000+00:00',
    seq: 42,
    category: 'model',
    event_name: 'agent.model.responseSucceeded',
    turn_id: 'turn_2',
    span_id: null,
    parent_span_id: null,
    severity: 'info',
    body: 'LLM response received',
    attributes: {
      turnId: 'turn_2',
      model: 'gpt-4o-mini',
      completionText: "Thank you. I've noted that. Goodbye!",
      spokenText: "Thank you. I've noted that. Goodbye!",
      completionLength: 36,
      chunks: 9,
      streamingPath: true,
    },
    consumption: {
      input_tokens: 1180,
      cached_input_tokens: 0,
      cache_write_tokens: 0,
      output_tokens: 12,
    },
    skill_selection: null,
    skill_execution: null,
    skill_extraction: null,
  },
  {
    timestamp: '2026-09-16T04:12:17.510000+00:00',
    seq: 43,
    category: 'voice',
    event_name: 'agent.voice.firstAudioReceived',
    turn_id: 'turn_2',
    span_id: null,
    parent_span_id: null,
    severity: 'info',
    body: 'ElevenLabs first audio received',
    attributes: {
      turnId: 'turn_2',
      startupMs: 219,
      provider: 'elevenlabs',
      model: 'eleven_flash_v2_5',
      voiceId: '21m00Tcm4TlvDq8ikWAM',
      sampleRate: 16000,
    },
    consumption: {},
    skill_selection: null,
    skill_execution: null,
    skill_extraction: null,
  },
];

export function buildCallDataApiEndpoints(opts: {
  baseUrl: string;

  agentUuid?: string | null;

  appUrl?: string;

  dispatchId?: string | null;
}): CallDataApiEndpoint[] {
  const base = trimBase(opts.baseUrl);
  const appBase = trimBase(opts.appUrl ?? opts.baseUrl);

  const trimmedAgent = (opts.agentUuid ?? '').trim();
  const hasAgent = trimmedAgent.length > 0;
  const agentUuid = hasAgent ? trimmedAgent : AGENT_UUID_PLACEHOLDER;
  const callId = CALL_ID_PLACEHOLDER;
  const campaignUuid = CAMPAIGN_UUID_PLACEHOLDER;
  const dispatchId = (opts.dispatchId ?? '').trim() || DISPATCH_ID_PLACEHOLDER;

  const dispatchBody = {
    agent_id: agentUuid,
    destination_phonenumber: DISPATCH_NUMBERS,
    agent_version: 'published',
    agent_overrides: { dynamic_variables: { customer_name: 'Rahul' } },
    metadata: EXAMPLE_DISPATCH_METADATA,
  };
  const testCallBody = {
    agent_id: agentUuid,
    destination_phonenumber: TEST_CALL_NUMBER,
    agent_overrides: { dynamic_variables: { customer_name: 'Rahul' } },
  };
  const webCallLinkBody = {
    version: 'published',
    dynamic_variables: { customer_name: 'Rahul' },
  };
  const endCallBody = {
    type: 'end_call',
    goodbye_message: 'Thanks for your time. Goodbye!',
    command_id: EXAMPLE_COMMAND_ID,
  };

  const listQuery = [
    `start_datetime=${EXAMPLE_START}`,
    `end_datetime=${EXAMPLE_END}`,
    ...(hasAgent ? [`agent_uuid=${agentUuid}`] : []),
    'limit=25',
    'offset=0',
  ].join('&');

  const dispatchListQuery = [
    'status=scheduled',
    ...(hasAgent ? [`agent_id=${agentUuid}`] : []),
    'limit=25',
    'offset=0',
  ].join('&');

  const byId: Record<CallDataApiEndpointId, CallDataApiEndpoint> = {
    'dispatch-create': {
      id: 'dispatch-create',
      label: 'Dispatch calls',
      method: 'POST',
      path: '/voice/outbound/dispatch',
      scope: 'agent',
      group: 'dispatch',
      summary:
        "Place outbound calls with a voice agent — one call per number in `destination_phonenumber` (E.164; one string or a list of up to 500, repeats dropped). The 202 means queued, not dialed: calls start as the workspace's API concurrency allows, so poll `status_url` for each number's progress — `calls` gives each number the `index` it has there. `source_phone_number` is optional — without it the agent's default outbound number is used. `agent_version: \"draft\"` runs the agent's unpublished draft, like the in-app test call. `agent_overrides` changes settings for these calls only, and its `dynamic_variables` fill the agent's `{{variables}}` (names the agent doesn't declare are dropped and listed in `ignored_variables`). `metadata` (up to 8 KB) comes back on every webhook and on live control. Fields dispatch doesn't take are ignored and listed in `ignored_fields`. To dial later, send `schedule_plan` — ISO 8601 with an offset, e.g. `2026-09-17T09:30:00+05:30`, up to 30 days ahead: the calls wait as `scheduled` until then, and the 202 echoes the time in UTC as `scheduled_at` (`null` when they dial now). A time in the past or under 10 seconds away is a 400, and a `draft` can't be scheduled. Send an `Idempotency-Key`: a retry with the same key returns the first response instead of calling everyone again.",
      curl: [
        `curl -X POST '${base}/voice/outbound/dispatch' \\`,
        jsonContentType,
        authHeaderCont,
        idempotencyHeader,
        dataArg(dispatchBody),
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({
        agent_id: agentUuid,
        destination_phonenumber: DISPATCH_NUMBERS,
        source_phone_number: null,
        agent_version: 'published',
        agent_overrides: dispatchBody.agent_overrides,
        metadata: EXAMPLE_DISPATCH_METADATA,

        schedule_plan: null,
      }),
      responseLabel: 'Response — 202 Accepted',
      responseJson: json({
        dispatch_id: EXAMPLE_DISPATCH_ID,
        accepted: DISPATCH_NUMBERS.length,
        duplicates_removed: 0,
        ignored_overrides: [],
        ignored_fields: [],
        ignored_variables: [],
        calls: DISPATCH_NUMBERS.map((phone_number, index) => ({
          index,
          phone_number,
        })),
        status_url: `/voice/outbound/dispatch/${EXAMPLE_DISPATCH_ID}`,
        scheduled_at: null,
      }),
    },
    'test-call': {
      id: 'test-call',
      label: 'Test call (draft)',
      method: 'POST',
      path: '/voice/outbound/test_call',
      scope: 'agent',
      group: 'dispatch',
      summary:
        "Place one test call that runs the agent's current draft — unpublished changes included, no publish needed. `destination_phonenumber` is a single E.164 number (a list is refused), and there is no `agent_version`: real calls go through Dispatch calls, which runs the published version. The call takes one of the workspace's API call slots before the 202, so a `429` with `Retry-After` means none is free and nothing was queued. The reply is Dispatch calls' plus `agent_version: \"draft\"`; follow the call with Dispatch status and Cancel queued calls. `agent_overrides`, its `dynamic_variables` and `metadata` work as on Dispatch calls. Send an `Idempotency-Key`: a retry with the same key returns the first response instead of calling again.",
      curl: [
        `curl -X POST '${base}/voice/outbound/test_call' \\`,
        jsonContentType,
        authHeaderCont,
        idempotencyHeader,
        dataArg(testCallBody),
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({
        agent_id: agentUuid,
        destination_phonenumber: TEST_CALL_NUMBER,
        source_phone_number: null,
        agent_overrides: testCallBody.agent_overrides,
        metadata: EXAMPLE_DISPATCH_METADATA,
      }),
      responseLabel: 'Response — 202 Accepted',
      responseJson: json({
        dispatch_id: EXAMPLE_TEST_CALL_DISPATCH_ID,
        accepted: 1,
        duplicates_removed: 0,
        ignored_overrides: [],
        ignored_fields: [],
        ignored_variables: [],
        calls: [{ index: 0, phone_number: TEST_CALL_NUMBER }],
        status_url: `/voice/outbound/dispatch/${EXAMPLE_TEST_CALL_DISPATCH_ID}`,

        scheduled_at: null,
        agent_version: 'draft',
      }),
    },
    'dispatch-get': {
      id: 'dispatch-get',
      label: 'Dispatch status',
      method: 'GET',
      path: `/voice/outbound/dispatch/${dispatchId}`,
      scope: 'dispatch',
      group: 'dispatch',
      summary:
        "One dispatch's progress: a count per status, and an entry per number with its `status` — `scheduled` (waiting for the dispatch's `scheduled_at`), `queued` (waiting for a slot), `dialing` (ringing or on the call), `retrying`, then `answered`, `unanswered`, `failed` or `cancelled` — plus `attempts`, timings and any error. For a scheduled dispatch, `schedule_state` is `pending` until its time, then `fired` (stamped in `fired_at`); `missed` if it could not dial within 15 minutes of the time (its calls fail with `SCHEDULE_MISSED`), or `cancelled` once every call was cancelled first. All three are null on a dispatch that dialled at once. `call_id` appears once a number starts dialing: use it with the Live call routes while the call is on, and with Get call once the call's record is written, a few minutes after hang-up (a 404 until then; an agent with Zero Data Retention or call logging off keeps no record of an answered call). `completed` counts answered plus unanswered, and `finished` turns true once every call has a final status; each call's `updated_at` says when it last changed. Dispatches are kept for 30 days.",
      curl: [`curl -X GET '${base}/voice/outbound/dispatch/${dispatchId}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,

      responseJson: json({
        dispatch_id: EXAMPLE_DISPATCH_ID,
        agent_id: agentUuid,
        created_at: '2026-09-16T04:12:01.512000+00:00',
        scheduled_at: null,
        schedule_state: null,
        fired_at: null,
        total: 2,
        scheduled: 0,
        queued: 1,
        dialing: 0,
        completed: 1,
        answered: 1,
        unanswered: 0,
        failed: 0,
        retrying: 0,
        cancelled: 0,
        finished: false,
        calls: [
          {
            index: 0,
            phone_number: DISPATCH_NUMBERS[0],
            status: 'answered',
            attempts: 1,
            error_code: null,
            error_message: null,
            started_at: '2026-09-16T04:12:02.004000+00:00',
            completed_at: '2026-09-16T04:13:01.420000+00:00',
            call_id: EXAMPLE_DISPATCH_CALL_ID,
            updated_at: '2026-09-16T04:13:01.436218+00:00',
          },
          {
            index: 1,
            phone_number: DISPATCH_NUMBERS[1],
            status: 'queued',
            attempts: 0,
            error_code: null,
            error_message: null,
            started_at: null,
            completed_at: null,
            call_id: null,
            updated_at: '2026-09-16T04:12:01.538104+00:00',
          },
        ],
      }),
    },
    'dispatch-list': {
      id: 'dispatch-list',
      label: 'List scheduled dispatches',
      method: 'GET',
      path: '/voice/outbound/dispatch',
      scope: 'none',
      group: 'dispatch',
      summary:
        "Dispatches sent with `schedule_plan` whose time hasn't come yet, the next to dial first. `scheduled` counts the calls still waiting for the time and `cancelled` the ones stopped; `status_url` is the dispatch's Dispatch status. `status=scheduled` is the only list offered. Narrow with `agent_id`, and page with `limit` and `offset` while `has_more` is true — there is no total. A dispatch still listed after its `scheduled_at` has not been dialled.",
      curl: [`curl -X GET '${base}/voice/outbound/dispatch?${dispatchListQuery}' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({
        status: 'scheduled',
        agent_id: hasAgent ? agentUuid : null,
        limit: 25,
        offset: 0,
      }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        dispatches: [
          {
            dispatch_id: EXAMPLE_SCHEDULED_DISPATCH_ID,
            agent_id: agentUuid,
            created_at: SCHEDULED_CREATED_AT,
            scheduled_at: EXAMPLE_SCHEDULED_AT_UTC,
            total: DISPATCH_NUMBERS.length,
            scheduled: DISPATCH_NUMBERS.length,
            cancelled: 0,
            status_url: `/voice/outbound/dispatch/${EXAMPLE_SCHEDULED_DISPATCH_ID}`,
          },
        ],
        has_more: false,
      }),
    },
    'dispatch-reschedule': {
      id: 'dispatch-reschedule',
      label: 'Reschedule dispatch',
      method: 'PATCH',
      path: `/voice/outbound/dispatch/${dispatchId}`,
      scope: 'dispatch',
      group: 'dispatch',
      summary:
        'Move a scheduled dispatch to a new time before it dials: `schedule_plan`, ISO 8601 with an offset, at least 2 minutes and at most 30 days from now. Only the time changes — to change the numbers or settings, cancel the calls and dispatch again. A dispatch due within the next 2 minutes, or no longer waiting for its time (`schedule_state` other than `pending`), is a 409. Sending the time it already has changes nothing. The answer is its Dispatch status, with the new time in UTC as `scheduled_at`.',
      curl: [
        `curl -X PATCH '${base}/voice/outbound/dispatch/${dispatchId}' \\`,
        jsonContentType,
        authHeaderCont,
        `  -d '{"schedule_plan": "${EXAMPLE_RESCHEDULE_AT}"}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({ schedule_plan: EXAMPLE_RESCHEDULE_AT }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        dispatch_id: EXAMPLE_SCHEDULED_DISPATCH_ID,
        agent_id: agentUuid,
        created_at: SCHEDULED_CREATED_AT,
        scheduled_at: EXAMPLE_SCHEDULED_AT_UTC,
        schedule_state: 'pending',
        fired_at: null,
        total: DISPATCH_NUMBERS.length,
        scheduled: DISPATCH_NUMBERS.length,
        queued: 0,
        dialing: 0,
        completed: 0,
        answered: 0,
        unanswered: 0,
        failed: 0,
        retrying: 0,
        cancelled: 0,
        finished: false,
        calls: DISPATCH_NUMBERS.map((phone_number, index) => ({
          index,
          phone_number,
          status: 'scheduled',
          attempts: 0,
          error_code: null,
          error_message: null,
          started_at: null,
          completed_at: null,
          call_id: null,
          updated_at: SCHEDULED_CALLS_UPDATED_AT,
        })),
      }),
    },
    'dispatch-cancel': {
      id: 'dispatch-cancel',
      label: 'Cancel queued calls',
      method: 'POST',
      path: `/voice/outbound/dispatch/${dispatchId}/cancel`,
      scope: 'dispatch',
      group: 'dispatch',
      summary:
        "Stop calls that haven't dialed yet — waiting for their scheduled time (`scheduled`), for a concurrency slot (`queued`) or for a retry (`retrying`). They become `cancelled` and are never dialed; once a scheduled dispatch has no call left waiting for its time, its `schedule_state` reads `cancelled`. Send `indexes` to pick calls by their `index` in Dispatch status, or no body to cancel every waiting call. Each call comes back with its `call_id` as Dispatch status shows it (one cancelled while `retrying` keeps its last attempt's). A call already dialing or ended is left alone — to hang up a live one, use Control call with `end_call`. If nothing could be cancelled the answer is a 409; cancelling the same call twice is not an error.",
      curl: [
        `curl -X POST '${base}/voice/outbound/dispatch/${dispatchId}/cancel' \\`,
        jsonContentType,
        authHeaderCont,
        `  -d '{"indexes": [1]}'`,
      ].join('\n'),
      requestLabel: `${REQUEST_BODY} (optional)`,
      requestJson: json({ indexes: [1] }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        dispatch_id: EXAMPLE_DISPATCH_ID,
        cancelled: 1,
        calls: [
          {
            index: 1,
            phone_number: DISPATCH_NUMBERS[1],
            status: 'cancelled',
            cancelled: true,
            call_id: null,
            detail: null,
          },
        ],
      }),
    },
    'web-call-link': {
      id: 'web-call-link',
      label: 'Web call link',
      method: 'POST',
      path: `/voice/agents/${agentUuid}/web_call_links`,
      scope: 'agent',
      group: 'dispatch',
      summary:
        "Make a one-time link to talk to the agent in a browser: no phone number, no sign-in. Send `url` to one person; it is good for one call, started before `expires_at` (15 minutes). Opening the page doesn't use it; starting the call does. `version` is `published` (default; a 409 if the agent has none) or `draft`, which runs the draft as it is when the call starts. `dynamic_variables` fill the agent's `{{variable.name}}` placeholders for that call (names the version doesn't declare are dropped and listed in `ignored_variables`). The call uses the workspace's credits (a 402 when there are none) and a Web Widget line: when every line is busy the page says so and the link still works. Anyone with the link can use it, and it can't be revoked, so share it with care. Each request makes a new link.",
      curl: [
        `curl -X POST '${base}/voice/agents/${agentUuid}/web_call_links' \\`,
        jsonContentType,
        authHeaderCont,
        dataArg(webCallLinkBody),
      ].join('\n'),
      requestLabel: `${REQUEST_BODY} (optional)`,
      requestJson: json(webCallLinkBody),
      responseLabel: 'Response — 201 Created',
      responseJson: json({
        url: `${appBase}/voice/link/${EXAMPLE_WEB_CALL_LINK_TOKEN}`,
        token: EXAMPLE_WEB_CALL_LINK_TOKEN,
        expires_at: '2026-09-16T04:27:01+00:00',
        agent_uuid: agentUuid,
        version: 'published',
        ignored_variables: [],
      }),
    },
    'control-get': {
      id: 'control-get',
      label: 'Live status',
      method: 'GET',
      path: `/voice/control/${callId}`,
      scope: 'live',
      group: 'live',
      summary:
        'Where a call is right now: `status` moves `initiating` → `ringing` → `in_progress` → `ended`, and `capabilities` lists the command `type`s Control call accepts at this moment — only `end_call` until the call is answered. `controllable` is true while `in_progress`. `metadata` is what the dispatch sent, and `created_by` the API key that placed it; once the call ends they read `{}` and `unknown`. No API key: the call_id is the credential. An unknown call_id is a 404.',
      curl: `curl -X GET '${base}/voice/control/${callId}'`,
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        call_id: callId,
        agent_id: agentUuid,
        channel_id: 1042,
        direction: 'outbound',
        status: 'in_progress',
        controllable: true,
        capabilities: ['say', 'add_context', 'end_call', 'transfer'],
        created_by: {
          kind: 'api_key',
          id: '5b1e0c3a-8d2f-4a6e-9b7c-1d0e2f3a4b5c',
        },
        metadata: EXAMPLE_DISPATCH_METADATA,
        started_at: '2026-09-16T04:12:09.120000Z',
        ended_at: null,
        ended_reason: null,
      }),
    },
    'control-command': {
      id: 'control-command',
      label: 'Control call',
      method: 'POST',
      path: `/voice/control/${callId}`,
      scope: 'live',
      group: 'live',
      summary:
        "Act on a live call; the body's `type` picks the command. `end_call` hangs up, after an optional `goodbye_message`. `say` speaks `content` now (`interrupt`, `allow_barge_in`). `add_context` gives the agent a silent `message` (`{role, content}`). `transfer` hands a phone call to `target` (`transfer_mode` blind or warm, optional `summary`) and answers 202. `assistant_control` mutes or unmutes (web calls only), and `ping` checks the path end to end. `say`, `end_call` and `transfer` need a `command_id` (8–64 letters, digits, `-`, `_`): it is the idempotency key, so on a 5xx or 504 retry once with the same one; a stored answer comes back with `Idempotent-Replayed: true`. A command the call can't take yet is a 409 — check `capabilities` first. Unknown fields are refused with a 400.",
      curl: [`curl -X POST '${base}/voice/control/${callId}' \\`, jsonContentType, dataArg(endCallBody)].join('\n'),
      requestLabel: `${REQUEST_BODY} — end_call`,
      requestJson: json(endCallBody),
      responseLabel: RESPONSE_OK,

      responseJson: json({
        ok: true,
        type: 'end_call',
        command_id: EXAMPLE_COMMAND_ID,
        applied: 'scheduled',
        result: { goodbye: true },
        latency_ms: 84,
      }),
    },
    'observer-token': {
      id: 'observer-token',
      label: 'Listen in',
      method: 'POST',
      path: `/voice/observer/${callId}`,
      scope: 'live',
      group: 'live',
      summary:
        "A listen-only token for the call. Join with the LiveKit client SDK — `new Room().connect(livekit_url, token)` — to hear it live. The token can only join this call, can't speak or send data, and expires with the call. POST again with the same `identity` (optional: `observer_` followed by letters, digits, `-` or `_`) to refresh it.",
      curl: `curl -X POST '${base}/voice/observer/${callId}'`,
      requestLabel: `${REQUEST_BODY} (optional)`,
      requestJson: json({ identity: null }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        token: 'eyJhbGciOiJIUzI1NiJ9.<claims>.<signature>',
        livekit_url: 'wss://livekit.example.com',
        room: `outbound-pre-_${callId}`,
        identity: 'observer_3fa9c1d27b44',
        expires_at: '2026-09-16T04:28:09.734512Z',
      }),
    },
    'calls-list': {
      id: 'calls-list',
      label: 'List calls',
      method: 'GET',
      path: '/voice/calls',
      scope: 'none',
      group: 'calls',
      summary:
        "Every voice call the key can see — campaign, API-dispatch, inbound and web — newest first, with the same columns and credits breakdown as the Call Logs screen. Narrow with `agent_uuid` (repeatable), `campaign_uuid`, `phone_number` (your line: the number a call was placed from or received on), a `start_datetime`/`end_datetime` window, `status`, `direction`, `type`, `ended_reason` or a hangup code. To sync, pass `updated_since` with `sort_key=updated_at&sort_dir=asc` and upsert on `call_id` — a call changes after it ends, and an answered one first appears up to a few minutes after hang-up. `duration_ms` runs from when the call was placed, so an outbound call's includes the ringing. `phone_uuid` is your number's id, the `from_phone_uuid` the campaign API takes. Page with `offset`/`limit` and keep going while `has_more` is true. Rows expire after 30 days.",
      curl: [`curl -X GET '${base}/voice/calls?${listQuery}' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({
        agent_uuid: hasAgent ? agentUuid : null,
        campaign_uuid: null,
        start_datetime: EXAMPLE_START,
        end_datetime: EXAMPLE_END,
        status: null,
        type: null,
        direction: null,
        ended_reason: null,
        hangup_cause_code: null,
        hangup_source: null,
        phone_number: null,
        updated_since: null,
        search: null,
        sort_key: 'start_time',
        sort_dir: 'desc',
        limit: 25,
        offset: 0,
      }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        call_logs: [callLogItem(agentUuid)],
        has_more: true,
      }),
    },
    'call-get': {
      id: 'call-get',
      label: 'Get call',
      method: 'GET',
      path: `/voice/calls/${callId}`,
      scope: 'call',
      group: 'call',
      summary:
        "One call in full, in one round-trip: the list row plus every payload the per-call routes below return separately — the rendered transcript, the per-turn `messages` log, the `structured_output` results, `latency`, `consumption` (+ `consumption_detail`), the runtime `variables`, and — for a campaign call — the contact's CSV row as `campaign_fields`. `metadata` is what the post-call webhook sends as `metadata`: your dispatch `metadata`, or a campaign contact's columns. `dispatch_id` and `dispatch_index` say which Dispatch calls request placed the call (null otherwise). An unanswered call carries no dispatch block: `variables` is `{}` (only `access_type` on a draft call), `metadata` is `{}` and `campaign_fields` null. Events and the recording are not included; fetch those on their own. An answered call can be a 404 for up to a few minutes after hang-up, until its record is written, and is always one on an agent with Zero Data Retention or call logging off.",
      curl: [`curl -X GET '${base}/voice/calls/${callId}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        call: {
          ...callLogItem(agentUuid),
          agent_version_id: 'v7',
          transcript_text: EXAMPLE_TRANSCRIPT_TEXT,
          messages: EXAMPLE_MESSAGES,
          structured_output: EXAMPLE_STRUCTURED_OUTPUT,
          latency: EXAMPLE_LATENCY,
          consumption: EXAMPLE_CONSUMPTION,
          consumption_detail: EXAMPLE_CONSUMPTION_DETAIL,
          variables: exampleVariables(agentUuid),
          campaign_fields: EXAMPLE_CAMPAIGN_FIELDS,

          metadata: EXAMPLE_CONTACT_COLUMNS,
          dispatch_id: null,
          dispatch_index: null,
        },
      }),
    },
    'call-transcript': {
      id: 'call-transcript',
      label: 'Get transcript',
      method: 'GET',
      path: `/voice/calls/${callId}/transcript`,
      scope: 'call',
      group: 'call',
      summary:
        "The call's transcript in one of three shapes. `format=text` (the default) is the rendered `User: … / Agent: …` text; `format=turns` is the spoken turns as `[{role, text, seconds_from_start, duration_ms, interrupted, filler}]` — `interrupted` marks a reply the caller cut off (its `text` is only what played), `filler` a phrase spoken around a tool call; `format=full` is the raw per-turn `messages` log with tool calls and word confidences. `seconds_from_start` counts from when the call was placed, so on an outbound call it includes the ringing. A call with no conversation is still 200, with an empty transcript.",
      curl: [`curl -X GET '${base}/voice/calls/${callId}/transcript?format=turns' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ format: 'turns' }),
      responseLabel: RESPONSE_OK,

      responseJson: json({
        status: 'success',
        call_id: callId,
        format: 'turns',
        turns: EXAMPLE_TURNS,
      }),
    },
    'call-messages': {
      id: 'call-messages',
      label: 'Get messages',
      method: 'GET',
      path: `/voice/calls/${callId}/messages`,
      scope: 'call',
      group: 'call',
      summary:
        'The raw per-turn message log — what the Messages tab shows. Every role (`system`, `user`, `agent`, `agent-unspoken`, `tool-call`, `tool-result`) with timing, tool calls and results, word-level confidences and the skill that was driving. The same array as `/transcript?format=full`.',
      curl: [`curl -X GET '${base}/voice/calls/${callId}/messages' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        call_id: callId,
        messages: EXAMPLE_MESSAGES,
      }),
    },
    'call-structured-output': {
      id: 'call-structured-output',

      label: 'Get call structured output',
      method: 'GET',
      path: `/voice/calls/${callId}/structured_output`,
      scope: 'call',
      group: 'call',
      summary:
        'The end-of-call extraction results — what the Structured Outputs tab shows: one entry per structured output configured on the agent. Read `status` before `result`: `success` carries a value, `skipped` means the call connected but nobody spoke, `failed` says why in `reason`, and `pending` means the step never got to mark anything. An empty list when the agent has none configured, and for a call that never connected (no answer, busy, failed dial).',
      curl: [`curl -X GET '${base}/voice/calls/${callId}/structured_output' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        call_id: callId,
        structured_output: EXAMPLE_STRUCTURED_OUTPUT,
      }),
    },
    'call-latency': {
      id: 'call-latency',
      label: 'Get latency',
      method: 'GET',
      path: `/voice/calls/${callId}/latency`,
      scope: 'call',
      group: 'call',
      summary:
        "Per-turn latency and the call's averages, in milliseconds — what the Latency Summary tab shows. `turnLatencies[]` breaks each turn into transcriber, endpointing, model (first token and total) and voice (first audio) timings; the `*Average` fields roll them up. `{}` for a call that never reached the agent.",
      curl: [`curl -X GET '${base}/voice/calls/${callId}/latency' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        call_id: callId,
        latency: EXAMPLE_LATENCY,
      }),
    },
    'call-cost': {
      id: 'call-cost',
      label: 'Get cost',
      method: 'GET',
      path: `/voice/calls/${callId}/cost`,
      scope: 'call',
      group: 'call',
      summary:
        'What the call cost and what it consumed — what the Call Cost tab shows. `credits` is the billed breakdown (total, LLM, STT, TTS, structured output); `consumption` is the raw usage — tokens, STT seconds, TTS characters, with model and provider per component; `consumption_detail` splits it into billed vs unbilled. A credit value is null, never zero, when the lookup is unavailable.',
      curl: [`curl -X GET '${base}/voice/calls/${callId}/cost' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        call_id: callId,
        credits: EXAMPLE_CREDITS,
        consumption: EXAMPLE_CONSUMPTION,
        consumption_detail: EXAMPLE_CONSUMPTION_DETAIL,
      }),
    },
    'call-events': {
      id: 'call-events',
      label: 'Get events',
      method: 'GET',
      path: `/voice/calls/${callId}/events`,
      scope: 'call',
      group: 'call',
      summary:
        "The call's event timeline — what the Logs tab shows: every pipeline, telephony, transcriber, model (tool calls included), voice, webhook and skill event in order, each with its `turn_id`, structured `attributes` and, where a model ran, its `consumption`. A typical call has hundreds, so page with `offset`/`limit` and keep going while `has_more` is true, or narrow first with `severity` (debug, info, warn, error, fatal) and `category` (repeatable) — an unknown value is a 400.",
      curl: [`curl -X GET '${base}/voice/calls/${callId}/events?limit=1000&offset=0' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({
        limit: 1000,
        offset: 0,
        severity: null,
        category: null,
      }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        call_id: callId,
        events: EXAMPLE_EVENTS,
        has_more: false,
      }),
    },
    'call-recording': {
      id: 'call-recording',
      label: 'Download recording',
      method: 'GET',
      path: `/voice/calls/${callId}/recording`,
      scope: 'call',
      group: 'call',
      summary:
        'The call recording as an MP3, streamed straight back to you — no link is minted and nothing is left publicly reachable. Byte ranges are honoured, so a player can scrub or a download can resume. `download=true` adds an attachment disposition. Check `has_recording` on the call first: a call that never connected, or an agent with recording disabled, has none (404).',
      curl: [
        `curl -X GET '${base}/voice/calls/${callId}/recording?channel=stereo&download=true' \\`,
        authHeaderCont,
        `  -o recording-${callId}.mp3`,
      ].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ channel: 'stereo', download: true }),

      responseLabel: 'Response — 200 OK, audio/mpeg (described)',
      responseJson: json({
        content_type: 'audio/mpeg',
        body: '<MP3 bytes>',
        headers: {
          'Accept-Ranges': 'bytes',
          'Content-Length': '829442',
          'Content-Disposition': `attachment; filename="recording-${callId}-stereo.mp3"`,
        },
        partial_content: 'Send a `Range` header to receive 206 with `Content-Range`.',
      }),
    },
    'call-recording-link': {
      id: 'call-recording-link',
      label: 'Get recording link',
      method: 'GET',
      path: `/voice/calls/${callId}/recording_link`,
      scope: 'call',
      group: 'call',
      summary:
        "The keyless `recording_url` the call's post-call webhook sent, with when it expires — use it to find the link again without keeping the webhook. Anyone with the link can play the recording until `expires_at`, 15 days after the webhook was sent. Nothing is created or extended here: `url` is null when the agent has no post-call webhook, the webhook leaves the recording out or hasn't been sent yet, or the link has expired. Download recording works without a link.",
      curl: [
        `curl -X GET '${base}/voice/calls/${callId}/recording_link' \\`,
        authHeader,
      ].join('\n'),
      requestLabel: NO_BODY,
      requestJson: json({}),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        call_id: callId,
        agent_uuid: agentUuid,
        url: `https://<your-dronahq-host>/voice-recordings/${callId}`,
        expires_at: '2026-10-01T04:17:00.204118+00:00',
      }),
    },
    'call-actions': {
      id: 'call-actions',
      label: 'Get actions',
      method: 'GET',
      path: `/voice/calls/${callId}/actions`,
      scope: 'call',
      group: 'call',
      summary:
        "The commands sent to the call through live call control, oldest first: each `say`, `add_context`, `assistant_control`, `transfer` and `end_call`, whoever sent it, with its `result` (`ok`, `error`, `timeout` or `pending`). It works while the call is still live. In `args`, texts over 200 characters are cut, `<field>_len` gives the full length, and a transfer target shows only its last 4 characters. Commands refused before they reached the call aren't listed. An unknown `call_id` returns an empty list, not a 404.",
      curl: [
        `curl -X GET '${base}/voice/calls/${callId}/actions?limit=100' \\`,
        authHeader,
      ].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ limit: 100 }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        call_id: callId,
        actions: [
          {
            type: 'say',
            at: '2026-09-16T04:12:40.512331+00:00',
            result: 'ok',
            command_id: 'say-0001',
            args: {
              content: 'One moment, I am checking your order.',
              content_len: 37,
              interrupt: true,
              allow_barge_in: true,
            },
          },
        ],
        has_more: false,
      }),
    },
    'campaign-attempts': {
      id: 'campaign-attempts',
      label: 'List attempts',
      method: 'GET',
      path: `/voice/campaigns/${campaignUuid}/attempts`,
      scope: 'campaign',
      group: 'campaign',
      summary:
        "Every dial attempt of a campaign, from the campaign's own registry — permanent, one record per ATTEMPT (a retried contact appears once per retry), including contacts that were never dialed and why. A campaign that hasn't started lists one `pending` attempt per contact. `call_discovery` is the outcome; `call_id` is what to fetch from `/voice/calls/{call_id}` for the transcript or recording. The telemetry joined onto each attempt (`started_at`, `duration_ms`, `ended_reason`, …) is null once the call is older than 30 days. `total` counts every record matching the filters.",
      curl: [`curl -X GET '${base}/voice/campaigns/${campaignUuid}/attempts?limit=100&offset=0' \\`, authHeader].join(
        '\n'
      ),
      requestLabel: QUERY_PARAMS,
      requestJson: json({
        limit: 100,
        offset: 0,
        contact_index: null,
        attempt: null,
        call_discovery: null,
        call_status: null,
      }),
      responseLabel: RESPONSE_OK,

      responseJson: json({
        status: 'success',
        campaign_uuid: campaignUuid,
        attempts: [
          {
            call_id: EXAMPLE_CALL_ID,
            contact_index: 12,
            attempt: 1,
            number: '+919876543210',
            dial_target: 'primary',
            triggered: true,
            call_status: 'ended',
            call_discovery: 'picked',
            hangup_cause_code: '4000',
            amd_intent: null,
            will_retry: false,
            next_retry_at: null,
            retry_skipped_reason: null,
            reason: null,
            started_at: '2026-09-16T04:12:09.120000+00:00',
            ended_at: '2026-09-16T04:13:01.004000+00:00',
            duration_ms: 51884,
            ended_reason: 'customer-ended-call',
            hangup_cause_name: 'Normal Hangup',
            hangup_source: 'Callee',
            answered_by: 'human',
            has_recording: true,
            note: null,
            note_updated_by: null,
            note_updated_at: null,
          },
          {
            call_id: 'pending-13-1',
            contact_index: 13,
            attempt: 1,
            number: '98765',
            dial_target: null,
            triggered: false,
            call_status: 'trigger_failed',
            call_discovery: '',
            hangup_cause_code: null,
            amd_intent: null,
            will_retry: null,
            next_retry_at: null,
            retry_skipped_reason: null,
            reason: 'to_phone must be in E.164 format (e.g. +14155551234).',
            started_at: null,
            ended_at: null,
            duration_ms: null,
            ended_reason: null,
            hangup_cause_name: null,
            hangup_source: null,
            answered_by: null,
            has_recording: false,
            note: null,
            note_updated_by: null,
            note_updated_at: null,
          },
        ],
        total: 250,
        has_more: true,
      }),
    },
  };

  const order: CallDataApiEndpointId[] = [
    'dispatch-create',
    'test-call',
    'dispatch-get',
    'dispatch-list',
    'dispatch-reschedule',
    'dispatch-cancel',
    'web-call-link',
    'control-get',
    'control-command',
    'observer-token',
    'calls-list',
    'call-get',
    'call-transcript',
    'call-events',
    'call-structured-output',
    'call-messages',
    'call-latency',
    'call-cost',
    'call-recording',
    'call-recording-link',
    'call-actions',
    'campaign-attempts',
  ];

  return order.map(id => byId[id]);
}
