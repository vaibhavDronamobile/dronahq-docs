import type { ApiParam } from '../types';
import type { VoiceAgentApiEndpointId } from './voiceAgentApiSnippets';

export const AGENT_UUID: ApiParam = {
  name: 'agent_uuid',
  in: 'path',
  type: 'string',
  required: true,
  description:
    "From List agents or the Create response; dispatch calls it `agent_id`. Another workspace's agent is a 404, one off the key's Agent Access list a 403.",
};

const INSTRUCTIONS: ApiParam = {
  name: 'instructions',
  in: 'body',
  type: 'string',
  required: false,
  description: 'The system prompt. Wins over `config.llm.system_instructions` if both are sent.',
};

const RESPONSE_SHAPE: ApiParam = {
  name: 'response',
  in: 'query',
  type: 'string',
  required: false,
  description:
    '`full` (default): the whole agent document. `summary`: the agent as List agents shows it, plus `publish_state` (`not_published`, `unpublished_changes` or `up_to_date`), without its config, tools or instructions. Any other value is a 422.',
};

export const RELEASE_NOTES: ApiParam = {
  name: 'release_notes',
  in: 'body',
  type: 'string',
  required: false,
  description:
    "What this version changes, for the agent's version history. Up to 1,500 characters; Markdown works. Left out: written from the changes. Without `publish: true` it is a 422.",
};

export const RELEASE_TYPE: ApiParam = {
  name: 'release_type',
  in: 'body',
  type: 'string',
  required: false,
  description:
    '`major`, `minor` or `patch`: which part of the version number goes up. Default `minor`. Without `publish: true` it is a 422.',
};

const VERSION_UUID: ApiParam = {
  name: 'version_uuid',
  in: 'path',
  type: 'string',
  required: true,
  description: "From List versions. A deleted version, or another agent's, is a 404.",
};

const FOLDER_UUID: ApiParam = {
  name: 'folder_uuid',
  in: 'path',
  type: 'string',
  required: true,
  description: "From List folders or the Create folder response. Another workspace's folder is a 404.",
};

const FOLDER_NAME: ApiParam = {
  name: 'name',
  in: 'body',
  type: 'string',
  required: true,
  description:
    '1 to 128 characters; spaces around it are dropped. A name another folder in the workspace has is a 409.',
};

const VARIABLE_RULE =
  'A name starts with a letter or underscore and holds only letters, digits and underscores, up to 200 characters';

const VARIABLE_NAME: ApiParam = {
  name: 'name',
  in: 'path',
  type: 'string',
  required: true,
  description: `The variable, as \`{{variable.NAME}}\` writes it. ${VARIABLE_RULE}; any other is a 422.`,
};

