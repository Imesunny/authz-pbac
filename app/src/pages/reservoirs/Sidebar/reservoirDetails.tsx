import UserSelectors from "@/redux/user/selectors";
import Fields from "@/utilities/fields/field";
import moment from "moment";
import { getTranslation } from "@/translation/i18n";
import EditableReservoirField from "./editableReservoirField";
import { numberValidator, reservoirType } from "../../farm/CreateFarm/const";
import { User } from "@/pages/userManagement/types";
import ReservoirSelectors from "@/redux/reservoir/reservoirSelectors";
import { useAppSelector } from "@/hooks/redux";

const ReservoirDetails = () => {
  const selectedReservoir = useAppSelector(
    ReservoirSelectors.SelectSelectedReservoir
  );
  const users = useAppSelector(UserSelectors.selectUsers);

  const getSelectedUser = (userId: string) => {
    let selectedUserName = "";
    users.forEach((user: User) => {
      if (user.userId === userId)
        selectedUserName = `${user.firstName} ${user.lastName}`;
    });

    return selectedUserName;
  };

  const fileds = [
    {
      label: `${getTranslation("global.name")}`,
      value: (
        <EditableReservoirField
          fieldName="name"
          value={selectedReservoir?.name}
          placeholder={getTranslation(
            "reservoir.sideBar.reservoirDetails.namePlaceholder"
          )}
        >
          {selectedReservoir?.name}
        </EditableReservoirField>
      ),
    },
    {
      label: `${getTranslation("reservoir.reservoirCapacity")}`,
      value: (
        <EditableReservoirField
          fieldName="reservoirCapacity"
          value={selectedReservoir?.reservoirCapacity}
          placeholder={getTranslation(
            "reservoir.sideBar.reservoirDetails.reservoirCapacityPlaceholder"
          )}
          isParseField={true}
          customValidator={numberValidator}
        >
          <div style={{ display: "flex", gap: "10px" }}>
            <div>{selectedReservoir?.reservoirCapacity}</div>
            <div>{getTranslation("global.litre")}</div>
          </div>
        </EditableReservoirField>
      ),
    },
    {
      label: `${getTranslation("farm.createFarm.reservoir.type")}`,
      value: (
        <EditableReservoirField
          fieldName="type"
          value={selectedReservoir?.type}
          placeholder={getTranslation(
            "farm.createFarm.reservoir.typePlaceholder"
          )}
          udf={{
            options: reservoirType,
            onlyFromLov: true,
            listOfValues: reservoirType,
          }}
          type="string"
        >
          {selectedReservoir?.type || "-"}
        </EditableReservoirField>
      ),
    },
    {
      label: `${getTranslation("global.createdBy")}`,
      value: <span>{getSelectedUser(selectedReservoir?.createdBy)}</span>,
    },
    {
      label: `${getTranslation("global.createdDate")}`,
      value: (
        <span>
          {selectedReservoir?.createdDate
            ? moment(new Date(selectedReservoir.createdDate)).format(
                "DD-MM-YYYY"
              )
            : "-"}
        </span>
      ),
    },
    {
      label: `${getTranslation("global.updatedBy")}`,
      value: <span>{getSelectedUser(selectedReservoir?.updatedBy)}</span>,
    },
    {
      label: `${getTranslation("global.updatedDate")}`,
      value: (
        <span>
          {selectedReservoir?.updatedDate
            ? moment(new Date(selectedReservoir.updatedDate)).format(
                "DD-MM-YYYY"
              )
            : "-"}
        </span>
      ),
    },
  ];

  return (
    <>
      <Fields info={fileds} />
    </>
  );
};

export default ReservoirDetails;
