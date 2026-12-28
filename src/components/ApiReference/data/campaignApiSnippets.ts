export const CAMPAIGN_UUID_PLACEHOLDER = '<CAMPAIGN_UUID>';
export const API_KEY_PLACEHOLDER = '<YOUR_API_KEY>';
export const IDEMPOTENCY_KEY_PLACEHOLDER = '<UNIQUE_KEY>';

export const CALL_ID_PLACEHOLDER = '<CALL_ID>';

export const EXAMPLE_NEW_CAMPAIGN_UUID = '3f9d2c61-8b4e-4a07-9e52-6c1d7a0b4f28';

export const SERIES_UUID_PLACEHOLDER = '<SERIES_UUID>';

export const EXAMPLE_NEW_SERIES_UUID = '7c4e1a90-2d5b-4f83-a6e1-9b0d3c58f217';

const EXAMPLE_RUN_UUID = '5b8d0e2f-91c4-4a6b-8f3d-0e7a2c9b6d14';

const EXAMPLE_FIRST_RUN_UUID = 'e2a7c4b9-3f15-4d68-9b0e-71c5d8a2f630';

export type CampaignApiEndpointId =
  | 'create'
  | 'duplicate'
  | 'list'
  | 'get'
  | 'edit'
  | 'append'
  | 'replaceContacts'
  | 'launch'
  | 'pause'
  | 'resume'
  | 'stop'
  | 'cancel'
  | 'note'
  | 'seriesCreate'
  | 'seriesList'
  | 'seriesGet'
  | 'seriesEdit'
  | 'seriesReplaceContacts'
  | 'seriesPause'
  | 'seriesResume'
  | 'seriesEnd';

export type CampaignApiOrigin = 'campaign' | 'list' | 'recurring' | 'series';

export type CampaignApiGroupId = 'campaign' | 'contacts' | 'workspace' | 'recurring';

export const CAMPAIGN_API_GROUP_LABELS: Record<CampaignApiGroupId, string> = {
  campaign: 'Manage a campaign',
  contacts: 'Contacts',
  workspace: 'Create & list',
  recurring: 'Recurring campaigns',
};

export interface CampaignApiEndpoint {
  id: CampaignApiEndpointId;
  label: string;
  method: 'GET' | 'POST' | 'PATCH' | 'PUT';

  path: string;

  scoped: boolean;

  seriesScoped: boolean;

  campaignInBody?: boolean;
  group: CampaignApiGroupId;

