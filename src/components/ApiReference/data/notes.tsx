import React, { type ReactNode } from 'react';
import { CAMPAIGN_UUID_PLACEHOLDER, SERIES_UUID_PLACEHOLDER, type CampaignApiEndpoint } from './campaignApiSnippets';
import {
  AGENT_UUID_PLACEHOLDER as CALL_AGENT_PLACEHOLDER,
  CALL_ID_PLACEHOLDER,
  DISPATCH_ID_PLACEHOLDER,
  type CallDataApiEndpoint,
} from './callDataApiSnippets';
import { KB_NAME_PLACEHOLDER, type KnowledgeBaseApiEndpoint } from './knowledgeBaseApiSnippets';
import {
  PROVIDER_PLACEHOLDER as LLM_PROVIDER_PLACEHOLDER,
  type LlmProviderApiEndpoint,
} from './llmProviderApiSnippets';
import { PHONE_UUID_PLACEHOLDER, type PhoneNumberApiEndpoint } from './phoneNumberApiSnippets';
import { SIP_TRUNK_UUID_PLACEHOLDER, type SipTrunkApiEndpoint } from './sipTrunkApiSnippets';
import {
  LIBRARY_ID_PLACEHOLDER,
  OUTPUT_ID_PLACEHOLDER,
  type StructuredOutputApiEndpoint,
} from './structuredOutputApiSnippets';
import {
  ACCOUNT_ID_PLACEHOLDER,
  ACTION_KEY_PLACEHOLDER,
  ACTION_TO_ADD_PLACEHOLDER,
  ACTION_TO_REMOVE_PLACEHOLDER,
  CALLED_AGENT_PLACEHOLDER,
  CLIENT_ID_PLACEHOLDER,
  CLIENT_SECRET_PLACEHOLDER,
  EXAMPLE_KIND,
  EXAMPLE_SLUG,
  IDEMPOTENCY_KEY_PLACEHOLDER,
  ITEM_ID_PLACEHOLDER,
  KIND_PLACEHOLDER,
  MCP_ID_PLACEHOLDER,
  NEXT_CURSOR_PLACEHOLDER,
  SERVER_ID_PLACEHOLDER,
  TOOLKIT_API_KEY_PLACEHOLDER,
  TOOL_ID_PLACEHOLDER,
  type ToolApiEndpoint,
} from './toolApiSnippets';
import {
  AGENT_UUID_PLACEHOLDER,
  FOLDER_UUID_PLACEHOLDER,
  VERSION_UUID_PLACEHOLDER,
  type VoiceAgentApiEndpoint,
} from './voiceAgentApiSnippets';
import { PROVIDER_PLACEHOLDER, type VoiceProviderApiEndpoint } from './voiceProviderApiSnippets';

/** What the reader has to replace in each request before it can be sent. */

const code = (text: string) => <code>{text}</code>;

export function campaignNote(endpoint: CampaignApiEndpoint): ReactNode {
  if (endpoint.campaignInBody === true) {
    return (
      <>
        Replace {code(CAMPAIGN_UUID_PLACEHOLDER)} with the ID of the campaign to copy. It must be completed, stopped or
        failed.
      </>
    );
  }
  if (endpoint.scoped) {
    return <>Replace {code(CAMPAIGN_UUID_PLACEHOLDER)} with the ID of the campaign you want to act on.</>;
  }
  if (endpoint.seriesScoped) {
    return <>Replace {code(SERIES_UUID_PLACEHOLDER)} with the ID of the recurring campaign you want to act on.</>;
  }
  return null;
}

export function knowledgeBaseNote(endpoint: KnowledgeBaseApiEndpoint): ReactNode {
  if (!endpoint.placeholders.includes(KB_NAME_PLACEHOLDER)) return null;
  const source = endpoint.placeholders.find(p => p !== KB_NAME_PLACEHOLDER);
  return (
    <>
      Replace {code(KB_NAME_PLACEHOLDER)} with a {code('name')} from the List knowledge bases response
      {source && (
        <>
          , and {code(source)} with a source's {code('name')} from List sources
        </>
      )}
      .
    </>
  );
}

export const llmProviderNote = (endpoint: LlmProviderApiEndpoint): ReactNode =>
  endpoint.llmProviderScoped && (
    <>
      Replace {code(LLM_PROVIDER_PLACEHOLDER)} with a {code('provider')} from the List LLM providers response, e.g.{' '}
      {code('openai')}.
    </>
  );

