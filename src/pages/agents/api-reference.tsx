import React from 'react';
import { HtmlClassNameProvider } from '@docusaurus/theme-common';
import Layout from '@theme/Layout';
import ApiReference from '@site/src/components/ApiReference';

export default function ApiReferencePage(): JSX.Element {
  return (
    <HtmlClassNameProvider className="api-reference-page">
      <Layout
        title="API Reference"
        description="Every DronaHQ Agents API endpoint in one place, with cURL examples, payloads, responses and parameters."
        noFooter
      >
        <ApiReference />
      </Layout>
    </HtmlClassNameProvider>
  );
}
