import type { ReactNode } from 'react';

/** One row of an endpoint's parameter table. Text in backticks renders as code. */
export interface ApiParam {
  name: string;
  in: 'path' | 'query' | 'header' | 'body' | 'form';
  type: string;
  required: boolean;
  description: string;
}

/** A worked example of an endpoint whose body depends on a choice, such as the kind of tool to add. */
export interface ApiReferenceExample {
  id: string;
  label: string;
  curl: string;
  requestJson: string;
  responseJson: string;
  responseLabel?: string;
}

export interface ApiReferenceEndpoint {
  id: string;
  label: string;
  method: string;
  path: string;
  summary: string;
  curl: string;
  requestJson: string;
  requestLabel: string;
  responseJson: string;
  responseLabel: string;
  examples?: ApiReferenceExample[];
  examplesLabel?: string;
}

/** An endpoint as the page shows it. */
export interface CatalogEndpoint extends ApiReferenceEndpoint {
  /** Its place in the URL: `#agents/create`. */
  key: string;
  sectionKey: string;
  /** The API key scope it needs; none on live call control, which takes no key. */
  keyScope: string | null;
  footnote?: string;
  /** The endpoint's written guide. */
  guide: string;
  params: (exampleId?: string) => ApiParam[];
  /** What to replace in the request before sending it. */
  note: (exampleId?: string) => ReactNode;
}

export interface CatalogSection {
  key: string;
  label: string;
  endpoints: CatalogEndpoint[];
}

export interface CatalogFamily {
  id: string;
  label: string;
  sections: CatalogSection[];
}
