export const PROVIDER_PLACEHOLDER = '<PROVIDER>';
export const API_KEY_PLACEHOLDER = '<YOUR_API_KEY>';

export const REDACTED = '<redacted>';

export type VoiceProviderApiEndpointId = 'list' | 'get' | 'saveKey' | 'switchKey' | 'deleteKey';

export type VoiceProviderApiGroup = 'providers' | 'key';

export const VOICE_PROVIDER_API_GROUP_LABELS: Record<VoiceProviderApiGroup, string> = {
  providers: 'Providers and models',
  key: 'Your own key',
};

export interface VoiceProviderApiEndpoint {
  id: VoiceProviderApiEndpointId;
  group: VoiceProviderApiGroup;
  label: string;
  method: 'GET' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;

  providerScoped: boolean;
  summary: string;
  curl: string;
  requestJson: string;
  requestLabel: string;
  responseJson: string;
  responseLabel: string;
}

export const PROVIDER_ITEM_FIELDS = [
  'provider',
  'name',
  'description',
  'tts',
  'stt',
  'coming_soon',
  'managed',
  'connected',
  'enabled',
  'key_source',
  'credential_fields',
  'tts_model_count',
  'stt_model_count',
  'updated_at',
] as const;

export const PROVIDER_DETAIL_FIELDS = [...PROVIDER_ITEM_FIELDS, 'credentials', 'tts_models', 'stt_models'] as const;

const trimBase = (base: string): string => base.replace(/\/+$/, '');

const json = (value: unknown): string => JSON.stringify(value, null, 2);

const authHeader = `  -H 'api-key: ${API_KEY_PLACEHOLDER}'`;
const authHeaderCont = `${authHeader} \\`;
const jsonHeaderCont = `  -H 'Content-Type: application/json' \\`;

const dataLine = (body: unknown): string =>
  `  -d '${json(body)
    .split('\n')
    .map((line, i) => (i === 0 ? line : `  ${line}`))
    .join('\n')}'`;

const QUERY_PARAMS = 'Query parameters';
const REQUEST_BODY = 'Request body';
const NO_BODY = 'No request body';
const EMPTY_REQUEST = json({});
const RESPONSE_OK = 'Response — 200 OK';
const MODELS_ABRIDGED = 'models and settings abridged';

const UPDATED_AT = '2026-11-18T10:42:07Z';

const elevenLabsFields = [
  { name: 'api_key', label: 'API key', required: true, secret: true, hint: 'Enter API Key' },
  {
    name: 'base_url',
    label: 'Base URL',
    required: false,
    secret: false,
    hint: 'Defaults to "https://api.elevenlabs.io/v1"',
  },
  {
    name: 'custom_headers',
    label: 'Custom headers',
    required: false,
    secret: true,
    hint: '{"key1":"val1", "key2":"val2"}',
  },
];

const elevenLabs = (connected: boolean, enabled: boolean) => ({
  provider: 'elevenlabs',
  name: 'ElevenLabs',
  description: "Access ElevenLabs' text-to-speech models by configuring your API credentials and environment settings.",
  tts: true,
  stt: true,
  coming_soon: false,
  managed: true,
  connected,
  enabled,
  key_source: connected && enabled ? 'workspace' : 'managed',
  credential_fields: elevenLabsFields,
  tts_model_count: 6,
  stt_model_count: 1,
  updated_at: connected ? UPDATED_AT : null,
});

const deepgram = {
  provider: 'deepgram',
  name: 'Deepgram',
  description: "Access Deepgram's speech-to-text models by configuring your API credentials and environment settings.",
  tts: true,
  stt: true,
  coming_soon: false,
  managed: true,
  connected: false,
  enabled: false,
  key_source: 'managed',
  credential_fields: [
    { name: 'api_key', label: 'API key', required: true, secret: true, hint: 'Enter API Key' },
    {
      name: 'base_url',
      label: 'Base URL',
      required: false,
      secret: false,
      hint: 'Defaults to "https://api.deepgram.com/v1"',
    },
    {
      name: 'custom_headers',
      label: 'Custom headers',
      required: false,
      secret: true,
      hint: '{"key1":"val1", "key2":"val2"}',
    },
  ],
  tts_model_count: 3,
  stt_model_count: 4,
  updated_at: null,
};

const ttsModel = {
  model: 'eleven_v4_turbo',
  description: 'Eleven v4 Turbo — real-time variant of Eleven v4, built for voice agents.',
  details: null,
  languages: ['en-US', 'en-GB', 'hi-IN', 'es-ES', 'fr-FR'],
  streaming: true,
  voice_cloning: true,
  multilingual: true,
  latency_tier: 'low',
  hipaa_compliant: true,
  pci_compliant: false,
  settings: {
    speed: {
      type: 'range',
      field: 'speed',
      label: 'Speed',
      min: 0.7,
      max: 1.2,
      step: 0.05,
      default: 1,
      description: 'Playback pace. 1.0 = natural.',
    },
  },
};

const sttModel = {
  model: 'scribe_v2',
  description: 'ElevenLabs Scribe v2 — state-of-the-art batch STT across 90+ languages.',
  details: null,
  languages: ['en', 'es', 'fr', 'de', 'hi', 'multi'],
  streaming: false,
  language_auto_detect: true,
  diarization: true,
  keyword_boost: true,
  custom_vocabulary: false,
  latency_tier: 'medium',
  hipaa_compliant: false,
  pci_compliant: false,
  settings: {
    diarize: {
      type: 'boolean',
      field: 'diarize',
      label: 'Speaker Diarization',
      default: false,
      description: 'Annotate which speaker is talking. Supports up to 32 distinct speakers.',
    },
  },
};

