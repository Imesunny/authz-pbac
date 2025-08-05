import { useEffect } from "react";
import { Table, Popconfirm, Empty } from "antd";
import type { ColumnType } from "antd/es/table";
import "./style.scss";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import PreferenceSelectors from "@/redux/preferences/preferencesSelector";
import PreferenceActions from "@/redux/preferences/actions";
import Card from "@/components/ui/card";
import AddPreference from "./addPreference";
import EditablePreferenceField from "./preferenceEditableField";
import Button from "@/components/common/button";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";

const selectError = makeSelectErrorModel();

interface UnitPreference {
  id: string;
  parameterName: string;
  parameterId: string;
  defaultUnit: string;
  userPreferredUnit: string;
  organisationId: string;
  possibleConversions?: string[];
}

const UnitPreferences = () => {
  const dispatch = useAppDispatch();
  const preferences = useAppSelector(PreferenceSelectors.SelectUnitPreferences);

  useEffect(() => {
    dispatch(PreferenceActions.fetchUnitPreferences());
  }, []);

  const error = useAppSelector((state) =>
    selectError(state, PreferenceActions.REQUEST_UNIT_PREFERENCES_FINISHED)
  );

  const deleteError = useAppSelector((state) =>
    selectError(state, PreferenceActions.DELETE_UNIT_PREFERENCE_FINISHED)
  );

  const columns: ColumnType<UnitPreference>[] = [
    {
      title: "Parameter",
      dataIndex: "parameterName",
      key: "parameterName",
    },
    {
      title: "Default Unit",
      dataIndex: "defaultUnit",
      key: "defaultUnit",
    },
    {
      title: "Preferred Unit",
      dataIndex: "userPreferredUnit",
      key: "userPreferredUnit",
      render: (_, record) => {
        console.log("Rendering userPreferredUnit for record:", record);
        const preferenceOptions =
          record.possibleConversions && record.possibleConversions.length > 0
            ? record.possibleConversions.map((option) => ({
                label: option,
                value: option,
              }))
            : [];
        return (
          <EditablePreferenceField
            fieldName={`userPreferredUnit-${record.id}`}
            label="userPreferredUnit"
            value={record.userPreferredUnit}
            parameterId={record.id}
            placeholder="Enter preferred unit"
            udf={{
              options: preferenceOptions,
              onlyFromLov: true,
              listOfValues: preferenceOptions || [],
            }}
            type="string"
          >
            <span>{record.userPreferredUnit}</span>
          </EditablePreferenceField>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title={`Are you sure you want to reset ${record.parameterName} to its default unit?`}
          description={
            <div style={{ display: "flex" }}>
              <p style={{ width: "40%" }}>
                Current Unit : <strong>{record.userPreferredUnit}</strong>
              </p>
              <p>
                Default Unit : <strong>{record.defaultUnit}</strong>
              </p>
            </div>
          }
          onConfirm={() =>
            dispatch(PreferenceActions.deleteUnitPreference(record.id))
          }
          okText="Reset"
          cancelText="Cancel"
          okButtonProps={{ danger: true }}
        >
          <Button
            label="Reset to Default"
            type="link"
            danger
            data-testid={`reset-preference-${record.id}`}
          />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="unit-preferences">
      <Card title="Unit Preferences" extra={<AddPreference />}>
        {deleteError && <FullAlertError error={deleteError} />}
        {error && <FullAlertError error={error} />}
        <div>
          {preferences && preferences.length > 0 ? (
            <>
              <Table<UnitPreference>
                columns={columns}
                dataSource={
                  [...preferences] as unknown as readonly UnitPreference[]
                }
                rowKey="id"
                pagination={false}
              />
            </>
          ) : (
            <span
              style={{
                color: "gray",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
              }}
            >
              <Empty description={false} />
              <p style={{ color: "rgb(179, 180, 181)", fontSize: "14px" }}>
                No unit preferences found
              </p>
            </span>
          )}
        </div>
      </Card>
    </div>
  );
};

export default UnitPreferences;
