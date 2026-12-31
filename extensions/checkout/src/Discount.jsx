import "@shopify/ui-extensions/preact";
import { render } from "preact";
import {
  useApplyDiscountCodeChange,
  useDiscountCodes,
} from "@shopify/ui-extensions/checkout/preact";
import { useCallback, useEffect, useState } from "preact/hooks";

export default async () => {
  render(<Extension />, document.body);
};

function Extension() {
  const appliedDiscounts = useDiscountCodes();
  const discountCodeChange = useApplyDiscountCodeChange();
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState("");
  const [codeErrors, setCodeErrors] = useState({
    status: "critical",
    title: "Error",
    message: "Error",
  });
  const AllDiscounts = [
    {
      title: "NEW10",
      name: "NEW10",
      description:
        "10% OFF. First-time users only. Not stackable with other offers.",
      more: "",
    },
    {
      title: "EXTRA5",
      name: "EXTRA5",
      description:
        "Get an extra 5% off. Stackable with product discounts only.",
      more: "",
    },
  ];
  const appliedDiscountCodes = appliedDiscounts.map(
    (discount) => discount.code,
  );
  const unusedDiscounts = AllDiscounts.filter(
    (discount) => !appliedDiscountCodes.includes(discount.name),
  );
  const applyDiscount = useCallback(
    async (code) => {
      setLoading(code);
      const preApplied = appliedDiscounts.some(
        (discount) => discount.code === code,
      );
      if (preApplied === false) {
        const AppliedChange = await discountCodeChange({
          type: "addDiscountCode",
          code: code,
        });
        if (AppliedChange.type === "success") {
          setError(false);
          setLoading("");
        } else {
          setError(true);
          setCodeErrors((prev) => {
            return {
              ...prev,
              status: "critical",
              title: AppliedChange.type,
              message: AppliedChange.message.replace(/Error: /, ""),
            };
          });
          setLoading("");
        }
        // console.log("AppliedChange", AppliedChange);
      } else if (preApplied === true) {
        var lastCode = appliedDiscounts[0].code;
        const removeCode = await discountCodeChange({
          type: "removeDiscountCode",
          code: lastCode,
        });
        if (removeCode.type === "success") {
          const AppliedChange = await discountCodeChange({
            type: "addDiscountCode",
            code: code,
          });
          if (AppliedChange.status === "success") {
            setError(false);
            setLoading("");
          } else {
            setError(true);
            setCodeErrors((prev) => {
              return {
                ...prev,
                status: "critical",
                title: AppliedChange.type,
                message: AppliedChange.message.replace(/Error: /, ""),
              };
            });
            setLoading("");
          }
          // console.log("AppliedChange", AppliedChange);
        } else {
          // console.log("DiscountCodeChange", removeCode);
          setError(true);
          setCodeErrors((prev) => {
            return {
              ...prev,
              status: "critical",
              title: removeCode.type,
              message: removeCode.message.replace(/Error: /, ""),
            };
          });
          setLoading("");
        }
      }
    },
    [discountCodeChange, appliedDiscounts, setError, setCodeErrors, setLoading],
  );

  const closePopup = useCallback(() => {
    setError(false);
  }, [setError]);

  useEffect(() => {
    if (error === true) {
      setTimeout(() => {
        setError(false);
      }, 2000);
    }
  }, [error]);

  return (
    <s-stack direction="block" gap="base">
      {error === true ? (
        <s-box>
          <s-banner
            tone={codeErrors?.status}
            onDismiss={(e) => {
              closePopup();
            }}
          >
            {codeErrors.message}
          </s-banner>
        </s-box>
      ) : null}
      {unusedDiscounts.map((discount) => {
        return (
          <s-box
            key={discount.title}
            border="base"
            borderRadius="base"
            borderWidth="base"
            padding="base"
          >
            <s-grid
              gridTemplateColumns="auto 1fr auto"
              alignItems="center"
              gap="base"
            >
              <s-box>
                <s-icon size="large" type="gift-card" />
              </s-box>
              <s-box>
                <s-stack direction="block">
                  <s-text color="base" type="strong">
                    {discount.name}
                  </s-text>
                  {discount.description !== "" ? (
                    <s-text color="subdued">{discount.description}</s-text>
                  ) : null}
                  {discount.more !== "" ? (
                    <s-text color="subdued">{discount.more}</s-text>
                  ) : null}
                </s-stack>
              </s-box>
              <s-box>
                {loading === discount?.name ? (
                  <s-spinner></s-spinner>
                ) : (
                  <s-link
                    onClick={(e) => {
                      applyDiscount(discount?.name);
                    }}
                  >
                    Apply
                  </s-link>
                )}
              </s-box>
            </s-grid>
          </s-box>
        );
      })}
    </s-stack>
  );
}