const elevenLabsDetail = (connected: boolean, enabled: boolean) => ({
  ...elevenLabs(connected, enabled),
  credentials: connected
    ? {
        enabled,
        updated_at: UPDATED_AT,
        fields: { api_key: REDACTED },
      }
    : null,
  tts_models: [ttsModel],
  stt_models: [sttModel],
});

const SAVE_BODY = { credentials: { api_key: 'sk_your_elevenlabs_key' } };
const SWITCH_BODY = { enabled: false };

const bareCurl = (method: string, url: string): string => [`curl -X ${method} '${url}' \\`, authHeader].join('\n');

const jsonCurl = (method: string, url: string, body: unknown): string =>
  [`curl -X ${method} '${url}' \\`, jsonHeaderCont, authHeaderCont, dataLine(body)].join('\n');

export function buildVoiceProviderApiEndpoints(opts: { baseUrl: string }): VoiceProviderApiEndpoint[] {
  const base = trimBase(opts.baseUrl);
  const one = `/voice/providers/${PROVIDER_PLACEHOLDER}`;
  const key = `${one}/credentials`;

  return [
    {
      id: 'list',
      group: 'providers',
      label: 'List voice providers',
      method: 'GET',
      path: '/voice/providers',
      providerScoped: false,
      summary:
        "Every text-to-speech and speech-to-text provider, as the Voice Models page lists them, and whether this workspace can use each one now. `key_source` is what a call would use: `workspace` (your own key, saved and enabled), `managed` (the platform's) or `none`, which fails the call. Every provider reads `none` while the plan isn't active. `credential_fields` are the fields Save key takes. `provider` is the id an agent names in `voice_config.provider` or `transcriber.provider`. Add `capability=tts` or `stt` for one kind only.",
      curl: bareCurl('GET', `${base}/voice/providers?capability=tts`),
      requestLabel: QUERY_PARAMS,
      requestJson: json({ capability: 'tts' }),
      responseLabel: `${RESPONSE_OK}, providers abridged`,
      responseJson: json({
        status: 'success',
        plan_uses_own_keys: true,
        count: 2,
        providers: [deepgram, elevenLabs(true, true)],
      }),
    },
    {
      id: 'get',
      group: 'providers',
      label: 'Get voice provider',
      method: 'GET',
      path: one,
      providerScoped: true,
      summary:
        "One provider: its text-to-speech and speech-to-text models, with the languages each supports and its settings, and your saved key. Secrets (`api_key`, `custom_headers`) read back as `<redacted>`; `credentials` is null while no key is saved. The key described is Production's, which calls use.",
      curl: bareCurl('GET', `${base}/voice/providers/${PROVIDER_PLACEHOLDER}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: `${RESPONSE_OK}, ${MODELS_ABRIDGED}`,
      responseJson: json({ status: 'success', provider: elevenLabsDetail(true, true) }),
    },
    {
      id: 'saveKey',
      group: 'key',
      label: 'Save key',
      method: 'PUT',
      path: key,
      providerScoped: true,
      summary:
        "Save your workspace's own key for the provider, or change it. Send only the fields you change: a field left out, or sent as `<redacted>`, keeps its saved value. A new `api_key` is checked with the provider first, and a rejected one is a 422 with nothing saved. `base_url` must be https on a public host. Saving switches the key on. Every agent in the workspace on this provider then uses it. A plan on the platform's managed keys can't call this (403). A provider marked `coming_soon` is a 409. `created` is true, with a 201, for a first save.",
      curl: jsonCurl('PUT', `${base}${key}`, SAVE_BODY),
      requestLabel: REQUEST_BODY,
      requestJson: json(SAVE_BODY),
      responseLabel: `Response — 201 Created (200 on a change), ${MODELS_ABRIDGED}`,
      responseJson: json({ status: 'success', created: true, provider: elevenLabsDetail(true, true) }),
    },
    {
      id: 'switchKey',
      group: 'key',
      label: 'Enable or disable key',
      method: 'PATCH',
      path: key,
      providerScoped: true,
      summary:
        "Switch your saved key off or back on, as the page's Enable / Disable does, in every environment. While it is off, calls use the platform's key if it has one (`key_source` shows which). A key limited to some agents can't switch it off while other voice agents use the provider (403), as with a delete; switching it on isn't limited. A provider with no saved key is a 404.",
      curl: jsonCurl('PATCH', `${base}${key}`, SWITCH_BODY),
      requestLabel: REQUEST_BODY,
      requestJson: json(SWITCH_BODY),
      responseLabel: `${RESPONSE_OK}, ${MODELS_ABRIDGED}`,
      responseJson: json({ status: 'success', provider: elevenLabsDetail(true, false) }),
    },
    {
      id: 'deleteKey',
      group: 'key',
      label: 'Delete key',
      method: 'DELETE',
      path: key,
      providerScoped: true,
      summary:
        "Remove your saved key (Production), as Reset configuration does. Calls then use the platform's key if it has one, or fail. For ElevenLabs and Cartesia this also removes the voices added or cloned with that key. A key limited to some agents can't delete it while other voice agents use the provider (403). A provider with no saved key is a 404.",
      curl: bareCurl('DELETE', `${base}${key}`),
      requestLabel: NO_BODY,
      requestJson: EMPTY_REQUEST,
      responseLabel: `${RESPONSE_OK}, ${MODELS_ABRIDGED}`,
      responseJson: json({ status: 'success', provider: elevenLabsDetail(false, false) }),
    },
  ];
}