export const VOICE_AGENT_API_PARAMS: Record<VoiceAgentApiEndpointId, ApiParam[]> = {
  'agents-list': [
    { name: 'limit', in: 'query', type: 'integer', required: false, description: 'Page size, 1–500. Default `100`.' },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Agents to skip. Default `0`; keep paging while `has_more` is true.',
    },
    {
      name: 'folder_uuid',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Only the agents in this folder, from List folders. An unknown folder is a 404.',
    },
  ],
  'agent-create': [
    RESPONSE_SHAPE,
    {
      name: 'Idempotency-Key',
      in: 'header',
      type: 'string',
      required: false,
      description:
        'A unique value, so a retry replays the first response instead of creating a second agent. At most 255 characters; kept 24 hours.',
    },
    {
      name: 'name',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Up to 128 characters. Left out or empty: `New_Voice_Agent`.',
    },
    {
      name: 'description',
      in: 'body',
      type: 'string',
      required: false,
      description: 'Shown in the agent list. Default empty.',
    },
    { ...INSTRUCTIONS, description: `${INSTRUCTIONS.description} Default: the platform's prompt.` },
    {
      name: 'tools',
      in: 'body',
      type: 'array of objects',
      required: false,
      description:
        'HTTP tools: `name`, `description`, `url`, and optionally `method`, `parameters` (each with `name`, `in`, `type`, `description`, `required`, `value`), `static_body`, `timeout_ms`, `active`. An entry with `tool_type` is stored as sent — the way to copy a tool from Get agent.',
    },
    {
      name: 'config',
      in: 'body',
      type: 'object',
      required: false,
      description:
        'Any other setting, deep-merged onto the defaults, by section: `llm`, `voice_config`, `transcriber`, `runtime_behaviour`, `call` (only `conversationSettings`), `privacy`, `webhook_settings`, `knowledge_base`, `memory`, `avatar`, `structured_outputs_json`. Section names and every webhook setting are checked, the other keys inside a section are not.',
    },
    {
      name: 'variables',
      in: 'body',
      type: 'object',
      required: false,
      description: `\`{name: value}\`: the values \`{{variable.NAME}}\` fills in. ${VARIABLE_RULE}. Values are strings, stored encrypted and read back masked.`,
    },
    {
      name: 'add_knowledge_bases',
      in: 'body',
      type: 'array of strings',
      required: false,
      description:
        "Knowledge bases to attach, by name from the Knowledge Bases API, each with the builder's entry: its embedding model, the default lookup sound and message. All must use one embedding model. An unknown name is a 422. Don't also send `config.knowledge_base.consumed`. Structured outputs need no such field: send their ids in `config.structured_outputs_json`.",
    },
    {
      name: 'publish',
      in: 'body',
      type: 'boolean',
      required: false,
      description:
        '`true` also publishes the new agent. Default `false`: a draft, which dispatch and campaigns refuse.',
    },
    RELEASE_NOTES,
    RELEASE_TYPE,
  ],
  'agent-duplicate': [
    { ...AGENT_UUID, description: `The agent to copy. ${AGENT_UUID.description}` },
    RESPONSE_SHAPE,
    {
      name: 'Idempotency-Key',
      in: 'header',
      type: 'string',
      required: false,
      description:
        'A unique value, so a retry replays the first response instead of making a second copy. At most 255 characters; kept 24 hours. A key already used on another route is a 409.',
    },
    {
      name: 'name',
      in: 'body',
      type: 'string',
      required: false,
      description: '1 to 128 characters. Left out: the source\'s name with " (Copy)". The body itself is optional.',
    },
  ],
  'agent-get': [
    AGENT_UUID,
    {
      name: 'query',
      in: 'query',
      type: 'string',
      required: false,
      description:
        'Return one part of the agent: `config.llm.model`, `tools[0]`, `tools[name=get_order_status]`, `tools[*].name`. Up to 500 characters; URL-encode it.',
    },
  ],
  'agent-update': [
    AGENT_UUID,
    RESPONSE_SHAPE,
    {
      name: 'name',
      in: 'body',
      type: 'string',
      required: false,
      description: '1 to 128 characters.',
    },
    { name: 'description', in: 'body', type: 'string', required: false, description: 'Replaced.' },
    INSTRUCTIONS,
    {
      name: 'tools',
      in: 'body',
      type: 'array of objects',
      required: false,
      description:
        'Each entry updates the tool with the same `id` or `name`, or is added. Parameters merge by name; `remove_parameters` deletes some. `[]` changes nothing.',
    },
    {
      name: 'remove_tools',
      in: 'body',
      type: 'array of strings',
      required: false,
      description: 'Tools to delete, by name or `id`. Runs before `tools`; one that matches no tool is a 422.',
    },
    {
      name: 'config',
      in: 'body',
      type: 'object',
      required: false,
      description:
        'Deep-merged onto the current settings: send only the keys you change. An array replaces the old one whole.',
    },
    {
      name: 'variables',
      in: 'body',
      type: 'object',
      required: false,
      description:
        '`{name: value}`: sets each named variable, and `null` deletes one. Variables left out are kept. Live calls see the change once the agent is published, so send `publish: true` with it.',
    },
    {
      name: 'add_knowledge_bases',
      in: 'body',
      type: 'array of strings',
      required: false,
      description:
        "Knowledge bases to attach, by name from the Knowledge Bases API, keeping the ones the agent has. Each gets the builder's entry: its embedding model, the default lookup sound and message. All must use one embedding model. An unknown name is a 422; one already attached changes nothing.",
    },
    {
      name: 'remove_knowledge_bases',
      in: 'body',
      type: 'array of strings',
      required: false,
      description:
        "Knowledge bases to detach, by name. Runs first; one the agent doesn't have is a 422. Don't also send `config.knowledge_base.consumed`.",
    },
    {
      name: 'add_structured_outputs',
      in: 'body',
      type: 'array of strings',
      required: false,
      description:
        "Structured output ids to link (`SO-…` from the Structured Outputs API, or a library `LSO-…`), appended to the agent's list. One already listed changes nothing.",
    },
    {
      name: 'remove_structured_outputs',
      in: 'body',
      type: 'array of strings',
      required: false,
      description:
        "Structured output ids to unlink. Runs first; one the agent doesn't list is a 422. Don't also send `config.structured_outputs_json`.",
    },
    {
      name: 'publish',
      in: 'body',
      type: 'boolean',
      required: false,
      description: '`true` publishes after the update. Default `false`: the change stays in the draft.',
    },
    RELEASE_NOTES,
    RELEASE_TYPE,
  ],
  'agent-delete': [AGENT_UUID],
  'versions-list': [
    AGENT_UUID,
    { name: 'limit', in: 'query', type: 'integer', required: false, description: 'Page size, 1–500. Default `100`.' },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Versions to skip. Default `0`; keep paging while `has_more` is true.',
    },
  ],
  'version-get': [
    AGENT_UUID,
    VERSION_UUID,
    {
      name: 'query',
      in: 'query',
      type: 'string',
      required: false,
      description: 'Return only this part of the version, as on Get agent: e.g. `config.llm.model` or `tools[*].name`.',
    },
  ],
  'version-rollback': [
    AGENT_UUID,
    { ...VERSION_UUID, description: `The version to roll back to. ${VERSION_UUID.description}` },
    {
      name: 'publish',
      in: 'body',
      type: 'boolean',
      required: false,
      description:
        '`true` also publishes, so calls run the version at once. Default `false`: only the draft changes, and the live version keeps answering.',
    },
    {
      ...RELEASE_NOTES,
      description:
        "The new version's note. Up to 1,500 characters; Markdown works. Left out: which version it rolled back to, then what changed. Without `publish: true` it is a 422.",
    },
    RELEASE_TYPE,
  ],
  'version-delete': [
    AGENT_UUID,
    { ...VERSION_UUID, description: `${VERSION_UUID.description} The live version is a 409.` },
  ],
  'webhook-test': [
    AGENT_UUID,
    {
      name: 'hook',
      in: 'path',
      type: 'string',
      required: true,
      description: '`pre_call` or `post_call`.',
    },
    {
      name: 'overrides',
      in: 'body',
      type: 'object',
      required: false,
      description:
        'Keys of `config.webhook_settings.<hook>` to try without saving them, such as `headers` or `timeout_ms`. Merged as Update agent would: `null` removes a header, `<redacted>` keeps the saved value. A URL on another host is a 422: save it to the draft first.',
    },
  ],
  'variables-list': [AGENT_UUID],
  'variable-set': [
    AGENT_UUID,
    VARIABLE_NAME,
    {
      name: 'value',
      in: 'body',
      type: 'string',
      required: true,
      description: 'The value, as text. An empty string is a value. Stored encrypted; reads show it masked.',
    },
  ],
  'variable-delete': [AGENT_UUID, VARIABLE_NAME],
  'agent-schema': [
    {
      name: 'section',
      in: 'query',
      type: 'string',
      required: false,
      description:
        'One section only: `llm`, `voice_config`, `transcriber`, `runtime_behaviour`, `call`, `privacy`, `webhook_settings`, `knowledge_base`, `memory`, `avatar` or `structured_outputs_json`. Left out: the whole `config`. Any other name is a 404 listing these.',
    },
  ],
  'folders-list': [
    { name: 'limit', in: 'query', type: 'integer', required: false, description: 'Page size, 1–500. Default `100`.' },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Folders to skip. Default `0`; keep paging while `has_more` is true.',
    },
  ],
  'folder-create': [
    {
      name: 'Idempotency-Key',
      in: 'header',
      type: 'string',
      required: false,
      description:
        'A unique value, so a retry replays the first response instead of a 409 for the name. At most 255 characters; kept 24 hours.',
    },
    FOLDER_NAME,
  ],
  'folder-get': [FOLDER_UUID],
  'folder-rename': [FOLDER_UUID, FOLDER_NAME],
  'folder-delete': [FOLDER_UUID],
  'folder-agent-add': [FOLDER_UUID, AGENT_UUID],
  'folder-agent-remove': [FOLDER_UUID, AGENT_UUID],
  'llm-models': [
    {
      name: 'provider',
      in: 'query',
      type: 'string',
      required: false,
      description:
        "One provider's models, as `config.llm.provider` names it, e.g. `openai`. Aliases such as `gemini` work; a provider calls can't run is a 422 listing the ones they can.",
    },
    {
      name: 'region',
      in: 'query',
      type: 'string',
      required: false,
      description: "The agent's `privacy.dataResidency.region`: `global` (default) or `in`. Anything else is a 422.",
    },
  ],
  voices: [
    {
      name: 'provider',
      in: 'query',
      type: 'string',
      required: false,
      description:
        "`config.voice_config.provider`, e.g. `elevenlabs`; aliases work. Left out: every provider's voices. A provider calls can't run is a 422.",
    },
    {
      name: 'model',
      in: 'query',
      type: 'string',
      required: false,
      description:
        '`config.voice_config.model`: only voices that work on it. Voices with no `model` work on every model, so they stay.',
    },
    {
      name: 'language',
      in: 'query',
      type: 'string',
      required: false,
      description: 'A language code. `hi` matches `hi` and `hi-IN`; `hi-IN` matches only `hi-IN`.',
    },
    {
      name: 'gender',
      in: 'query',
      type: 'string',
      required: false,
      description: '`female`, `male` or `neutral`, as the voices list it. Case-insensitive.',
    },
    {
      name: 'accent',
      in: 'query',
      type: 'string',
      required: false,
      description: 'As the voices list it, e.g. `american` or `indian`. Case-insensitive.',
    },
    {
      name: 'search',
      in: 'query',
      type: 'string',
      required: false,
      description: "Part of the voice's name or `voice_id`, case-insensitive.",
    },
    {
      name: 'limit',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Voices per page, 1–500. Default 50.',
    },
    {
      name: 'offset',
      in: 'query',
      type: 'integer',
      required: false,
      description: 'Voices to skip. Default 0; page while `has_more` is true.',
    },
  ],
};
