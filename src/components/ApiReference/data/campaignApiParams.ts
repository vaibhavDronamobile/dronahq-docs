import type { ApiParam } from '../types';
import type { CampaignApiEndpointId } from './campaignApiSnippets';

const RETRY_INTERVAL_MIN = 15;
const RETRY_INTERVAL_MAX = 249;
const RETRY_MAX_ATTEMPTS = 3;

const CAMPAIGN_UUID_PARAM: ApiParam = {
  name: 'campaign_uuid',
  in: 'path',
  type: 'string',
  required: true,
  description: "The campaign's `campaign_uuid`. A run of a recurring campaign is a campaign and works too.",
};

const SERIES_UUID_PARAM: ApiParam = {
  name: 'series_uuid',
  in: 'path',
  type: 'string',
  required: true,
  description: "The recurring campaign's `series_uuid`, not the `campaign_uuid` of one of its runs.",
};

const idempotencyKey = (repeat: string): ApiParam => ({
  name: 'Idempotency-Key',
  in: 'header',
  type: 'string',
  required: false,
  description: `Any unique value you make for this request, such as a UUID. If the request times out, send it again with the same value: you get the first response back instead of ${repeat}. Use a new value for every other request. Up to 255 characters; kept 24 hours.`,
});

const NAME_RULE = '1–50 characters of letters, numbers, spaces and `- _ . , ( ) /`, after trimming.';

const recurrenceKeys = (where: 'form' | 'body', ruleRequired: boolean): ApiParam[] => {
  const core = (description: string): string =>
    ruleRequired ? description : `${description} Required in \`recurrence\`.`;
  const key = (name: string, type: string, required: boolean, description: string): ApiParam => ({
    name: `recurrence.${name}`,
    in: where,
    type,
    required,
    description,
  });
  return [
    key('frequency', 'string', ruleRequired, core('`daily`, `weekly` or `monthly`.')),
    key(
      'timezone',
      'string',
      ruleRequired,
      core('All frequencies. A canonical IANA name such as `Asia/Kolkata`; daylight saving is followed.')
    ),
    key('time_of_day', 'string', ruleRequired, core('All frequencies. `HH:MM`, 24-hour, in `recurrence.timezone`.')),
    key(
      'days_of_week',
      'array of strings',
      false,
      'Weekly only, and required there: one or more of `MON` `TUE` `WED` `THU` `FRI` `SAT` `SUN`.'
    ),
    key(
      'weeks_of_month',
      'array',
      false,
      'Weekly only, optional. `1`–`5` and/or `"L"` (last) keep only that occurrence of each weekday in the month.'
    ),
    key(
      'days_of_month',
      'array',
      false,
      'Monthly only, and required there: dates `1`–`31`, or exactly `["L"]` for the last day. A date a month lacks is skipped.'
    ),
    key(
      'start_date',
      'string',
      false,
      'All frequencies, optional. ISO date `YYYY-MM-DD`, inclusive, in `recurrence.timezone`; no run before it.'
    ),
    key(
      'end_date',
      'string',
      false,
      'All frequencies, optional. ISO date `YYYY-MM-DD`, inclusive; not in the past or before `start_date`.'
    ),
    key(
      'daily_window',
      'object',
      false,
      'All frequencies, optional. `start_minute` / `end_minute` (0–1439) for every run; `carry_forward` is a 400 here.'
    ),
  ];
};

const callSettingsKeys = (where: 'form' | 'body'): ApiParam[] => {
  const key = (name: string, type: string, description: string): ApiParam => ({
    name: `call_settings.${name}`,
    in: where,
    type,
    required: false,
    description,
  });
  return [
    key(
      'variables',
      'array of objects',
      'One `{"key", "column"}` per agent variable: `key` is the variable\'s name, `column` the contact key or CSV column in lower case. A variable the agent doesn\'t have is dropped; an empty value leaves the agent\'s own.'
    ),
    key(
      'transliterate_callee_names',
      'boolean',
      'Default `false`. Stored with the campaign: the Transliterate callee names option on the Campaigns screen.'
    ),
    key(
      'retry_config',
      'object',
      "Auto-retry: call a contact again when a call doesn't connect. `null` or left out means no retries."
    ),
    key(
      'retry_config.enabled',
      'boolean',
      '`true` turns retries on and needs the next three keys. Default `false`, which clears all four.'
    ),
    key(
      'retry_config.retry_on',
      'array of strings',
      'The outcomes to retry, at least one: `no-answer`, `busy`, `failed`, `voicemail` (an answering machine picked up).'
    ),
    key(
      'retry_config.max_attempts',
      'integer',
      `Retries per contact, 1–${String(RETRY_MAX_ATTEMPTS)}. The first call isn't counted.`
    ),
    key(
      'retry_config.intervals_minutes',
      'array of integers',
      `The wait before each retry, ${String(RETRY_INTERVAL_MIN)}–${String(
        RETRY_INTERVAL_MAX
      )} minutes, one per retry. Counted from when the previous round of calls has finished, not from each call.`
    ),
    key(
      'retry_config.dial_targets',
      'array of strings',
      'The number each retry calls, `primary` or `alternate`, one per retry. Left out, every retry calls `primary`. A contact with no `alternate_number` skips its `alternate` retries.'
    ),
  ];
};