export const voiceProviderNote = (endpoint: VoiceProviderApiEndpoint): ReactNode =>
  endpoint.providerScoped && (
    <>
      Replace {code(PROVIDER_PLACEHOLDER)} with a {code('provider')} from the List voice providers response, e.g.{' '}
      {code('elevenlabs')}.
    </>
  );

export const phoneNumberNote = (endpoint: PhoneNumberApiEndpoint): ReactNode =>
  endpoint.scoped && (
    <>
      Replace {code(PHONE_UUID_PLACEHOLDER)} with a {code('phone_uuid')} from the List numbers response.
    </>
  );

export const sipTrunkNote = (endpoint: SipTrunkApiEndpoint): ReactNode =>
  endpoint.scoped && (
    <>
      Replace {code(SIP_TRUNK_UUID_PLACEHOLDER)} with a {code('sip_trunk_uuid')} from the List SIP trunks response.
    </>
  );

export function structuredOutputNote(endpoint: StructuredOutputApiEndpoint): ReactNode {
  if (endpoint.id === 'testRun') {
    return (
      <>
        Replace {code(CALL_ID_PLACEHOLDER)} with a {code('call_id')} from List calls (or, with {code('agent_type')}{' '}
        {code('chat')}, a chat run's id), and {code(OUTPUT_ID_PLACEHOLDER)} with an {code('output_id')} from the List
        structured outputs response.
      </>
    );
  }
  if (endpoint.placeholders.includes(LIBRARY_ID_PLACEHOLDER)) {
    return (
      <>
        Replace {code(LIBRARY_ID_PLACEHOLDER)} with an {code('output_id')} from the List library response.
      </>
    );
  }
  if (!endpoint.placeholders.includes(OUTPUT_ID_PLACEHOLDER)) return null;
  return (
    <>
      Replace {code(OUTPUT_ID_PLACEHOLDER)} with an {code('output_id')} from the List structured outputs response.
    </>
  );
}

export function callNote(endpoint: CallDataApiEndpoint): ReactNode {
  switch (endpoint.scope) {
    case 'agent':
      return (
        <>
          Replace {code(CALL_AGENT_PLACEHOLDER)} with the agent's {code('agent_uuid')}, from List agents.
        </>
      );
    case 'dispatch':
      return (
        <>
          Replace {code(DISPATCH_ID_PLACEHOLDER)} with the {code('dispatch_id')} the Dispatch calls response returned.
        </>
      );
    case 'live':
      return (
        <>
          Replace {code(CALL_ID_PLACEHOLDER)} with the {code('call_id')} of a live call, from Dispatch status. No API
          key here: the {code('call_id')} is the credential, so keep it private.
        </>
      );
    case 'call':
      return (
        <>
          Replace {code(CALL_ID_PLACEHOLDER)} with a {code('call_id')} from the List calls response, or from a
          campaign's attempts.
        </>
      );
    case 'campaign':
      return <>Replace {code(CAMPAIGN_UUID_PLACEHOLDER)} with the campaign's ID, from the List or Create response.</>;
    default:
      return null;
  }
}

export function voiceAgentNote(endpoint: VoiceAgentApiEndpoint): ReactNode {
  const other = endpoint.path.includes(VERSION_UUID_PLACEHOLDER) ? (
    <>
      Replace {code(VERSION_UUID_PLACEHOLDER)} with a {code('version_uuid')} from List versions.
    </>
  ) : endpoint.path.includes(FOLDER_UUID_PLACEHOLDER) ? (
    <>
      Replace {code(FOLDER_UUID_PLACEHOLDER)} with a {code('folder_uuid')} from List folders.
    </>
  ) : null;
  if (!endpoint.agentScoped) return other;
  return (
    <>
      Replace {code(AGENT_UUID_PLACEHOLDER)} with the agent's {code('agent_uuid')}, from List agents or the Create
      response.{other && <> {other}</>}
    </>
  );
}

/** One sentence per placeholder the shown request carries. */
export function toolNote(endpoint: ToolApiEndpoint, exampleId?: string): ReactNode {
  const shown = endpoint.examples?.find(x => x.id === exampleId) ?? endpoint.examples?.[0];
  const curl = shown?.curl ?? endpoint.curl;
  const has = (placeholder: string) => curl.includes(placeholder);
  const notes: ReactNode[] = [];

  if (endpoint.agentScoped) {
    notes.push(
      <>
        Replace {code(AGENT_UUID_PLACEHOLDER)} with the agent's {code('agent_uuid')}, from List agents.
      </>
    );
  }
  if (endpoint.path.includes(TOOL_ID_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(TOOL_ID_PLACEHOLDER)} with a tool's {code('id')} from List tools.
      </>
    );
  }
  if (has(ACTION_KEY_PLACEHOLDER)) {
    notes.push(
      endpoint.method === 'DELETE' ? (
        <>
          To remove one action, replace {code(ACTION_KEY_PLACEHOLDER)} with its {code('key')} from Get tool; leave out{' '}
          {code('?action=')} to remove the whole tool.
        </>
      ) : endpoint.method === 'POST' ? (
        <>
          Replace {code(ACTION_KEY_PLACEHOLDER)} with an action's {code('key')} from Get catalog item.
        </>
      ) : (
        <>
          Replace {code(ACTION_KEY_PLACEHOLDER)} with an action's {code('key')}: one the tool has, from Get tool, or one
          this request adds.
        </>
      )
    );
  }
  if (has(ACTION_TO_ADD_PLACEHOLDER) || has(ACTION_TO_REMOVE_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(ACTION_TO_ADD_PLACEHOLDER)} with a {code('key')} from Get catalog item, and{' '}
        {code(ACTION_TO_REMOVE_PLACEHOLDER)} with one from Get tool.
      </>
    );
  }
  if (has(MCP_ID_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(MCP_ID_PLACEHOLDER)} with a DronaHQ MCP server's {code('id')} from List catalog (
        {code('dronahq_mcp')}).
      </>
    );
  }
  if (has(SERVER_ID_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(SERVER_ID_PLACEHOLDER)} with a custom MCP server's {code('id')} from List catalog (
        {code('custom_mcp')}).
      </>
    );
  }
  if (has(CALLED_AGENT_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(CALLED_AGENT_PLACEHOLDER)} with the agent to hand tasks to: its {code('id')} from List catalog (
        {code('agent')}).
      </>
    );
  }
  if (has(PHONE_UUID_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(PHONE_UUID_PLACEHOLDER)} with a number's {code('phone_uuid')} from List phone numbers.
      </>
    );
  }
  if (has(ACCOUNT_ID_PLACEHOLDER)) {
    notes.push(
      endpoint.path.includes(ACCOUNT_ID_PLACEHOLDER) ? (
        <>
          Replace {code(ACCOUNT_ID_PLACEHOLDER)} with an account's {code('id')}, from List accounts or the Connect
          account response.
        </>
      ) : endpoint.method === 'POST' ? (
        <>
          Replace {code(ACCOUNT_ID_PLACEHOLDER)} with an account's {code('id')} from List accounts, or leave out{' '}
          {code('account_id')} to use the first working one.
        </>
      ) : (
        <>
          Replace {code(ACCOUNT_ID_PLACEHOLDER)} with an account's {code('id')} from List accounts.
        </>
      )
    );
  }
  if (has(NEXT_CURSOR_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(NEXT_CURSOR_PLACEHOLDER)} with the previous page's {code('next_cursor')}; leave out{' '}
        {code('cursor')} for the first page.
      </>
    );
  }
  if (has(TOOLKIT_API_KEY_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(TOOLKIT_API_KEY_PLACEHOLDER)} with your Freshdesk API key: {code('credentials')} takes the
        scheme's {code('account_fields')} from Get catalog item.
      </>
    );
  }
  if (has(CLIENT_ID_PLACEHOLDER) || has(CLIENT_SECRET_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(CLIENT_ID_PLACEHOLDER)} and {code(CLIENT_SECRET_PLACEHOLDER)} with your OAuth app's:{' '}
        {code('auth_config')} takes the scheme's {code('app_fields')} from Get catalog item.
      </>
    );
  }
  if (has(IDEMPOTENCY_KEY_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(IDEMPOTENCY_KEY_PLACEHOLDER)} with a value you make for this one request, such as a UUID, and send
        the same value if you retry it.
      </>
    );
  }
  if (endpoint.path.includes(KIND_PLACEHOLDER)) {
    notes.push(
      <>
        Replace {code(KIND_PLACEHOLDER)} with a {code('kind')} from List tool kinds
        {endpoint.path.includes(ITEM_ID_PLACEHOLDER) ? (
          <>
            , and {code(ITEM_ID_PLACEHOLDER)} with an item's {code('id')} from List catalog. The response shows{' '}
            {code(EXAMPLE_KIND)} and {code(EXAMPLE_SLUG)}.
          </>
        ) : (
          <>. The response shows {code(EXAMPLE_KIND)}.</>
        )}
      </>
    );
  }
  if (notes.length === 0) return null;
  return notes.map((note, i) => (
    <React.Fragment key={i}>
      {i > 0 && ' '}
      {note}
    </React.Fragment>
  ));
}