  idempotent: boolean;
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

const idempotencyHeader = `  -H 'Idempotency-Key: ${IDEMPOTENCY_KEY_PLACEHOLDER}'`;

const FORM_FIELDS = 'Multipart form fields';
const QUERY_PARAMS = 'Query parameters';
const REQUEST_BODY = 'Request body';
const NO_BODY = 'No request body';

const EMPTY_REQUEST = json({});

const RESPONSE_OK = 'Response — 200 OK';

const controlResponse = (
  uuid: string,
  campaignStatus: string,
  message: string,
  extra: {
    cancelled_contacts?: number | null;
    disconnected_calls?: number | null;
  } = {}
): string =>
  json({
    status: 'success',
    campaign_uuid: uuid,
    campaign_status: campaignStatus,
    message,
    cancelled_contacts: extra.cancelled_contacts ?? null,
    disconnected_calls: extra.disconnected_calls ?? null,
    next_occurrence_date: null,

    series_ended: false,
  });

const seriesRun = (
  campaignUuid: string,
  occurrenceDate: string,
  status: string,
  counts: { total: number; ended: number; picked: number },
  reasons: { skip_reason?: string; cancel_reason?: string } = {}
) => ({
  campaign_uuid: campaignUuid,
  occurrence_date: occurrenceDate,
  start_at: `${occurrenceDate}T05:00:00+00:00`,
  status,
  total_calls_count: counts.total,
  ended_calls_count: counts.ended,
  pickedup_calls_count: counts.picked,
  skip_reason: reasons.skip_reason ?? null,
  cancel_reason: reasons.cancel_reason ?? null,
});

const seriesControlResponse = (
  seriesUuid: string,
  seriesStatus: string,
  message: string,
  extra: {
    changed?: string[];
    warnings?: string[];
    cancelled_occurrences?: number;
    in_flight_occurrences?: number;
    next_run_at?: string | null;
    replaced?: { total_contacts: number; invalid: number };
  } = {}
): string =>
  json({
    status: 'success',
    series_uuid: seriesUuid,
    series_status: seriesStatus,
    message,
    changed: extra.changed ?? [],
    warnings: extra.warnings ?? [],
    cancelled_occurrences: extra.cancelled_occurrences ?? 0,
    in_flight_occurrences: extra.in_flight_occurrences ?? 0,
    next_run_at: extra.next_run_at ?? null,
    ...extra.replaced,
  });

const EXAMPLE_RULE = {
  frequency: 'weekly',
  timezone: 'Asia/Kolkata',
  time_of_day: '10:30',
  days_of_week: ['MON', 'THU'],
};
const EXAMPLE_RULE_SUMMARY = 'Every Mon and Thu at 10:30 AM (Asia/Kolkata)';

const EXAMPLE_CALL_SETTINGS = {
  retry_config: {
    enabled: true,
    retry_on: ['no-answer', 'busy'],
    max_attempts: 2,
    intervals_minutes: [30, 120],
    dial_targets: ['primary', 'alternate'],
  },
};

const EXAMPLE_CONTACTS = JSON.stringify([
  { number: '+919876543210', name: 'Asha' },
  { number: '+919876543211', alternate_number: '+918041234567' },
]);
const CONTACTS_FIELD = [
  `  -F 'contacts=[`,
  `    {"number": "+919876543210", "name": "Asha"},`,
  `    {"number": "+919876543211", "alternate_number": "+918041234567"}`,
  `  ]'`,
];

const controlCurl = (base: string, uuid: string, action: string, opts: { idempotent?: boolean } = {}): string =>
  [
    `curl -X POST '${base}/voice/campaigns/${uuid}/${action}' \\`,
    ...(opts.idempotent === true ? [`${idempotencyHeader} \\`] : []),
    authHeader,
  ].join('\n');

export function buildCampaignApiEndpoints(opts: {
  baseUrl: string;

  campaignUuid?: string | null;

  seriesUuid?: string | null;
  origin: CampaignApiOrigin;
}): CampaignApiEndpoint[] {
  const base = trimBase(opts.baseUrl);

  const trimmed = (opts.campaignUuid ?? '').trim();
  const uuid = trimmed.length > 0 ? trimmed : CAMPAIGN_UUID_PLACEHOLDER;
  const trimmedSeries = (opts.seriesUuid ?? '').trim();
  const suid = trimmedSeries.length > 0 ? trimmedSeries : SERIES_UUID_PLACEHOLDER;
  const seriesPath = `/voice/campaigns/recurring/${suid}`;

  const byId: Record<CampaignApiEndpointId, CampaignApiEndpoint> = {
    create: {
      id: 'create',
      label: 'Create',
      method: 'POST',
      path: '/voice/campaigns',
      scoped: false,
      seriesScoped: false,
      group: 'workspace',
      idempotent: true,
      summary:
        "Create and launch a campaign from a list of contacts: a JSON `contacts` array, a `csv_file` upload, or both. Each contact needs a `number`; an optional `alternate_number` is dialed as a retry target, and any other key or column stays with the contact — it reaches the agent as a variable only where `call_settings.variables` maps it. The example's `retry_config` retries unanswered and busy contacts twice: after 30 minutes on their number, then after 2 hours on their `alternate_number`. `campaign_name` is 1–50 characters of letters, numbers, spaces and `- _ . , ( ) /`. `invalid` counts contacts whose number is not E.164 — they are kept and skipped at dial time. `campaign_status` is `queued`, or `scheduled` with `start_at` the UTC instant your start time was read as. Send an `Idempotency-Key` — without one, a client retrying a timeout gets a second campaign and both of them dial.",
      curl: [
        `curl -X POST '${base}/voice/campaigns' \\`,
        `${idempotencyHeader} \\`,
        authHeaderCont,
        `  -F 'campaign_name=Q1 Payment Reminders' \\`,
        `  -F 'agent_uuid=<VOICE_AGENT_UUID>' \\`,
        `  -F 'from_phone_uuid=<PHONE_UUID>' \\`,
        `  -F 'schedule_enabled=false' \\`,
        `  -F 'call_settings=${JSON.stringify(EXAMPLE_CALL_SETTINGS)}' \\`,
        ...CONTACTS_FIELD,
        `  # or upload a file instead:  -F 'csv_file=@contacts.csv'`,
      ].join('\n'),
      requestLabel: FORM_FIELDS,
      requestJson: json({
        campaign_name: 'Q1 Payment Reminders',
        agent_uuid: '<VOICE_AGENT_UUID>',
        from_phone_uuid: '<PHONE_UUID>',
        schedule_enabled: false,

        call_settings: JSON.stringify(EXAMPLE_CALL_SETTINGS),
        contacts: EXAMPLE_CONTACTS,
        csv_file: '@contacts.csv',
      }),
      responseLabel: RESPONSE_OK,

      responseJson: json({
        status: 'success',
        campaign_uuid: EXAMPLE_NEW_CAMPAIGN_UUID,
        campaign_status: 'queued',
        start_at: null,
        total_calls_count: 2,
        message: 'Campaign launched',
        invalid: 0,
        duplicated_from: null,
        contacts_copied: null,
        warnings: [],
      }),
    },
    duplicate: {
      id: 'duplicate',
      label: 'Duplicate',
      method: 'POST',
      path: '/voice/campaigns',

      scoped: false,
      seriesScoped: false,
      campaignInBody: true,
      group: 'workspace',
      idempotent: true,
      summary:
        "Create a new campaign from a finished one (`completed`, `stopped` or `failed`) — the API's Relaunch. Copies the agent, phone and call settings, and the contacts unless you send `contacts` or a `csv_file`; anything you send overrides the copy. A source without auto-retry gives back phone numbers only. The schedule is never copied, and `campaign_name` is still required. `contacts_copied` and `warnings` say what came across. Send an `Idempotency-Key`.",
      curl: [
        `curl -X POST '${base}/voice/campaigns' \\`,
        `${idempotencyHeader} \\`,
        authHeaderCont,
        `  -F 'campaign_name=Q1 Payment Reminders (relaunch)' \\`,
        `  -F 'duplicate_from_campaign_uuid=${uuid}'`,
      ].join('\n'),
      requestLabel: FORM_FIELDS,
      requestJson: json({
        campaign_name: 'Q1 Payment Reminders (relaunch)',
        duplicate_from_campaign_uuid: uuid,
      }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        campaign_uuid: EXAMPLE_NEW_CAMPAIGN_UUID,
        campaign_status: 'queued',
        start_at: null,
        total_calls_count: 250,
        message: 'Campaign launched',
        invalid: 0,
        duplicated_from: uuid,
        contacts_copied: 'numbers_only',
        warnings: [
          'Only the phone numbers could be copied for 250 of 250 contacts: the source campaign did not keep their other columns. Send the contacts to include them.',
        ],
      }),
    },
    list: {
      id: 'list',
      label: 'List',
      method: 'GET',
      path: '/voice/campaigns',
      scoped: false,
      seriesScoped: false,
      group: 'workspace',
      idempotent: false,
      summary:
        "List campaigns, newest first. Page with `offset`/`limit` and keep going while `has_more` is true — never on page length. Each run of a recurring campaign is a campaign here too: `type` is `one_off`, `recurring` or `all`, and `series_uuid` returns one recurring campaign's runs — they carry `series_uuid` and `occurrence_date`.",
      curl: [`curl -X GET '${base}/voice/campaigns?limit=25&offset=0' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({
        limit: 25,
        offset: 0,
        search: null,
        status: null,
        type: null,
        series_uuid: null,
      }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        campaigns: [
          {
            campaign_uuid: uuid,
            campaign_name: 'Q1 Payment Reminders',
            agent_uuid: '<VOICE_AGENT_UUID>',
            agent_name: 'Collections Agent',
            from_phone_uuid: '<PHONE_UUID>',
            from_phone_number: '+14155551234',
            status: 'running',
            total_calls_count: 250,
            ended_calls_count: 96,
            pickedup_calls_count: 71,
            voicemail_calls_count: 12,
            failed_trigger_count: 1,
            pending_retry_count: 8,
            created_at: '2026-02-28T11:02:10+00:00',
            started_at: '2026-03-01T04:00:03+00:00',
            ended_at: null,
            call_settings: null,

            series_uuid: null,
            occurrence_date: null,
          },
        ],
        has_more: true,
      }),
    },
    get: {
      id: 'get',
      label: 'Get',
      method: 'GET',
      path: `/voice/campaigns/${uuid}`,
      scoped: true,
      seriesScoped: false,
      group: 'campaign',
      idempotent: false,
      summary:
        "A campaign's live status, counts and per-contact records. `call_registry` holds one record per ATTEMPT once dialing starts, so a retried contact appears more than once — group by `contact_index` to get contacts back. Read `append_mode` and `can_launch` rather than inferring them from `status`.",
      curl: [`curl -X GET '${base}/voice/campaigns/${uuid}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,

      responseJson: json({
        status: 'success',
        campaign: {
          campaign_uuid: uuid,
          campaign_name: 'Q1 Payment Reminders',
          agent_uuid: '<VOICE_AGENT_UUID>',
          agent_name: 'Collections Agent',
          from_phone_uuid: '<PHONE_UUID>',
          from_phone_number: '+14155551234',
          status: 'running',
          total_calls_count: 250,
          ended_calls_count: 96,
          pickedup_calls_count: 71,
          voicemail_calls_count: 12,
          failed_trigger_count: 1,
          pending_retry_count: 8,
          created_at: '2026-02-28T11:02:10+00:00',
          started_at: '2026-03-01T04:00:03+00:00',
          ended_at: null,
          call_settings: null,
          series_uuid: null,
          occurrence_date: null,
        },
        dialing_halted: null,
        call_registry: [
          {
            call_id: 'c9a1…',
            triggered: true,
            call_discovery: 'no-answer',
            call_status: 'ended',
            number: '+919876543210',
            dial_target: 'primary',
            amd_intent: null,
            contact_index: 0,
            attempt: 1,
            will_retry: true,
            next_retry_at: '2026-03-01T05:00:00+00:00',
          },
          {
            call_id: 'd4f7…',
            triggered: true,
            call_discovery: 'picked',
            call_status: 'ended',
            number: '+919876543210',
            dial_target: 'primary',
            amd_intent: null,
            contact_index: 0,
            attempt: 2,
            will_retry: false,
          },
        ],
        schedule: null,

        can_append_contacts: true,
        append_pauses_campaign: false,
        append_mode: 'between-waves',
        append_window_closes_at: '2026-03-01T04:59:00+00:00',
        can_launch: false,
        staged_contacts_count: 0,
        carried_forward_count: 0,

        next_wave_at: '2026-03-01T05:00:00+00:00',
      }),
    },
    edit: {
      id: 'edit',
      label: 'Edit',
      method: 'PATCH',
      path: `/voice/campaigns/${uuid}`,
      scoped: true,
      seriesScoped: false,
      group: 'campaign',
      idempotent: false,
      summary:
        'Edit a `scheduled` campaign before it starts — any of `campaign_name`, `agent_uuid`, `from_phone_uuid`, `schedule`, `call_settings`. Fields left out are unchanged. `schedule` is replaced as a whole, so leaving out `daily_window` removes it, and a new start time must be at least 2 minutes away. 409 once the campaign has started.',
      curl: [
        `curl -X PATCH '${base}/voice/campaigns/${uuid}' \\`,
        `  -H 'Content-Type: application/json' \\`,
        authHeaderCont,
        `  -d '{`,
        `    "campaign_name": "Q1 Payment Reminders (v2)",`,
        `    "schedule": {"timezone": "Asia/Kolkata", "scheduled_start_local": "2026-03-02T09:30", "daily_window": {"start_minute": 540, "end_minute": 1200}}`,
        `  }'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({
        campaign_name: 'Q1 Payment Reminders (v2)',
        schedule: {
          timezone: 'Asia/Kolkata',
          scheduled_start_local: '2026-03-02T09:30',
          daily_window: { start_minute: 540, end_minute: 1200 },
        },
      }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        campaign_uuid: uuid,
        campaign_status: 'scheduled',
        message: 'Campaign updated.',
        changed: ['campaign_name', 'schedule'],
        warnings: [],
      }),
    },
    append: {
      id: 'append',
      label: 'Add contacts',
      method: 'POST',
      path: `/voice/campaigns/${uuid}/contacts/append`,
      scoped: true,
      seriesScoped: false,
      group: 'contacts',
      idempotent: true,
      summary:
        'Add contacts to a campaign, as a JSON `contacts` array or a `csv_file` upload (or both). What happens next depends on the campaign — read `campaign_status` in the reply: a campaign dialing its original list is PAUSED and left paused for you to resume; one between retry waves dials immediately; one that is scheduled or finished only has the contacts STAGED, and a finished one dials nothing until `/launch` is called. The new contacts take consecutive `contact_index`es from `first_contact_index`, so the attempts list can follow them. Send an `Idempotency-Key`: duplicate numbers are withheld, but a retry still pauses the campaign again or starts a second run.',
      curl: [
        `curl -X POST '${base}/voice/campaigns/${uuid}/contacts/append' \\`,
        `${idempotencyHeader} \\`,
        authHeaderCont,
        ...CONTACTS_FIELD,
        `  # or upload a file instead:  -F 'csv_file=@more-contacts.csv'`,
      ].join('\n'),
      requestLabel: FORM_FIELDS,
      requestJson: json({
        contacts: EXAMPLE_CONTACTS,
        csv_file: '@more-contacts.csv',
      }),
      responseLabel: RESPONSE_OK,

      responseJson: json({
        status: 'success',
        campaign_uuid: uuid,
        campaign_status: 'paused',
        message: '12 contact(s) added. The campaign is paused — resume it to dial them.',
        appended: 12,

        first_contact_index: 250,
        skipped_duplicates: 3,
        skipped_duplicates_in_campaign: 2,
        skipped_duplicates_in_file: 1,
        invalid: 1,
        warnings: [
          '1 contact(s) have a number that is not a valid E.164 number. They were added but will be skipped when dialed.',
        ],
      }),
    },
    replaceContacts: {
      id: 'replaceContacts',
      label: 'Replace contacts',
      method: 'PUT',
      path: `/voice/campaigns/${uuid}/contacts`,
      scoped: true,
      seriesScoped: false,
      group: 'contacts',
      idempotent: false,
      summary:
        "Replace a `scheduled` campaign's whole contact list with a new CSV. The previous contacts are discarded — safe only because nothing has been dialed yet. Send `call_settings` to set the variable mapping for the new file; without it the stored settings are kept. `total_contacts` and `invalid` describe the new list, as on create. To add contacts rather than replace them, use Add contacts. 409 once the campaign has started.",
      curl: [
        `curl -X PUT '${base}/voice/campaigns/${uuid}/contacts' \\`,
        authHeaderCont,
        `  -F 'csv_file=@contacts-v2.csv'`,
      ].join('\n'),
      requestLabel: FORM_FIELDS,
      requestJson: json({
        csv_file: '@contacts-v2.csv',
        call_settings: null,
      }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        campaign_uuid: uuid,
        campaign_status: 'scheduled',
        message: 'Contact list replaced — 240 contact(s).',
        changed: ['contacts'],
        warnings: [],
        total_contacts: 240,
        invalid: 0,
      }),
    },
    launch: {
      id: 'launch',
      label: 'Launch',
      method: 'POST',
      path: `/voice/campaigns/${uuid}/launch`,
      scoped: true,
      seriesScoped: false,
      group: 'contacts',
      idempotent: true,
      summary:
        'Reopen a finished campaign and dial the contacts staged on it — the explicit second half of adding contacts to a completed campaign, since the upload alone never dials. Dials every contact with no outcome yet, never one that was already called. Agent, phone and retry config are inherited. Check `can_launch` on the campaign first, and send an `Idempotency-Key`.',
      curl: controlCurl(base, uuid, 'launch', { idempotent: true }),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: controlResponse(uuid, 'running', 'Campaign launched — dialing 12 contact(s).'),
    },
    pause: {
      id: 'pause',
      label: 'Pause',
      method: 'POST',
      path: `/voice/campaigns/${uuid}/pause`,
      scoped: true,
      seriesScoped: false,
      group: 'campaign',
      idempotent: false,
      summary:
        'Pause a `queued` or `running` campaign. Calls already connected finish normally, so counts keep moving for a few minutes after the status reads `paused`.',
      curl: controlCurl(base, uuid, 'pause'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: controlResponse(
        uuid,
        'paused',
        'Campaign paused. No new calls will be placed; calls already in progress will finish.'
      ),
    },
    resume: {
      id: 'resume',
      label: 'Resume',
      method: 'POST',
      path: `/voice/campaigns/${uuid}/resume`,
      scoped: true,
      seriesScoped: false,
      group: 'campaign',
      idempotent: false,
      summary: 'Resume a `paused` campaign, re-arming any auto-retry wave the pause consumed.',
      curl: controlCurl(base, uuid, 'resume'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: controlResponse(uuid, 'running', 'Campaign resumed.'),
    },
    stop: {
      id: 'stop',
      label: 'Stop',
      method: 'POST',
      path: `/voice/campaigns/${uuid}/stop`,
      scoped: true,
      seriesScoped: false,
      group: 'campaign',
      idempotent: false,
      summary:
        "Stop a campaign. Terminal — it cannot be resumed. `cancelled_contacts` is how many contacts were still waiting — queued, or for a retry or the calling window's next opening — and will not be dialed. Graceful by default; `force: true` also hangs up live calls, best-effort, so `disconnected_calls` can be lower than the number that were live.",
      curl: [
        `curl -X POST '${base}/voice/campaigns/${uuid}/stop' \\`,
        `  -H 'Content-Type: application/json' \\`,
        authHeaderCont,
        `  -d '{"force": false}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({ force: false }),
      responseLabel: RESPONSE_OK,

      responseJson: controlResponse(
        uuid,
        'stopped',
        'Campaign stopped. 154 contact(s) will not be dialed. Calls already in progress will finish.',
        { cancelled_contacts: 154 }
      ),
    },
    cancel: {
      id: 'cancel',
      label: 'Cancel',
      method: 'POST',
      path: `/voice/campaigns/${uuid}/cancel`,
      scoped: true,
      seriesScoped: false,
      group: 'campaign',
      idempotent: false,
      summary:
        'Cancel a `scheduled` campaign before it fires. Terminal. Once a campaign has launched, Stop is the right action instead. On a run of a recurring campaign this cancels that run only — the following run is created at once and `next_occurrence_date` names it. To stop the recurring campaign itself, use its End.',
      curl: controlCurl(base, uuid, 'cancel'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: controlResponse(uuid, 'cancelled', 'Campaign cancelled. No calls will be placed.'),
    },
    note: {
      id: 'note',
      label: 'Call note',
      method: 'PUT',
      path: `/voice/campaigns/${uuid}/calls/${CALL_ID_PLACEHOLDER}/note`,
      scoped: true,
      seriesScoped: false,
      group: 'campaign',
      idempotent: false,
      summary:
        "Set the team note on one of this campaign's calls — take the `call_id` from `GET /voice/campaigns/{uuid}/attempts`. Replaces any earlier note; an empty `note` clears it. Up to 2,000 characters. The note is attributed to your API key and kept for 30 days, like the call record. A call this campaign did not place is a 404.",
      curl: [
        `curl -X PUT '${base}/voice/campaigns/${uuid}/calls/${CALL_ID_PLACEHOLDER}/note' \\`,
        `  -H 'Content-Type: application/json' \\`,
        authHeaderCont,
        `  -d '{"note": "Missed the price objection - add a rebuttal."}'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({ note: 'Missed the price objection - add a rebuttal.' }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        campaign_uuid: uuid,
        call_id: CALL_ID_PLACEHOLDER,
        note: 'Missed the price objection - add a rebuttal.',
        note_updated_by: 'api-key:<KEY_NAME>',
        note_updated_at: '2026-03-01T06:12:40+00:00',
      }),
    },

    seriesCreate: {
      id: 'seriesCreate',
      label: 'Create',
      method: 'POST',
      path: '/voice/campaigns/recurring',
      scoped: false,
      seriesScoped: false,
      group: 'recurring',
      idempotent: true,
      summary:
        'Create a recurring campaign: a contact list, an agent and a repeat rule. Each time the rule fires, a new run — an ordinary campaign — dials a copy of the list. `recurrence` is JSON: `frequency` (`daily`, `weekly` with `days_of_week`, or `monthly` with `days_of_month`), `timezone`, `time_of_day` (`HH:MM`), and optional `start_date` / `end_date` and `daily_window`. The first run is created straight away: `next_run_at` says when it starts, and `next_campaign_uuid` / `next_occurrence_date` name it. `series_name` follows the campaign name rule. Send an `Idempotency-Key` — a retried create would make a second recurring campaign.',
      curl: [
        `curl -X POST '${base}/voice/campaigns/recurring' \\`,
        `${idempotencyHeader} \\`,
        authHeaderCont,
        `  -F 'series_name=Weekly Payment Reminders' \\`,
        `  -F 'agent_uuid=<VOICE_AGENT_UUID>' \\`,
        `  -F 'from_phone_uuid=<PHONE_UUID>' \\`,
        `  -F 'csv_file=@contacts.csv' \\`,
        `  -F 'recurrence=${JSON.stringify(EXAMPLE_RULE)}'`,
      ].join('\n'),
      requestLabel: FORM_FIELDS,
      requestJson: json({
        series_name: 'Weekly Payment Reminders',
        agent_uuid: '<VOICE_AGENT_UUID>',
        from_phone_uuid: '<PHONE_UUID>',
        csv_file: '@contacts.csv',

        recurrence: JSON.stringify(EXAMPLE_RULE),
        call_settings: null,
        skip_if_previous_running: true,
      }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        series_uuid: EXAMPLE_NEW_SERIES_UUID,
        total_contacts: 250,
        recurrence_summary: EXAMPLE_RULE_SUMMARY,
        next_run_at: '2026-03-02T05:00:00+00:00',

        next_campaign_uuid: EXAMPLE_FIRST_RUN_UUID,
        next_occurrence_date: '2026-03-02',
        allocated_slots: null,
        invalid: 2,
        message: 'Recurring campaign created',
      }),
    },
    seriesList: {
      id: 'seriesList',
      label: 'List',
      method: 'GET',
      path: '/voice/campaigns/recurring',
      scoped: false,
      seriesScoped: false,
      group: 'recurring',
      idempotent: false,
      summary:
        'List recurring campaigns, newest first. `status` is `active`, `paused` or `ended` — an unknown value is a 400. Page with `offset`/`limit` while `has_more` is true. For the runs themselves, list campaigns with `series_uuid`.',
      curl: [`curl -X GET '${base}/voice/campaigns/recurring?limit=25&offset=0' \\`, authHeader].join('\n'),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ limit: 25, offset: 0, search: null, status: null }),
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        series: [
          {
            series_uuid: suid,
            series_name: 'Weekly Payment Reminders',
            agent_uuid: '<VOICE_AGENT_UUID>',
            agent_name: 'Collections Agent',
            from_phone_uuid: '<PHONE_UUID>',
            from_phone_number: '+14155551234',
            status: 'active',
            recurrence: EXAMPLE_RULE,
            recurrence_summary: EXAMPLE_RULE_SUMMARY,
            total_contacts: 250,
            skip_if_previous_running: true,
            next_run_at: '2026-03-05T05:00:00+00:00',
            allocated_slots: null,
            created_at: '2026-02-28T11:02:10+00:00',
            updated_at: '2026-02-28T11:02:10+00:00',
            ended_at: null,
          },
        ],
        has_more: false,
      }),
    },
    seriesGet: {
      id: 'seriesGet',
      label: 'Get',
      method: 'GET',
      path: seriesPath,
      scoped: false,
      seriesScoped: true,
      group: 'recurring',
      idempotent: false,
      summary:
        "One recurring campaign: its rule, call settings and contact list, the run that is scheduled next, and up to 50 past runs (for more, list campaigns with `series_uuid`). Each run's `campaign_uuid` works with every campaign endpoint. `skip_reason` / `cancel_reason` say why a run did not dial. `apply_target` is the run an edit with `apply_to_upcoming` would reach.",
      curl: [`curl -X GET '${base}${seriesPath}' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: json({
        status: 'success',
        series: {
          series_uuid: suid,
          series_name: 'Weekly Payment Reminders',
          agent_uuid: '<VOICE_AGENT_UUID>',
          agent_name: 'Collections Agent',
          from_phone_uuid: '<PHONE_UUID>',
          from_phone_number: '+14155551234',
          status: 'active',
          recurrence: EXAMPLE_RULE,
          recurrence_summary: EXAMPLE_RULE_SUMMARY,
          total_contacts: 250,
          skip_if_previous_running: true,
          next_run_at: '2026-03-05T05:00:00+00:00',
          allocated_slots: null,
          created_at: '2026-02-28T11:02:10+00:00',
          updated_at: '2026-02-28T11:02:10+00:00',
          ended_at: null,
        },
        contacts: [{ number: '+919876543210', name: 'Asha' }],
        call_settings: null,
        upcoming: [
          seriesRun(EXAMPLE_RUN_UUID, '2026-03-05', 'scheduled', {
            total: 250,
            ended: 0,
            picked: 0,
          }),
        ],
        past: [
          seriesRun(uuid, '2026-03-02', 'completed', {
            total: 250,
            ended: 250,
            picked: 183,
          }),
        ],
        apply_target: seriesRun(EXAMPLE_RUN_UUID, '2026-03-05', 'scheduled', {
          total: 250,
          ended: 0,
          picked: 0,
        }),
      }),
    },
    seriesEdit: {
      id: 'seriesEdit',
      label: 'Edit',
      method: 'PATCH',
      path: seriesPath,
      scoped: false,
      seriesScoped: true,
      group: 'recurring',
      idempotent: false,
      summary:
        'Edit the recurring campaign — any of `series_name`, `agent_uuid`, `from_phone_uuid`, `recurrence`, `call_settings`, `skip_if_previous_running`. Fields left out are unchanged; `recurrence` is replaced as a whole. A new rule moves the scheduled run to match. Other changes reach runs created after the edit — and the run already scheduled only with `apply_to_upcoming: true`, otherwise `warnings` says it kept the old values. 409 once ended.',
      curl: [
        `curl -X PATCH '${base}${seriesPath}' \\`,
        `  -H 'Content-Type: application/json' \\`,
        authHeaderCont,
        `  -d '{`,
        `    "series_name": "Weekly Payment Reminders (v2)",`,
        `    "apply_to_upcoming": true`,
        `  }'`,
      ].join('\n'),
      requestLabel: REQUEST_BODY,
      requestJson: json({
        series_name: 'Weekly Payment Reminders (v2)',
        apply_to_upcoming: true,
      }),
      responseLabel: RESPONSE_OK,
      responseJson: seriesControlResponse(
        suid,
        'active',
        'Recurring campaign updated. The already-scheduled run (05 Mar 2026) was updated too.',
        {
          changed: ['series_name', 'upcoming_run'],
          next_run_at: '2026-03-05T05:00:00+00:00',
        }
      ),
    },
    seriesReplaceContacts: {
      id: 'seriesReplaceContacts',
      label: 'Replace contacts',
      method: 'PUT',
      path: `${seriesPath}/contacts`,
      scoped: false,
      seriesScoped: true,
      group: 'recurring',
      idempotent: false,
      summary:
        'Replace the contact list every future run dials. Same CSV rules as create, and `total_contacts` / `invalid` describe the new list the same way; send `call_settings` to set the variable mapping for the new file, or the stored one is kept. The run already scheduled keeps the old list unless `apply_to_upcoming` is true. A run already dialing is never touched.',
      curl: [
        `curl -X PUT '${base}${seriesPath}/contacts' \\`,
        authHeaderCont,
        `  -F 'csv_file=@contacts-v2.csv' \\`,
        `  -F 'apply_to_upcoming=true'`,
      ].join('\n'),
      requestLabel: FORM_FIELDS,
      requestJson: json({
        csv_file: '@contacts-v2.csv',
        call_settings: null,
        apply_to_upcoming: true,
      }),
      responseLabel: RESPONSE_OK,
      responseJson: seriesControlResponse(
        suid,
        'active',
        'Contact list replaced (240 contacts). The already-scheduled run (05 Mar 2026) was updated too.',
        {
          changed: ['contacts', 'upcoming_run'],
          next_run_at: '2026-03-05T05:00:00+00:00',
          replaced: { total_contacts: 240, invalid: 0 },
        }
      ),
    },
    seriesPause: {
      id: 'seriesPause',
      label: 'Pause',
      method: 'POST',
      path: `${seriesPath}/pause`,
      scoped: false,
      seriesScoped: true,
      group: 'recurring',
      idempotent: false,
      summary:
        'Stop creating runs, until resumed. The scheduled run is withdrawn. A run already dialing is not stopped — stop it with the campaign Stop. Pausing a run itself is the campaign Pause.',
      curl: [`curl -X POST '${base}${seriesPath}/pause' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: seriesControlResponse(
        suid,
        'paused',
        'Recurring campaign paused. No further runs will start. 1 upcoming run(s) cancelled.',
        { cancelled_occurrences: 1 }
      ),
    },
    seriesResume: {
      id: 'seriesResume',
      label: 'Resume',
      method: 'POST',
      path: `${seriesPath}/resume`,
      scoped: false,
      seriesScoped: true,
      group: 'recurring',
      idempotent: false,
      summary:
        'Start creating runs again. A run the pause withdrew comes back if its start time is still ahead; one whose time passed while paused does not run late. `in_flight_occurrences` counts runs still dialing, as on pause and end.',
      curl: [`curl -X POST '${base}${seriesPath}/resume' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: seriesControlResponse(
        suid,
        'active',
        'Recurring campaign resumed. The run on 05 Mar 2026 is back on.',
        { next_run_at: '2026-03-05T05:00:00+00:00' }
      ),
    },
    seriesEnd: {
      id: 'seriesEnd',
      label: 'End',
      method: 'POST',
      path: `${seriesPath}/end`,
      scoped: false,
      seriesScoped: true,
      group: 'recurring',
      idempotent: false,
      summary:
        'End the recurring campaign for good: no further runs, and the scheduled one is cancelled. A run already dialing finishes normally. Cannot be undone — create a new recurring campaign to start again.',
      curl: [`curl -X POST '${base}${seriesPath}/end' \\`, authHeader].join('\n'),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: RESPONSE_OK,
      responseJson: seriesControlResponse(
        suid,
        'ended',
        'Recurring campaign ended. No further runs will be created. 1 upcoming run(s) cancelled.',
        { cancelled_occurrences: 1 }
      ),
    },
  };

  const fromCampaign: CampaignApiEndpointId[] = [
    'get',
    'edit',
    'pause',
    'resume',
    'stop',
    'cancel',
    'note',
    'append',
    'replaceContacts',
    'launch',
    'duplicate',
    'create',
    'list',
  ];
  const fromList: CampaignApiEndpointId[] = [
    'create',
    'duplicate',
    'list',
    'get',
    'edit',
    'pause',
    'resume',
    'stop',
    'cancel',
    'note',
    'append',
    'replaceContacts',
    'launch',
  ];
  const seriesActions: CampaignApiEndpointId[] = [
    'seriesGet',
    'seriesEdit',
    'seriesReplaceContacts',
    'seriesPause',
    'seriesResume',
    'seriesEnd',
  ];
  const seriesWorkspace: CampaignApiEndpointId[] = ['seriesCreate', 'seriesList'];

  const order: CampaignApiEndpointId[] = {
    campaign: [...fromCampaign, ...seriesWorkspace, ...seriesActions],
    list: [...fromList, ...seriesWorkspace, ...seriesActions],
    recurring: [...seriesWorkspace, ...seriesActions, ...fromList],
    series: [...seriesActions, ...seriesWorkspace, ...fromList],
  }[opts.origin];

  return order.map(id => byId[id]);
}
