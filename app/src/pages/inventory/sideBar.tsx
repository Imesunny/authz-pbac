import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import { useForm } from "@/components/common/form";
import SideBar from "@/components/ui/sidebar";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { removeByActionType } from "@/redux/error/errorAction";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import InventoryActions from "@/redux/inventory/actions";
import InventorySelectors from "@/redux/inventory/selectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { CloseOutlined, DeleteOutlined } from "@ant-design/icons";
import { Divider, Dropdown, Flex, Popconfirm, theme } from "antd";
import { useEffect, useState } from "react";
import { BsThreeDots } from "react-icons/bs";
import InventoryDetails from "./inventoryDetails";
import UploadInvoice from "./uploadInvoice";
// import UploadInvoice from "./uploadInvoice";

const { useToken } = theme;
const selectError = makeSelectErrorModel();

const InventorySidebar = () => {
  const dispatch = useAppDispatch();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const deleteLoading = useAppSelector((state) =>
    requestingSelector(state, [InventoryActions.DELETE_INVENTORY])
  );
  const errorDeletingInventory = useAppSelector((state) =>
    selectError(state, InventoryActions.DELETE_INVENTORY_FINISHED)
  );
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const { token } = useToken();
  const [form] = useForm();
  const contentStyle: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
    display: "flex",
    flexDirection: "column",
    padding: "8px",
    gap: "10px",
  };
  const selectedInventory = useAppSelector(
    InventorySelectors.selectSelectedInventory
  );
  const deleteInventory = () => {
    dispatch(InventoryActions.deleteInventory(selectedInventory?.inventoryId));
    setIsMenuOpen(false);
  };

  const closeSidebar = () => {
    if (errorDeletingInventory)
      dispatch(removeByActionType(InventoryActions.DELETE_INVENTORY_FINISHED));
    dispatch(InventoryActions.unselectInventory());

    dispatch(
      removeByActionType(InventoryActions.DELETE_INVENTORY_INVOICE_FINISHED)
    );
    dispatch(
      removeByActionType(InventoryActions.VIEW_INVENTORY_INVOICE_FINISHED)
    );
    dispatch(
      removeByActionType(InventoryActions.UPLOAD_INVENTORY_INVOICE_FINISHED)
    );
  };

  useEffect(() => {
    if (!deleteLoading && !errorDeletingInventory) {
      setIsMenuOpen(false);
    }
  }, [deleteLoading]);

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(InventoryActions.unselectInventory());
    }
  }, [selectedFarmId]);

  return (
    <SideBar
      isResponsive
      isOpen={!!selectedInventory}
      style={{ overflow: "auto", maxHeight: `${window.innerHeight - 80}px` }}
    >
      <div
        style={{
          padding: "20px 20px",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            textAlign: "center",
          }}
        >
          <h5 style={{ fontSize: "130%" }}>
            <strong> {selectedInventory?.name}</strong>
          </h5>
          <Flex gap={20}>
            <Dropdown
              trigger={["click"]}
              open={isMenuOpen}
              onOpenChange={setIsMenuOpen}
              dropdownRender={() => (
                <div style={contentStyle}>
                  <Popconfirm
                    title={getTranslation("global.areYouSure")}
                    okText={getTranslation("global.yes")}
                    cancelText={getTranslation("global.cancel")}
                    onCancel={() => setIsMenuOpen(false)}
                    onConfirm={deleteInventory}
                  >
                    <Button
                      icon={<DeleteOutlined />}
                      type="primary"
                      label={getTranslation("global.delete")}
                      loading={deleteLoading}
                      style={{
                        padding: "0px 15px",
                        display: "flex",
                        justifyContent: "flex-start",
                      }}
                      danger
                      iconPosition="start"
                    />
                  </Popconfirm>
                </div>
              )}
            >
              <BsThreeDots
                data-testid="inventory-sidebar-three-dots"
                style={{
                  cursor: "pointer",
                  padding: "5px 5px",
                  fontSize: "30px",
                }}
              />
            </Dropdown>
            <CloseOutlined
              data-testid="inventory-sidebar-close"
              style={{ cursor: "pointer", padding: "5px 5px" }}
              onClick={closeSidebar}
            />
          </Flex>
        </div>
        <Divider />
        {errorDeletingInventory && (
          <FullAlertError error={errorDeletingInventory} />
        )}
        <InventoryDetails form={form} />
        <Divider />
        <UploadInvoice />
      </div>
    </SideBar>
  );
};

export default InventorySidebar;
