import React from 'react';

// Props, all bool
type ProductBadgeProps = {
  ce: boolean;
  free: boolean;
  standard: boolean;
  pro: boolean;
  ee: boolean;
  self: boolean;
};

// Create labels based on props, we're adding a comma between each product
function createLabels(props: ProductBadgeProps) {
  const labels: any[] = [];
  if (props.ce) {
    labels.push(
      <span key="ce">
        Community Edition
      </span>
    );
  }
  if (props.free) {
    labels.push(
      <span key="free">
        Cloud Free
      </span>
    );
  }
  if (props.standard) {
    labels.push(
      <span key="standard">
        Cloud Standard
      </span>
    );
  }
  if (props.pro) {
    labels.push(
      <span key="pro">
        Cloud Professional
      </span>
    );
  }
  if (props.ee) {
    labels.push(
      <span key="ee">
        Cloud Enterprise
      </span>
    );
  }
  if (props.self) {
    labels.push(
      <span key="self">
        Self-Hosted Enterprise
      </span>
    );
  }
  return labels.map((label, index) => {
    if (index === labels.length - 1) {
      return label;
    }
    return [label, ', '];
  });
}

const ProductBadge = (props: ProductBadgeProps) => (
  <div className="badge badge--primary heading-badge">Available on: {createLabels(props)}</div>
);

export default ProductBadge;
