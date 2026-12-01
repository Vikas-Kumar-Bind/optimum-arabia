import "@shopify/ui-extensions/preact";
import { render } from "preact";

export default async () => {
  render(<Extension />, document.body);
};

function Extension() {
  return (
    <s-banner
      heading="Note: All payments are made in AED across all markets."
      status="info"
    />
  );
}
