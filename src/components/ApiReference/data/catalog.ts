import type { ReactNode } from 'react';
import type { ApiParam, ApiReferenceEndpoint, CatalogEndpoint, CatalogFamily, CatalogSection } from '../types';
import { CALL_DATA_API_PARAMS } from './callDataApiParams';
import { CALL_DATA_API_GROUP_LABELS, buildCallDataApiEndpoints, type CallDataApiEndpoint } from './callDataApiSnippets';
import { CAMPAIGN_API_PARAMS } from './campaignApiParams';
import { CAMPAIGN_API_GROUP_LABELS, buildCampaignApiEndpoints } from './campaignApiSnippets';
import { KNOWLEDGE_BASE_API_PARAMS } from './knowledgeBaseApiParams';
import { buildKnowledgeBaseApiEndpoints } from './knowledgeBaseApiSnippets';
import { LLM_PROVIDER_API_PARAMS } from './llmProviderApiParams';
import { LLM_PROVIDER_API_GROUP_LABELS, buildLlmProviderApiEndpoints } from './llmProviderApiSnippets';
import {
  callNote,
  campaignNote,
  knowledgeBaseNote,
  llmProviderNote,
  phoneNumberNote,
  sipTrunkNote,
  structuredOutputNote,
  toolNote,
  voiceAgentNote,
  voiceProviderNote,
} from './notes';
import { PHONE_NUMBER_API_PARAMS } from './phoneNumberApiParams';
import { buildPhoneNumberApiEndpoints } from './phoneNumberApiSnippets';
import { SIP_TRUNK_API_PARAMS } from './sipTrunkApiParams';
import { buildSipTrunkApiEndpoints } from './sipTrunkApiSnippets';
import { STRUCTURED_OUTPUT_API_PARAMS } from './structuredOutputApiParams';
import { buildStructuredOutputApiEndpoints } from './structuredOutputApiSnippets';
import { toolApiParams } from './toolApiParams';
import { TOOL_API_GROUP_LABELS, buildToolApiEndpoints } from './toolApiSnippets';
import { VOICE_AGENT_API_PARAMS } from './voiceAgentApiParams';
import { VOICE_AGENT_API_GROUP_LABELS, buildVoiceAgentApiEndpoints } from './voiceAgentApiSnippets';
import { VOICE_PROVIDER_API_PARAMS } from './voiceProviderApiParams';
import { VOICE_PROVIDER_API_GROUP_LABELS, buildVoiceProviderApiEndpoints } from './voiceProviderApiSnippets';

/** The hosts as the guides write them. */
const baseUrl = 'https://<your-dronahq-host>';
const appUrl = 'https://<your-dronahq-app-host>';

const API_GUIDES = '/agents/voice-agent/api';
const DEVELOPER_GUIDES = '/agents/developer';

interface Details<E> {
  keyScope: (endpoint: E) => string | null;
  guide: (endpoint: E) => string;
  params: (endpoint: E, exampleId?: string) => ApiParam[] | undefined;
  note: (endpoint: E, exampleId?: string) => ReactNode;
  footnote?: string;
}

/** Endpoints in the order given, a section for each run of the same group. */
function toSections<E extends ApiReferenceEndpoint>(
  family: string,
  endpoints: E[],
  section: (endpoint: E & {}) => { id: string; label: string },
  details: Details<E>
): CatalogSection[] {
  const sections: CatalogSection[] = [];
  endpoints.forEach(endpoint => {
    const { id, label } = section(endpoint);
    const sectionKey = `${family}/${id}`;
    const item: CatalogEndpoint = {
      ...endpoint,
      key: `${family}/${endpoint.id}`,
      sectionKey,
      keyScope: details.keyScope(endpoint),
      guide: details.guide(endpoint),
      footnote: details.footnote,
      params: exampleId => details.params(endpoint, exampleId) ?? [],
      note: exampleId => details.note(endpoint, exampleId),
    };
    const last = sections[sections.length - 1];
    if (last?.key === sectionKey) last.endpoints.push(item);
    else sections.push({ key: sectionKey, label, endpoints: [item] });
  });
  return sections;
}

const byGroup =
  <G extends string>(labels: Record<G, string>) =>
  (endpoint: { group: G }) => ({ id: endpoint.group, label: labels[endpoint.group] });

function callGuide(endpoint: CallDataApiEndpoint): string {
  if (endpoint.id === 'web-call-link') return `${API_GUIDES}/web-call-links/`;
  if (endpoint.group === 'live') return `${API_GUIDES}/live-control/`;
  if (endpoint.group === 'dispatch') return `${API_GUIDES}/dispatch/`;
  return `${API_GUIDES}/calls/`;
}

const callEndpoints = buildCallDataApiEndpoints({ baseUrl, appUrl });

/** The calls API's one campaign route is listed under Campaigns. */
const attempts = toSections(
  'campaigns',
  callEndpoints.filter(e => e.group === 'campaign'),
  () => ({ id: 'campaign', label: CAMPAIGN_API_GROUP_LABELS.campaign }),
  {
    keyScope: () => 'Campaigns',
    guide: () => `${API_GUIDES}/campaigns/`,
    params: e => CALL_DATA_API_PARAMS[e.id],
    note: callNote,
    footnote: 'Call data is kept for 30 days.',
  }
).flatMap(section => section.endpoints);

