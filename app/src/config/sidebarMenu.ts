import { FaSellsy, FaTractor, FaUserFriends } from "react-icons/fa";
import { FaListCheck } from "react-icons/fa6";
import { GiGreenhouse, GiWateringCan, GiWaterTank } from "react-icons/gi";
import { GrFolderCycle } from "react-icons/gr";
import { HiMiniUsers } from "react-icons/hi2";
import {
  MdDashboard,
  MdDevicesOther,
  MdInventory,
  MdOutlineHealthAndSafety,
  MdOutlineRuleFolder,
} from "react-icons/md";
import { PiPlantDuotone } from "react-icons/pi";
import { TbReportSearch } from "react-icons/tb";
import routePaths from "./routePaths";

import { IoMdVideocam } from "react-icons/io";
export const sidebarMenuData = [
  {
    title: "global.farms",
    key: "farms",
    icon: FaTractor,
    url: routePaths.farm,
    children: [
      {
        title: "global.dashboard",
        key: "dashboard",
        url: "/",
        icon: MdDashboard,
      },
      {
        title: "sidebar.cropHealthAndMonitoring",
        key: "cropHealthAndMonitoring",
        // url: routePaths.cropHealth,
        icon: PiPlantDuotone,
        children: [
          {
            title: "sidebar.cropHealth",
            key: "cropHealth",
            url: routePaths.cropHealth,
            icon: MdOutlineHealthAndSafety,
          },
          {
            title: "sidebar.cropMonitoring",
            key: "cropMonitoring",
            url: routePaths.cropMonitoring,
            icon: IoMdVideocam,
          },
        ],
      },
      {
        title: "sidebar.soilHealth",
        key: "soilHealth",
        url: routePaths.soilHealth,
        icon: MdOutlineHealthAndSafety,
      },
      {
        title: "global.irrigation",
        key: "irrigation",
        url: routePaths.irrigationControl,
        icon: GiWateringCan,
      },
      {
        title: "global.polyhouses",
        key: "polyhouses",
        url: routePaths.polyhouse,
        icon: GiGreenhouse,
      },
      {
        title: "global.reservoirs",
        key: "reservoirs",
        url: routePaths.reservoirs,
        icon: GiWaterTank,
      },
      {
        title: "global.inventory",
        key: "inventory",
        url: routePaths.inventory,
        icon: MdInventory,
      },
      {
        title: "global.tasks",
        key: "tasks",
        url: routePaths.tasks,
        icon: FaListCheck,
      },
      {
        title: "global.reports",
        key: "reports",
        url: routePaths.reports,
        icon: TbReportSearch,
      },
      {
        title: "global.devices",
        key: "device",
        url: routePaths.devices,
        icon: MdDevicesOther,
        children: [
          {
            title: "global.rules",
            key: "rule",
            url: routePaths.rules,
            icon: MdOutlineRuleFolder,
          },
        ],
      },
    ],
  },
  {
    title: "global.templates",
    key: "workflow",
    url: routePaths.template,
    icon: GrFolderCycle,
  },
  {
    title: "global.users",
    key: "users",
    icon: HiMiniUsers,
    url: routePaths.userManagement,
  },
  {
    title: "sale.sales",
    key: "sales",
    icon: FaSellsy,
    url: routePaths.sales,
    children: [
      {
        title: "global.customers",
        key: "customers",
        url: routePaths.customers,
        icon: FaUserFriends,
      },
    ],
  },
  // {
  //   title: "global.notificationAndAlerts",
  //   key: "notification",
  //   icon: IoMdNotifications,
  //   url: routePaths.alertConfig,
  //   children: [
  //     {
  //       icon: AiFillNotification,
  //       title: "Alerts",
  //       key: "alerts",
  //       url: routePaths.alerts,
  //     },
  //   ],
  // },
];
