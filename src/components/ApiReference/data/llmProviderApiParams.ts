import type { ApiParam } from '../types';
import type { LlmProviderApiEndpointId } from './llmProviderApiSnippets';

const PROVIDER: ApiParam = {
  name: 'provider',
  in: 'path',
  type: 'string',
  required: true,
  description:
    "The provider's id from List LLM providers, e.g. `openai` or `azure_openai`: the value an agent names in `llm.provider`. Aliases such as `gemini` work. A provider calls can't run, or a voice provider, is a 404.",
};

export const LLM_PROVIDER_API_PARAMS: Record<LlmProviderApiEndpointId, ApiParam[]> = {
  list: [],
  get: [PROVIDER],
  saveKey: [
    PROVIDER,
    {
      name: 'credentials',
      in: 'body',
      type: 'object',
      required: true,
      description:
        "The provider's `credential_fields` by `name`, each a string. OpenAI, Anthropic, Google and Sarvam: `api_key`, and optionally `base_url` (https, public host) and `custom_headers` (a JSON object of strings, as text). Azure OpenAI: `api_key`, `base_url` and optionally `model_map` (deployment name to model, as JSON text). Bedrock: `aws_access_key_id`, `aws_secret_access_key`, `aws_region`, optionally `aws_session_token`. Vertex: `gcp_project`, `gcp_location` and `service_account_json` (the key file's text). A required field is needed on the first save only; `<redacted>` or leaving a field out keeps the saved value. A field the provider doesn't have is a 422 listing its fields.",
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