export const CAMPAIGN_API_PARAMS: Record<CampaignApiEndpointId, ApiParam[]> = {
  create: [
    idempotencyKey('creating a second campaign'),
    { name: 'campaign_name', in: 'form', type: 'string', required: true, description: NAME_RULE },
    {
      name: 'agent_uuid',
      in: 'form',
      type: 'string',
      required: true,
      description: 'A published voice agent your key may use.',
    },
    {
      name: 'from_phone_uuid',
      in: 'form',
      type: 'string',
      required: true,
      description: 'The number to dial from; it must be active, with working telephony credentials.',
    },
    {
      name: 'contacts',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description:
        'Array of flat objects, each with a `number`; `alternate_number` and other keys work like CSV columns. Up to 5 MB. Send this, `csv_file`, or both: 10,000 contacts in all.',
    },
    {
      name: 'csv_file',
      in: 'form',
      type: 'file',
      required: false,
      description:
        'Contacts CSV with a `number` column; `alternate_number` and other columns are optional. Up to 5 MB. Send this, `contacts`, or both: 10,000 contacts in all.',
    },
    {
      name: 'schedule_enabled',
      in: 'form',
      type: 'boolean',
      required: false,
      description:
        '`false` (default) launches now. `true` schedules it, and needs `scheduled_start_local` and `schedule_config`.',
    },
    {
      name: 'scheduled_start_local',
      in: 'form',
      type: 'string',
      required: false,
      description:
        'Needed when `schedule_enabled` is `true`. Wall clock `YYYY-MM-DDTHH:mm`, no offset, not in the past.',
    },
    {
      name: 'schedule_config',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description:
        'Needed when `schedule_enabled` is `true`, ignored otherwise. Holds `timezone` and an optional `daily_window`.',
    },
    {
      name: 'schedule_config.timezone',
      in: 'form',
      type: 'string',
      required: false,
      description:
        'Required in `schedule_config`. A canonical IANA name such as `Asia/Kolkata`; the start time is read in it.',
    },
    {
      name: 'schedule_config.daily_window',
      in: 'form',
      type: 'object',
      required: false,
      description: 'Optional calling window: `start_minute` before `end_minute`, each 0–1439 minutes from midnight.',
    },
    {
      name: 'schedule_config.daily_window.carry_forward',
      in: 'form',
      type: 'boolean',
      required: false,
      description:
        '`true` dials contacts the window closes on at its next opening instead of skipping them. Default `false`.',
    },
    {
      name: 'call_settings',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description: 'Variable mapping and auto-retry, a JSON object with the keys below.',
    },
    ...callSettingsKeys('form'),
  ],
  duplicate: [
    idempotencyKey('creating a second campaign'),
    {
      name: 'duplicate_from_campaign_uuid',
      in: 'form',
      type: 'string',
      required: true,
      description: 'The finished campaign to copy: `completed`, `stopped` or `failed` (409 otherwise).',
    },
    {
      name: 'campaign_name',
      in: 'form',
      type: 'string',
      required: true,
      description: `Name for the new campaign, never copied. ${NAME_RULE}`,
    },
    {
      name: 'contacts',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description:
        "Contacts for the copy, as on create. With neither this nor `csv_file`, the source's are copied — numbers only if it had auto-retry off.",
    },
    {
      name: 'csv_file',
      in: 'form',
      type: 'file',
      required: false,
      description: 'Contacts for the copy, as on create. Send this, `contacts`, or both.',
    },
    {
      name: 'agent_uuid',
      in: 'form',
      type: 'string',
      required: false,
      description: "Overrides the source's agent: a published voice agent your key may use.",
    },
    {
      name: 'from_phone_uuid',
      in: 'form',
      type: 'string',
      required: false,
      description: "Overrides the source's number to dial from.",
    },
    {
      name: 'call_settings',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description:
        "Overrides the source's call settings, with the keys below. Left out, they are copied and fitted to the contacts.",
    },
    ...callSettingsKeys('form'),
    {
      name: 'schedule_enabled',
      in: 'form',
      type: 'boolean',
      required: false,
      description:
        'The schedule is never copied. `true` schedules the copy with `scheduled_start_local` and `schedule_config`; default `false`.',
    },
    {
      name: 'scheduled_start_local',
      in: 'form',
      type: 'string',
      required: false,
      description: 'As on create; needed when `schedule_enabled` is `true`.',
    },
    {
      name: 'schedule_config',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description: 'As on create (`timezone`, optional `daily_window`); needed when `schedule_enabled` is `true`.',
    },
  ],
  list: [
    { name: 'limit', in: 'query', type: 'integer', required: false, description: 'Page size, 1–200. Default `25`.' },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Rows to skip. Default `0`; keep paging while `has_more` is true.',
    },
    {
      name: 'search',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Campaigns whose name contains this text, ignoring case.',
    },
    {
      name: 'status',
      in: 'query',
      type: 'string',
      required: false,
      description:
        '`scheduled`, `queued`, `running`, `paused`, `completed`, `stopped`, `cancelled`, `failed` or `skipped`. An unknown value is ignored, so every campaign comes back.',
    },
    {
      name: 'type',
      in: 'query',
      type: 'string',
      required: false,
      description:
        '`one_off`, `recurring` (runs of recurring campaigns) or `all`, the default. Any other value is a 400.',
    },
    {
      name: 'series_uuid',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Only the runs of this recurring campaign — its full history. A malformed uuid is a 400.',
    },
  ],
  get: [CAMPAIGN_UUID_PARAM],
  edit: [
    CAMPAIGN_UUID_PARAM,
    { name: 'campaign_name', in: 'body', type: 'string', required: false, description: NAME_RULE },
    {
      name: 'agent_uuid',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Move it to another published agent your key may use. The variable mapping is re-applied.',
    },
    {
      name: 'from_phone_uuid',
      in: 'body',
      type: 'string',
      required: false,
      description: 'The number to dial from; it must exist, be active and have working telephony credentials.',
    },
    {
      name: 'schedule',
      in: 'body',
      type: 'object',
      required: false,
      description:
        "Replaced whole: send `timezone`, `scheduled_start_local` and any `daily_window` every time. A recurring run can't take a new start time (409).",
    },
    {
      name: 'schedule.timezone',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Required in `schedule`. A canonical IANA name such as `Asia/Kolkata`.',
    },
    {
      name: 'schedule.scheduled_start_local',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Required in `schedule`. Wall clock `YYYY-MM-DDTHH:mm`, no offset, at least 2 minutes from now.',
    },
    {
      name: 'schedule.daily_window',
      in: 'body',
      type: 'object',
      required: false,
      description:
        '`start_minute` before `end_minute`, each 0–1439 minutes from midnight. Left out, the window is removed.',
    },
    {
      name: 'schedule.daily_window.carry_forward',
      in: 'body',
      type: 'boolean',
      required: false,
      description:
        '`true` dials contacts the window closes on at its next opening. Default `false`; a 400 on a recurring run.',
    },
    {
      name: 'call_settings',
      in: 'body',
      type: 'object',
      required: false,
      description:
        "The complete call settings, replacing the stored ones — send the whole object, with the keys below. Can't change the dialed columns (400).",
    },
    ...callSettingsKeys('body'),
  ],
  append: [
    CAMPAIGN_UUID_PARAM,
    idempotencyKey('adding the contacts again'),
    {
      name: 'csv_file',
      in: 'form',
      type: 'file',
      required: false,
      description: 'Same format as create. Send this, `contacts`, or both; a campaign holds at most 10,000 contacts.',
    },
    {
      name: 'contacts',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description:
        'Up to 100 flat objects, each with a `number`; other keys work like CSV columns. Send this, `csv_file`, or both.',
    },
    {
      name: 'call_settings',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description:
        'Variable mapping for the new rows only; not saved, and its `retry_config` is ignored. Left out, the stored mapping is used.',
    },
  ],
  replaceContacts: [
    CAMPAIGN_UUID_PARAM,
    {
      name: 'csv_file',
      in: 'form',
      type: 'file',
      required: true,
      description: 'The new list, replacing every contact. Same format and limits as create: 5 MB, 10,000 contacts.',
    },
    {
      name: 'call_settings',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description:
        'The complete call settings for the new file, with the keys below, replacing the stored ones. Left out, the stored settings are kept.',
    },
    ...callSettingsKeys('form'),
  ],
  launch: [CAMPAIGN_UUID_PARAM, idempotencyKey('launching again')],
  pause: [CAMPAIGN_UUID_PARAM],
  resume: [CAMPAIGN_UUID_PARAM],
  stop: [
    CAMPAIGN_UUID_PARAM,
    {
      name: 'force',
      in: 'body',
      type: 'boolean',
      required: false,
      description: '`true` also hangs up calls already connected, best-effort. Default `false`: they finish normally.',
    },
  ],
  cancel: [CAMPAIGN_UUID_PARAM],
  note: [
    CAMPAIGN_UUID_PARAM,
    {
      name: 'call_id',
      in: 'path',
      type: 'string',
      required: true,
      description:
        'A call this campaign placed — take it from `GET /voice/campaigns/{uuid}/attempts`. Any other id is a 404.',
    },
    {
      name: 'note',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Up to 2,000 characters after trimming; replaces any earlier note. Empty or left out clears it.',
    },
  ],

  seriesCreate: [
    idempotencyKey('creating a second recurring campaign'),
    {
      name: 'series_name',
      in: 'form',
      type: 'string',
      required: true,
      description: `${NAME_RULE} Every run carries it.`,
    },
    {
      name: 'agent_uuid',
      in: 'form',
      type: 'string',
      required: true,
      description: 'A published voice agent your key may use.',
    },
    {
      name: 'from_phone_uuid',
      in: 'form',
      type: 'string',
      required: true,
      description: 'The number to dial from; it must be active, with working telephony credentials.',
    },
    {
      name: 'csv_file',
      in: 'form',
      type: 'file',
      required: true,
      description:
        "The list every run dials, with a campaign's CSV rules: a `number` column, up to 5 MB and 10,000 contacts.",
    },
    {
      name: 'recurrence',
      in: 'form',
      type: 'string (JSON)',
      required: true,
      description:
        "The repeat rule, a JSON object with the keys below. An unknown key, or a non-empty key its frequency doesn't read, is a 400.",
    },
    ...recurrenceKeys('form', true),
    {
      name: 'call_settings',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description: 'Variable mapping and auto-retry for every run, a JSON object with the keys below.',
    },
    ...callSettingsKeys('form'),
    {
      name: 'skip_if_previous_running',
      in: 'form',
      type: 'boolean',
      required: false,
      description:
        'Default `true`: a run due while the previous one is `queued`, `running` or `paused` is skipped. `false` lets runs overlap.',
    },
  ],
  seriesList: [
    { name: 'limit', in: 'query', type: 'integer', required: false, description: 'Page size, 1–200. Default `25`.' },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Rows to skip. Default `0`; keep paging while `has_more` is true.',
    },
    {
      name: 'search',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Recurring campaigns whose name contains this text, ignoring case.',
    },
    {
      name: 'status',
      in: 'query',
      type: 'string',
      required: false,
      description: '`active`, `paused` or `ended`. Any other value is a 400.',
    },
  ],
  seriesGet: [SERIES_UUID_PARAM],
  seriesEdit: [
    SERIES_UUID_PARAM,
    { name: 'series_name', in: 'body', type: 'string', required: false, description: NAME_RULE },
    {
      name: 'agent_uuid',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Move it to another published agent your key may use. The variable mapping is re-applied.',
    },
    {
      name: 'from_phone_uuid',
      in: 'body',
      type: 'string',
      required: false,
      description: "The number to dial from. Sending this or `agent_uuid` re-runs create's checks on the pair.",
    },
    {
      name: 'recurrence',
      in: 'body',
      type: 'object',
      required: false,
      description:
        'The whole rule, replacing the stored one — leave out `end_date` to remove it. A new rule moves the scheduled run.',
    },
    ...recurrenceKeys('body', false),
    {
      name: 'call_settings',
      in: 'body',
      type: 'object',
      required: false,
      description:
        "The complete call settings, replacing the stored ones — send the whole object, with the keys below. Can't change the dialed columns (400).",
    },
    ...callSettingsKeys('body'),
    {
      name: 'skip_if_previous_running',
      in: 'body',
      type: 'boolean',
      required: false,
      description:
        'Skip a run due while the previous one is still going. Applies from the next run, the scheduled one included.',
    },
    {
      name: 'apply_to_upcoming',
      in: 'body',
      type: 'boolean',
      required: false,
      description:
        '`true` also changes the run already scheduled (or the one a pause withdrew). Default `false`: it keeps the old values.',
    },
  ],
  seriesReplaceContacts: [
    SERIES_UUID_PARAM,
    {
      name: 'csv_file',
      in: 'form',
      type: 'file',
      required: true,
      description: 'The new list every future run dials. Same format and limits as create: 5 MB, 10,000 contacts.',
    },
    {
      name: 'call_settings',
      in: 'form',
      type: 'string (JSON)',
      required: false,
      description:
        'The complete call settings for the new file, with the keys below, replacing the stored ones. Left out, the stored settings are kept.',
    },
    ...callSettingsKeys('form'),
    {
      name: 'apply_to_upcoming',
      in: 'form',
      type: 'boolean',
      required: false,
      description:
        '`true` makes the run already scheduled dial the new list too. Default `false`; a run already dialing is never changed.',
    },
  ],
  seriesPause: [SERIES_UUID_PARAM],
  seriesResume: [SERIES_UUID_PARAM],
  seriesEnd: [SERIES_UUID_PARAM],
};
