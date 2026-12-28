import type { ApiParam } from '../types';
import type { VoiceProviderApiEndpointId } from './voiceProviderApiSnippets';

const PROVIDER: ApiParam = {
  name: 'provider',
  in: 'path',
  type: 'string',
  required: true,
  description:
    "The provider's id from List voice providers, e.g. `elevenlabs` or `60db`: the value an agent names in `voice_config.provider` or `transcriber.provider`. Case-insensitive. An unknown one is a 404.",
};

export const VOICE_PROVIDER_API_PARAMS: Record<VoiceProviderApiEndpointId, ApiParam[]> = {
  list: [
    {
      name: 'capability',
      in: 'query',
      type: 'string',
      required: false,
      description: '`tts` for text-to-speech providers only, `stt` for speech-to-text. Left out: both.',
    },
  ],
  get: [PROVIDER],
  saveKey: [
    PROVIDER,
    {
      name: 'credentials',
      in: 'body',
      type: 'object',
      required: true,
      description:
        "The provider's `credential_fields` by `name`, each a string: usually `api_key`, and optionally `base_url` (https, public host) and `custom_headers` (a JSON object of strings, as text). A field the provider doesn't have is a 422 listing its fields. A required field is needed on the first save only; `<redacted>` or leaving a field out keeps the saved value.",
    },
  ],
  switchKey: [
    PROVIDER,
    {
      name: 'enabled',
      in: 'body',
      type: 'boolean',
      required: true,
      description:
        "`false` switches your key off, so calls use the platform's key if it has one; `true` switches it back on.",
    },
  ],
  deleteKey: [PROVIDER],
};
