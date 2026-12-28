import type { ApiParam } from '../types';
import type { StructuredOutputApiEndpointId } from './structuredOutputApiSnippets';

const OUTPUT_ID: ApiParam = {
  name: 'output_id',
  in: 'path',
  type: 'string',
  required: true,
  description: "From List structured outputs. Another workspace's output is a 404, and so is a library id (`LSO-…`).",
};

const PAGING: ApiParam[] = [
  { name: 'limit', in: 'query', type: 'integer', required: false, description: '1–1000. Default 100.' },
  {
    name: 'offset',
    in: 'query',
    type: 'integer',
    required: false,
    description: 'How many to skip. Default 0. Keep paging while `has_more` is true.',
  },
];

const IDEMPOTENCY_KEY: ApiParam = {
  name: 'Idempotency-Key',
  in: 'header',
  type: 'string',
  required: false,
  description:
    'Any unique value. If the request times out, send it again with the same value: you get the first response back instead of a second copy. Up to 255 characters; kept 24 hours.',
};

const definition = (required: boolean): ApiParam[] => [
  {
    name: 'name',
    in: 'body',
    type: 'string',
    required,
    description: "Up to 255 characters. Doesn't have to be unique.",
  },
  {
    name: 'description',
    in: 'body',
    type: 'string',
    required: false,
    description: 'Shown in the builder. Up to 5000 characters.',
  },
  {
    name: 'schema_type',
    in: 'body',
    type: 'string',
    required,
    description: 'What the result is: `boolean`, `string`, `enum`, `number`, `integer`, `array` or `object`.',
  },
  {
    name: 'input_type',
    in: 'body',
    type: 'string',
    required: false,
    description: "`ai` (default) asks a model; `regex` matches a pattern, and can't produce an `object`.",
  },
  {
    name: 'schema_config',
    in: 'body',
    type: 'object',
    required: false,
    description:
      'The definition: `instruction` for `ai`, plus `enum` values (and `enum_descriptions`, `multiple`) for an `enum`, `properties` for an `object` or `array`; `pattern` (and `flags`: `i`, `m`, `s`) for `regex`. The same object Get structured output returns.',
  },
  {
    name: 'advanced_settings',
    in: 'body',
    type: 'object',
    required: false,
    description:
      '`ai_provider` and `ai_model` (sent together), `temperature` (0–2) and `max_tokens`. Defaults to `openai` / `gpt-4o-mini`.',
  },
];

export const STRUCTURED_OUTPUT_API_PARAMS: Record<StructuredOutputApiEndpointId, ApiParam[]> = {
  list: PAGING,
  get: [OUTPUT_ID],
  create: [IDEMPOTENCY_KEY, ...definition(true)],
  update: [OUTPUT_ID, ...definition(false)],
  delete: [OUTPUT_ID],
  duplicate: [
    IDEMPOTENCY_KEY,
    {
      ...OUTPUT_ID,
      description: 'From List structured outputs, or a library id (`LSO-…`) from List library.',
    },
  ],
  library: [
    {
      name: 'channel',
      in: 'query',
      type: 'string',
      required: false,
      description: '`voice` or `chat`: only the entries the builder offers on that agent type. Leave it out for all.',
    },
  ],
  libraryEntry: [
    { name: 'library_id', in: 'path', type: 'string', required: true, description: '`LSO-<n>`, from List library.' },
  ],
  testRun: [
    {
      name: 'agent_type',
      in: 'body',
      type: 'string',
      required: true,
      description: '`voice` when `run_id` is a call, `chat` when it is a chat run.',
    },
    {
      name: 'run_id',
      in: 'body',
      type: 'string',
      required: true,
      description:
        "A call's `call_id` from List calls, or a chat run's id from the agent's traces. Calls are kept 30 days.",
    },
    {
      name: 'output_id',
      in: 'body',
      type: 'string',
      required: false,
      description: 'A saved structured output, or a library id. Send this or `structured_output`.',
    },
    {
      name: 'structured_output',
      in: 'body',
      type: 'object',
      required: false,
      description:
        'An unsaved definition to try: `schema_type` (required), `input_type`, `schema_config`, `advanced_settings`, as in Create. Send this or `output_id`.',
    },
  ],
};
