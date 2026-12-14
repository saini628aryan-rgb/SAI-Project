import React from "react";
import { Avatar, Breadcrumb, Button, ConfigProvider, Dropdown, Layout, Modal } from "antd";
import {
  DownOutlined,
  KeyOutlined,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import SAI_Logo from "./../assets/images/SAI_logo.svg";
import SideNav from "./SideNav";
import { userLogout } from "../redux/slice/authSlice";
import { clearDepartment } from "../redux/slice/departmentSlice";
import { clearEmployee } from "../redux/slice/employeeSlice";
import { clearItem } from "../redux/slice/itemSlice";
import { clearLocation } from "../redux/slice/locationSlice";
import { clearLocator } from "../redux/slice/locatorSlice";
import { clearOrganization } from "../redux/slice/organizationSlice";
import { clearUom } from "../redux/slice/uomSlice";
import { clearUser } from "../redux/slice/userSlice";
import { clearVendor } from "../redux/slice/vendorSlice";

const { Header, Content } = Layout;

const styles = `
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  background: #f3f5f8;
}

/* Header */
.app-shell .app-header {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  line-height: normal;
  padding: 0 24px 0 10px;
  background: #fff;
  border-bottom: 3px solid #f7941d; /* accent taken from the SAI logo */
}
.app-brand img { display: block; width: 200px; }
.app-shell .app-account { display: flex; align-items: center; gap: 8px; height: 44px; }

/* Body: sidebar and page scroll independently */
.app-body { display: flex; flex: 1; min-height: 0; }
.app-main { flex: 1; min-width: 0; overflow: auto; padding: 0 24px 24px; }
.app-breadcrumb { margin: 16px 0 !important; }
.app-content {
  padding: 20px;
  background: #fff;
  border: 1px solid #e3e8ef;
  border-radius: 8px;
  overflow-x: auto;
}

/* Sidebar: restyles the existing SideNav without editing it */
.app-sidenav {
  flex: none;
  display: flex;
  overflow-y: auto;
  overflow-x: hidden;
  background: #002347;
}
.app-sidenav .ant-layout-sider,
.app-sidenav .ant-menu {
  background: #002347 !important;
  border-inline-end: 0 !important;
}
.app-sidenav .ant-menu-sub { background: #001a36 !important; }
.app-sidenav .ant-menu-item,
.app-sidenav .ant-menu-item a,
.app-sidenav .ant-menu-submenu-title {
  color: #c9d6e8 !important;
  font-weight: 500;
}
.app-sidenav .ant-menu-item:hover,
.app-sidenav .ant-menu-submenu-title:hover {
  color: #fff !important;
  background: rgba(255, 255, 255, 0.08) !important;
}
.app-sidenav .ant-menu-item-selected {
  background: #0a4a8f !important;
  box-shadow: inset 3px 0 0 #f7941d;
}
.app-sidenav .ant-menu-item-selected,
.app-sidenav .ant-menu-item-selected a { color: #fff !important; }
.app-sidenav .ant-layout-sider-trigger {
  background: #001a36 !important;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

/* Keep every sidebar label readable */
.app-sidenav .ant-menu-title-content,
.app-sidenav .ant-menu-title-content *,
.app-sidenav .ant-menu-item .anticon,
.app-sidenav .ant-menu-submenu-title .anticon { color: inherit !important; }
.app-sidenav .ant-menu-submenu-arrow { color: #c9d6e8 !important; }
.app-sidenav .ant-menu:not(.ant-menu-inline-collapsed) .ant-menu-item,
.app-sidenav .ant-menu:not(.ant-menu-inline-collapsed) .ant-menu-submenu-title {
  height: auto !important;
  min-height: 35px;
  line-height: 1 !important;
  padding-top: 9px;
  padding-bottom: 9px;
  white-space: normal !important;
}
.app-sidenav .ant-menu:not(.ant-menu-inline-collapsed) .ant-menu-title-content {
  overflow: visible;
  white-space: normal;
  overflow-wrap: anywhere;
}

/* Ant Design's Header uses light text by default; force dark on the white header */
.app-shell .app-header .app-account,
.app-shell .app-header .app-account span:not(.ant-avatar):not(.ant-avatar .anticon) {
  color: #002347 !important;
  font-weight: 500;
}
.app-shell .app-header .ant-avatar { background: #0a4a8f; }
.app-shell .app-header .ant-avatar .anticon { color: #fff; }

@media (max-width: 640px) {
  .app-brand img { width: 150px; }
  .app-main { padding: 0 12px 12px; }
  .app-content { padding: 12px; }
}
`;

const CLEAR_ACTIONS = [
  userLogout, clearDepartment, clearEmployee, clearItem, clearLocation,
  clearLocator, clearOrganization, clearUom, clearUser, clearVendor,
];

// Transaction drafts and organization selection, cleared on logout.
const STORAGE_KEYS = [
  "acptDraft", "grnDraft", "inspDraft", "misDraft", "igpDraft",
  "isnDraft", "ogpDraft", "rejDraft", "rnDraft", "orgId",
];

const appTheme = {
  token: {
    colorPrimary: "#0a4a8f",
    borderRadius: 6,
    fontFamily: '"Segoe UI", system-ui, -apple-system, Roboto, sans-serif',
  },
  components: {
    Table: { headerBg: "#003366", headerColor: "#ffffff" },
  },
};

// "changePassword" or "stock-ledger" -> "Change password", "Stock ledger"
const toLabel = (segment) => {
  const words = decodeURIComponent(segment)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const Template = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [modal, modalHolder] = Modal.useModal();

  const logout = () => {
    CLEAR_ACTIONS.forEach((action) => dispatch(action()));
    STORAGE_KEYS.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error("Unable to clear a saved draft.");
      }
    });
    navigate("/login");
  };

  const confirmLogout = () =>
    modal.confirm({
      title: "Log out?",
      content: "Unsaved transaction drafts will be deleted.",
      okText: "Log out",
      cancelText: "Stay signed in",
      onOk: logout,
    });

  const accountMenu = {
    items: [
      { key: "password", icon: <KeyOutlined />, label: "Change password" },
      { type: "divider" },
      { key: "logout", icon: <LogoutOutlined />, label: "Log out", danger: true },
    ],
    onClick: ({ key }) =>
      key === "password" ? navigate("/changePassword") : confirmLogout(),
  };

  const segments = pathname.split("/").filter(Boolean);
  const crumbs = segments.length
    ? [
        { title: <Link to="/">Dashboard</Link> },
        ...segments.map((segment) => ({ title: toLabel(segment) })),
      ]
    : [{ title: "Dashboard" }];

  return (
    <ConfigProvider theme={appTheme}>
      <style>{styles}</style>
      {modalHolder}
      <div className="app-shell">
        <Header className="app-header">
          <div className="app-brand">
            <img src={SAI_Logo} alt="Sports Authority of India" />
          </div>
          <Dropdown menu={accountMenu} trigger={["click"]} placement="bottomRight">
            <Button type="text" className="app-account">
              <Avatar size={30} icon={<UserOutlined />} />
              <span>My account</span>
              <DownOutlined />
            </Button>
          </Dropdown>
        </Header>

        <div className="app-body">
          <div className="app-sidenav">
            <SideNav />
          </div>
          <div className="app-main">
            <Breadcrumb className="app-breadcrumb" items={crumbs} />
            <Content className="app-content">
              <Outlet />
            </Content>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default Template;
