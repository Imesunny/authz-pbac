import { CURRENCY_SYMBOL } from "@/config/consts";
import { Lifecycle } from "@/pages/polyhouse/types";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { useEffect, useState } from "react";

interface LifeCycleCostDetailsProps {
  details: Lifecycle;
}

const LifeCycleCostDetails: React.FC<LifeCycleCostDetailsProps> = ({
  details,
}) => {
  const [totalCost, setTotalCost] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    if (details && details.batches.length > 0) {
      let price = 0;

      details.batches.forEach((batch) => {
        price = price + batch.pricePerUnit * batch.qty;
      });

      setTotalCost(price);
      setTotalRevenue(price - details.usedInventoryPrice);
    }
  }, [details]);

  return (
    <Fields
      className="stage_details_container"
      info={[
        {
          label: getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.expectedInventory"
          ),
          value: details.expectedInventory,
        },
        {
          label: getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.expectedInventoryPrice"
          ),
          value: `${CURRENCY_SYMBOL} ${details.expectedInventoryPrice?.toFixed(
            2
          )}`,
        },
        {
          label: getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.usedInventory"
          ),
          value: details.usedInventory,
        },
        {
          label: getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.usedInventoryPrice"
          ),
          value: `${CURRENCY_SYMBOL} ${details.usedInventoryPrice?.toFixed(2)}`,
        },
        {
          label: getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.totalCost"
          ),
          value: `${CURRENCY_SYMBOL} ${totalCost?.toFixed(2)}`,
        },
        {
          label: getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.totalRevenue"
          ),
          value: (
            <span style={{ color: totalRevenue > 0 ? "green" : "red" }}>
              {CURRENCY_SYMBOL} {totalRevenue?.toFixed(2)}
            </span>
          ),
        },
      ]}
    />
  );
};

export default LifeCycleCostDetails;