const campaignSections = toSections(
  'campaigns',
  buildCampaignApiEndpoints({ baseUrl, origin: 'list' }),
  byGroup(CAMPAIGN_API_GROUP_LABELS),
  {
    keyScope: () => 'Campaigns',
    guide: () => `${API_GUIDES}/campaigns/`,
    params: e => CAMPAIGN_API_PARAMS[e.id],
    note: campaignNote,
  }
).map(section => {
  if (section.key !== 'campaigns/campaign') return section;
  // Ahead of Call note, which takes its `call_id` from the attempts.
  const endpoints = [...section.endpoints];
  const note = endpoints.findIndex(e => e.id === 'note');
  endpoints.splice(note < 0 ? endpoints.length : note, 0, ...attempts);
  return { ...section, endpoints };
});

export const API_CATALOG: CatalogFamily[] = [
  {
    id: 'agents',
    label: 'Voice agents',
    sections: toSections('agents', buildVoiceAgentApiEndpoints({ baseUrl }), byGroup(VOICE_AGENT_API_GROUP_LABELS), {
      keyScope: () => 'Voice agents',
      guide: e => `${API_GUIDES}/${e.group === 'folders' ? 'folders' : 'voice-agents'}/`,
      params: e => VOICE_AGENT_API_PARAMS[e.id],
      note: voiceAgentNote,
    }),
  },
  {
    id: 'tools',
    label: 'Tools',
    sections: toSections('tools', buildToolApiEndpoints({ baseUrl, appUrl }), byGroup(TOOL_API_GROUP_LABELS), {
      // An agent's tools are an agent edit; the catalog and accounts are the workspace's.
      keyScope: e => (e.toolScope === 'agents' ? 'Voice agents' : 'Tools'),
      guide: () => `${API_GUIDES}/tools/`,
      params: toolApiParams,
      note: toolNote,
    }),
  },
  {
    id: 'phone-numbers',
    label: 'Phone numbers',
    sections: toSections(
      'phone-numbers',
      buildPhoneNumberApiEndpoints({ baseUrl }),
      () => ({ id: 'numbers', label: 'Manage numbers' }),
      {
        keyScope: () => 'Phone numbers',
        guide: () => `${API_GUIDES}/phone-numbers/`,
        params: e => PHONE_NUMBER_API_PARAMS[e.id],
        note: phoneNumberNote,
      }
    ),
  },
  {
    id: 'sip-trunks',
    label: 'SIP trunks',
    sections: toSections(
      'sip-trunks',
      buildSipTrunkApiEndpoints({ baseUrl }),
      () => ({ id: 'trunks', label: 'Manage SIP trunks' }),
      {
        keyScope: () => 'Phone numbers',
        guide: () => `${API_GUIDES}/sip-trunks/`,
        params: e => SIP_TRUNK_API_PARAMS[e.id],
        note: sipTrunkNote,
      }
    ),
  },
  {
    id: 'voice-providers',
    label: 'Voice providers',
    sections: toSections(
      'voice-providers',
      buildVoiceProviderApiEndpoints({ baseUrl }),
      byGroup(VOICE_PROVIDER_API_GROUP_LABELS),
      {
        keyScope: () => 'Voice providers',
        guide: () => `${API_GUIDES}/voice-providers/`,
        params: e => VOICE_PROVIDER_API_PARAMS[e.id],
        note: voiceProviderNote,
      }
    ),
  },
  {
    id: 'llm-providers',
    label: 'LLM providers',
    sections: toSections(
      'llm-providers',
      buildLlmProviderApiEndpoints({ baseUrl }),
      byGroup(LLM_PROVIDER_API_GROUP_LABELS),
      {
        keyScope: () => 'LLM providers',
        guide: () => `${API_GUIDES}/llm-providers/`,
        params: e => LLM_PROVIDER_API_PARAMS[e.id],
        note: llmProviderNote,
      }
    ),
  },
  {
    id: 'knowledge-bases',
    label: 'Knowledge bases',
    sections: toSections(
      'knowledge-bases',
      buildKnowledgeBaseApiEndpoints({ baseUrl }),
      byGroup({ knowledgeBases: 'Manage knowledge bases', sources: 'Sources' }),
      {
        keyScope: () => 'Knowledge bases',
        guide: () => `${DEVELOPER_GUIDES}/knowledge-bases/`,
        params: e => KNOWLEDGE_BASE_API_PARAMS[e.id],
        note: knowledgeBaseNote,
      }
    ),
  },
  {
    id: 'structured-outputs',
    label: 'Structured outputs',
    sections: toSections(
      'structured-outputs',
      buildStructuredOutputApiEndpoints({ baseUrl }),
      byGroup({ structuredOutputs: 'Manage structured outputs', library: 'Library' }),
      {
        keyScope: () => 'Structured outputs',
        guide: () => `${DEVELOPER_GUIDES}/structured-outputs/`,
        params: e => STRUCTURED_OUTPUT_API_PARAMS[e.id],
        note: structuredOutputNote,
      }
    ),
  },
  {
    id: 'calls',
    label: 'Calls',
    sections: toSections(
      'calls',
      callEndpoints.filter(e => e.group !== 'campaign'),
      byGroup(CALL_DATA_API_GROUP_LABELS),
      {
        keyScope: e => (e.scope === 'live' ? null : 'Calls'),
        guide: callGuide,
        params: e => CALL_DATA_API_PARAMS[e.id],
        note: callNote,
        footnote: 'Call data is kept for 30 days.',
      }
    ),
  },
  { id: 'campaigns', label: 'Campaigns', sections: campaignSections },
];

export const ALL_ENDPOINTS: CatalogEndpoint[] = API_CATALOG.flatMap(family =>
  family.sections.flatMap(section => section.endpoints)
);
