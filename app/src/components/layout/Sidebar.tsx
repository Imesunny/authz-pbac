import routePaths from "@/config/routePaths";
import { sidebarMenuData } from "@/config/sidebarMenu";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { Nursery, Zone } from "@/pages/farm/types";
import { organization as Organization } from "@/pages/organization/type";
import { Polyhouse } from "@/pages/polyhouse/types";
import FarmSelectors from "@/redux/farm/farmSelectors";
import OrganizationActions from "@/redux/organization/actions";
import OrganizationSelectors from "@/redux/organization/selectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import SessionSelectors from "@/redux/session/selectors";
import { getTranslation } from "@/translation/i18n";
import EllipsisedName from "@/utilities/ellipsisedName";
import { Images } from "@/utilities/imagesPath";
import { Menu } from "antd";
import { useEffect, useRef, useState } from "react";
import { BiArea } from "react-icons/bi";
import { BsTextareaResize } from "react-icons/bs";
import { GiGreenhouse } from "react-icons/gi";
import { GrCycle } from "react-icons/gr";
import { PiPottedPlant } from "react-icons/pi";
import { useNavigate } from "react-router-dom";

const MenuItem = ({ isHasLink, url, Icon, title }: any) => {
  const navigate = useNavigate();
  const [availableWidth, setAvailableWidth] = useState("120px"); // Default fallback
  const titleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const calculateWidth = () => {
      if (titleRef.current) {
        const parentWidth = titleRef.current.parentElement?.clientWidth || 275;
        const iconWidth = 25;
        const padding = 20;
        const calculatedWidth = parentWidth - iconWidth - padding;
        setAvailableWidth(`${calculatedWidth > 0 ? calculatedWidth : 120}px`);
      }
    };

    calculateWidth();
    window.addEventListener("resize", calculateWidth);

    return () => {
      window.removeEventListener("resize", calculateWidth);
    };
  }, []);

  const handleClick = () => {
    if (isHasLink && url) {
      navigate(url);
    }
  };

  return (
    <div
      className="menu_item"
      onClick={handleClick}
      style={{
        cursor: isHasLink ? "pointer" : "default",
      }}
    >
      <div
        style={{
          height: "25px",
          minWidth: "25px",
          width: "25px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {Icon && <Icon fontSize={20} />}
      </div>
      <p className="heading" ref={titleRef}>
        {<EllipsisedName name={title} width={availableWidth} />}
      </p>

      {/* <p className="heading one-line">{title}</p> */}
    </div>
  );
};
function Sidenav() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [openedKeys, setOpenedKeys] = useState(["farms", "polyhouses"]);
  const [selectedPolyhouseId, setSelectedPolyhouseId] = useState("");
  const [sideBarMenu, setSideBarMenu] = useState(sidebarMenuData);
  const [organization, setOrganization] = useState<Organization>();
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const selectedOrganizationsList = useAppSelector(
    OrganizationSelectors.SelectOrganization
  );

  const selectedOrganizationId = useAppSelector(
    OrganizationSelectors.SelectSelectedOrganizationId
  );

  const isRelianceAccount = useAppSelector(
    SessionSelectors.SelectIsRelianceAccount
  );
  const findMenuItem = (items: any[], key: string): any => {
    for (const item of items) {
      if (item.key === key) return item;
      if (item.children) {
        const found = findMenuItem(item.children, key);
        if (found) return found;
      }
    }
    return null;
  };

  const handleMenuClick = (url: string) => {
    if (url) {
      navigate(url);
    }
  };

  const onOpenChange = (keys: string[]) => {
    let updatedKeys = keys.includes("farms") ? keys : ["farms", ...keys];
    if (!updatedKeys.includes("polyhouses")) {
      updatedKeys = ["polyhouses", ...updatedKeys];
    }
    setOpenedKeys(updatedKeys);
  };

  const handleClick = (e: any) => {
    const menuItem = findMenuItem(sideBarMenu, e.key);
    if (menuItem) {
      handleMenuClick(menuItem?.url);
    }
  };

  const polyhouseChildren = [
    {
      title: "polyhouse.polyhouseDetails.zones.zones",
      key: "zones",
      url: routePaths.zones.replace(
        ":polyhouseId",
        selectedPolyhouse?.polyhouseId || null
      ),
      icon: BsTextareaResize,
    },
    {
      title: "polyhouse.polyhouseDetails.nurseries.nurseries",
      key: "nurseries",
      url: routePaths.nurseries.replace(
        ":polyhouseId",
        selectedPolyhouse?.polyhouseId || null
      ),
      icon: PiPottedPlant,
    },
    {
      title: "global.lifeCycles",
      key: "lifeCycles",
      url: routePaths.lifeCycle.replace(
        ":polyhouseId",
        selectedPolyhouse?.polyhouseId || null
      ),
      icon: GrCycle,
    },
  ];

  const plotChildren = [
    {
      title: "polyhouse.polyhouseDetails.zones.zones",
      key: "zones",
      url: routePaths.plotZones.replace(
        ":polyhouseId",
        selectedPolyhouse?.polyhouseId || null
      ),
      icon: BsTextareaResize,
    },
    {
      title: "global.lifeCycles",
      key: "lifeCycles",
      url: routePaths.plotLifeCycle.replace(
        ":polyhouseId",
        selectedPolyhouse?.polyhouseId || null
      ),
      icon: GrCycle,
    },
  ];

  useEffect(() => {
    if (
      selectedPolyhouse &&
      selectedPolyhouse.polyhouseId !== selectedPolyhouseId
    ) {
      setOpenedKeys((prev) => [...prev, "zones", "nurseries"]);
      setSelectedPolyhouseId(selectedPolyhouse.polyhouseId);
    }
  }, [selectedPolyhouse]);

  useEffect(() => {
    if (selectedFarm) {
      const isNDVIEnabled = selectedFarm && selectedFarm?.isNDVIEnabled;

      let updatedSideBarMenu = sidebarMenuData.map((sideBar) => {
        const isSelectedFarmIsOpen =
          selectedFarm && selectedFarm?.farmType === "OPEN";

        let fieldChildren = polyhouseChildren;

        if (isSelectedFarmIsOpen) {
          fieldChildren = plotChildren;
        }
        let updatePolyhouseChildren = fieldChildren.map((children) => {
          if (children.key === "zones") {
            return {
              ...children,
              children:
                selectedPolyhouse?.zones && selectedPolyhouse.zones.length > 0
                  ? selectedPolyhouse.zones.map((zone: Zone) => {
                      return {
                        title: zone.name,
                        key: zone.zoneId,
                        url: routePaths.plotZoneDetails
                          .replace(
                            ":polyhouseId",
                            selectedPolyhouse?.polyhouseId || null
                          )
                          .replace(":zoneId", zone.zoneId || ""),
                        icon: BsTextareaResize,
                        zoneColor: zone.color, // Add this line to pass the zone color
                      };
                    })
                  : [],
            };
          }
          return children;
        });

        if (!isSelectedFarmIsOpen) {
          updatePolyhouseChildren = updatePolyhouseChildren.map((children) => {
            if (children.key === "nurseries") {
              return {
                ...children,
                children:
                  selectedPolyhouse?.nurseries &&
                  selectedPolyhouse.nurseries.length > 0
                    ? selectedPolyhouse.nurseries.map((nursery: Nursery) => {
                        return {
                          title: nursery.name,
                          key: nursery.nurseryId,
                          url: routePaths.nurseryDetails
                            .replace(
                              ":polyhouseId",
                              selectedPolyhouse?.polyhouseId || null
                            )
                            .replace(":nurseryId", nursery.nurseryId || ""),
                          icon: PiPottedPlant,
                        };
                      })
                    : [],
              };
            }
            return children;
          });
        }

        if (sideBar.key === "farms") {
          return {
            ...sideBar,
            children: sideBar.children?.map((child) => {
              if (child.key === "polyhouses") {
                return {
                  ...child,
                  icon: isSelectedFarmIsOpen ? BiArea : GiGreenhouse,
                  title: isSelectedFarmIsOpen
                    ? getTranslation("global.plots")
                    : getTranslation("global.polyhouses"),
                  url: isSelectedFarmIsOpen
                    ? routePaths.plot
                    : routePaths.polyhouse,
                  children: selectedPolyhouse ? updatePolyhouseChildren : null,
                };
              }

              return child;
            }),
          };
        }

        return sideBar;
      });

      if (!isNDVIEnabled) {
        updatedSideBarMenu = updatedSideBarMenu.map((item) => {
          if (item.key === "farms") {
            return {
              ...item,
              children: item.children?.filter(
                (child) => child.key !== "cropHealthAndMonitoring"
              ),
            };
          }

          return item;
        });
      }

      if (!isRelianceAccount) {
        updatedSideBarMenu = updatedSideBarMenu.map((item) => {
          if (item.key === "farms") {
            return {
              ...item,
              children: item.children
                ?.filter((child) => child.key !== "irrigation")
                .filter((child) => child.key !== "soilHealth"),
            };
          }

          return item;
        });
      }

      setSideBarMenu(updatedSideBarMenu as any);
    } else {
      let updatedSideBarMenu = sidebarMenuData;
      if (!isRelianceAccount) {
        updatedSideBarMenu = sidebarMenuData.map((item) => {
          if (item.key === "farms") {
            return {
              ...item,
              children: item.children?.filter(
                (child) => child.key !== "irrigation"
              ),
            };
          }

          return item;
        });
      }

      setSideBarMenu(updatedSideBarMenu as any);
    }
  }, [selectedPolyhouse, selectedFarm]);

  const generateMenuItems = () => {
    const generateItem = (item: any) => {
      const { key, title, url, icon, zoneColor } = item;
      return (
        <Menu.Item
          key={key}
          className={location.pathname === url ? "ant-menu-item-selected" : ""}
          style={{
            backgroundColor: zoneColor || "transparent",
          }}
        >
          <MenuItem
            isHasLink={url}
            title={getTranslation(title)}
            url={url}
            Icon={icon}
            key={key}
            zoneColor={zoneColor}
          />
        </Menu.Item>
      );
    };

    const generateSubmenu = (items: any) =>
      items.map((menuItem: any) => {
        if (menuItem.children) {
          const url = menuItem?.url;
          return (
            <Menu.SubMenu
              className={
                url && location.pathname === url ? "selected_submenu" : ""
              }
              style={{
                backgroundColor: menuItem?.zoneColor || "transparent",
              }}
              title={
                <MenuItem
                  isHasLink={menuItem?.url}
                  key={menuItem.key}
                  title={getTranslation(menuItem?.title)}
                  url={menuItem?.url}
                  Icon={menuItem?.icon}
                  zoneColor={menuItem?.zoneColor}
                />
              }
              key={menuItem.key}
            >
              {generateSubmenu(menuItem.children)}
            </Menu.SubMenu>
          );
        }
        return generateItem(menuItem);
      });

    return sideBarMenu.map((menuItem) => {
      if (menuItem.children) {
        const url = menuItem?.url;
        return (
          <Menu.SubMenu
            className={
              url && location.pathname === url ? "selected_submenu" : ""
            }
            // style={{
            //   backgroundColor: location.pathname === menuItem?.url ? "red" : "",
            // }}
            title={
              <MenuItem
                isHasLink={menuItem?.url}
                key={menuItem.key}
                title={getTranslation(menuItem?.title)}
                url={menuItem?.url}
                Icon={menuItem?.icon}
              />
            }
            key={menuItem.key}
          >
            {generateSubmenu(menuItem.children)}
          </Menu.SubMenu>
        );
      }
      return generateItem(menuItem);
    });
  };

  useEffect(() => {
    const isLocation =
      location.pathname.includes("polyhouse") ||
      location.pathname.includes("plot");

    if (selectedFarm && selectedFarm?.polyhouses.length !== 1 && !isLocation) {
      dispatch(PolyhouseActions.setSelectedPolyhouse(null));
    }
  }, [location.pathname]);

  useEffect(() => {
    if (selectedOrganizationsList.length > 0) {
      const organizationObj = selectedOrganizationsList.find(
        (org: Organization) => org.organisationId === selectedOrganizationId
      );

      setOrganization(organizationObj);
    }
  }, [selectedOrganizationsList]);

  useEffect(() => {
    if (selectedOrganizationsList.length === 0) {
      dispatch(OrganizationActions.requestOrganization());
    }
  }, []);

  useEffect(() => {
    if (selectedFarm && selectedFarm?.polyhouses.length === 1) {
      const polyhouse = selectedFarm.polyhouses[0];

      if (
        !selectedPolyhouse ||
        selectedPolyhouse.polyhouseId !== polyhouse.polyhouseId
      ) {
        dispatch(PolyhouseActions.requestPolyhouse(polyhouse.polyhouseId));
      }
    } else if (selectedPolyhouse) {
      const isPolyhouseInclude =
        selectedFarm &&
        selectedFarm?.polyhouses.find(
          (polyhouse: Polyhouse) =>
            polyhouse.polyhouseId === selectedPolyhouse?.polyhouseId
        );

      if (!isPolyhouseInclude) {
        dispatch(PolyhouseActions.setSelectedPolyhouse(null));
      }
    }
  }, [selectedFarm, selectedPolyhouse]);

  useEffect(() => {
    if (selectedOrganizationsList.length > 0) {
      const organizationObj = selectedOrganizationsList.find(
        (org: Organization) => org.organisationId === selectedOrganizationId
      );

      setOrganization(organizationObj);
    }
  }, [selectedOrganizationsList]);

  useEffect(() => {
    if (selectedOrganizationsList.length === 0) {
      dispatch(OrganizationActions.requestOrganization());
    }
  }, []);

  return (
    <div className="sideBar">
      <div
        style={{
          display: "flex",
          justifyContent:
            !isRelianceAccount && organization?.partnerId
              ? "space-between"
              : "center",
          padding: "0 10px",
          alignItems: "center",
        }}
      >
        {isRelianceAccount ? (
          <div
            className="sidebar_logo"
            style={{
              width: "100%",
              height: "90px",
              margin: "10px 0",
            }}
          >
            <img
              src={Images.RELIANCE_FULL_LOGO}
              alt="Growloc"
              style={{
                width: "150px",
                height: "100%",
                filter: "brightness(0) invert(1)",
              }}
            />
          </div>
        ) : (
          <>
            <img
              src={Images.LOGO_2}
              alt="Growloc"
              style={{
                width: organization?.partnerId ? "120px" : "170px",
                margin: !organization?.partnerId ? "20px " : "0px",
              }}
            />
            {organization?.partnerId && (
              <div
                className="sidebar_logo"
                style={{
                  marginTop: "23px",
                }}
              >
                <img
                  src={`/partner/logos/${organization?.partnerId}.png`}
                  alt="partner logo"
                />
              </div>
            )}
          </>
        )}
      </div>

      <div className="sidebar_menu_container">
        <Menu
          onClick={handleClick}
          selectedKeys={[]}
          openKeys={openedKeys}
          onOpenChange={onOpenChange}
          mode="inline"
          inlineIndent={15}
        >
          {generateMenuItems()}
        </Menu>
      </div>
    </div>
  );
}

export default Sidenav;
