"use client"

import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "@tanstack/react-router";
import {
  LogOut, ShoppingCart, Sun, Moon, ChevronDown,
  Menu, X, ChevronRight, User, ShoppingBag, CreditCard,
  CheckCircle2, Home, SprayCan, ClipboardList, HardHat, Phone, Users, Shield,
  PlusCircle, ListOrdered, Ticket, BarChart3, Bell, ArrowLeft, ArrowLeftRight
} from "lucide-react";
import { useStore } from "@tanstack/react-store";
import { CourseStore } from "../Courses/addCourseStore";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/theme/ThemeProvider";
import { themeColors, getThemeColor } from "@/theme/brandTheme";
import { setUser, userStore } from "@/store/user.store";
import { clearSession, isSwitched, switchBack } from "@/lib/session";
import { bookingMode, useBookingRole } from "@/hooks/booking";
import { useNotifications } from "@/hooks/notifications";
import { Button } from "../ui/button";
import { SwitchDialog } from "./SwitchDialog";
import { PushToggle } from "../Booking/PushToggle";
import { turnPushOff } from "@/lib/push";
import { usePushByDefault } from "@/hooks/push";

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isActivityOpen, setIsActivityOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [_, setMobileSection] = useState<"main" | "admin" | null>(null);
  const activityRef = useRef<HTMLDivElement>(null);
  const adminRef = useRef<HTMLDivElement>(null);

  const { user: userDetails } = useStore(userStore, (state) => ({ user: state.user }));
  const bookingRole = useBookingRole();
  const userAdmin = bookingRole === "admin";
  // The login itself, also while an admin previews another role
  const realAdmin = userDetails?.role === "admin";
  const [isSwitchOpen, setIsSwitchOpen] = useState(false);
  usePushByDefault();
  const unread = useNotifications().data?.unread ?? 0;
  const cart = useStore(CourseStore, (s) => s.cart);
  const isDark = theme === "dark";
  const getColor = (key: keyof typeof themeColors) => getThemeColor(theme, key);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "unset";
    return () => { document.body.style.overflow = "unset"; };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setMobileSection(null);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (activityRef.current && !activityRef.current.contains(e.target as Node)) setIsActivityOpen(false);
      if (adminRef.current && !adminRef.current.contains(e.target as Node)) setIsAdminOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const primary = getColor("primary");
  const text = getColor("text");
  const border = getColor("border");

  const isEmployee = bookingRole === "employee";

  const mainLinks = isEmployee ? [
    { to: "/jobs", label: "My Jobs", icon: ClipboardList },
    { to: "/mycontact", label: "Raise a ticket", icon: Phone },
    { to: "/user-ticket", label: "View Ticket", icon: Ticket },
  ] : [
    { to: "/", label: "Home", icon: Home },
    { to: "/book-service", label: "Book a Service", icon: SprayCan },
    { to: "/mycontact", label: "Raise a ticket", icon: Phone },
    { to: "/myusers", label: "My Users", icon: Users },
    { to: "/user-ticket", label: "View Ticket", icon: Ticket },
  ];

  const activityLinks = [
    { to: "/orders", label: "My Bookings", icon: ShoppingBag, desc: "Services and invoices" },
    { to: "/payment-history", label: "Payment History", icon: CreditCard, desc: "All transactions" },
    { to: "/payment-success", label: "Payment Success", icon: CheckCircle2, desc: "Confirmed payments" },
  ];

  const adminLinks = [
    { to: "/admin-dashboard", label: "Dashboard", icon: BarChart3 },
    { to: "/add-service", label: "Add Service", icon: PlusCircle },
    { to: "/payments", label: "Payments", icon: CreditCard },
    { to: "/all-users", label: "All Users", icon: Users },
    { to: "/all-orders", label: "All Bookings", icon: ListOrdered },
    ...(bookingMode !== "off" ? [{ to: "/employees", label: "Employees", icon: HardHat }, { to: "/notifications", label: "Notifications", icon: Bell }] : []),
    { to: "/admin-ticket", label: "Ticket", icon: Ticket },
    { to: "/withdrawal-history", label: "Withdrawal History", icon: CheckCircle2 },
  ];

  const isActivityActive = activityLinks.some(l => location.pathname === l.to);

  const handleLogOut = () => {
    // The next person on this computer must not get the admin's alerts.
    if (realAdmin) turnPushOff().catch(() => {});
    clearSession();
    setUser(null);
    CourseStore.setState(() => ({ cart: [] }));
    queryClient.clear();
    navigate({ to: "/sign-in" });
  };

  return (
    <header className="nav-bar" style={{
      position: "sticky", top: 0, zIndex: 1000,
      backgroundColor: getColor("header"),
      borderBottom: `1px solid ${getColor("headerBorder")}`,
      height: "4.5rem", display: "flex", alignItems: "center",
    }}>
      <style>{`

        * { box-sizing: border-box; }

        .nav-wrap {
          width: 100%; max-width: 94rem; margin: 0 auto;
          padding: 0 1.5rem; display: flex; align-items: center;
          justify-content: space-between; gap: 1rem;
          font-family: 'Figtree', system-ui, sans-serif;
        }

        .logo-font { font-family: 'Outfit', system-ui, sans-serif; }

        .desktop-links { display: flex; align-items: center; gap: 0.25rem; }
        .mobile-btn-show { display: none !important; }

        /* Desktop: show pill, Mobile: hide pill */
        .user-id-pill {
          display: inline-flex;
        }

        /* The admin bar has two more buttons, so it needs more room */
        @media (max-width: ${realAdmin ? 1440 : 1200}px) {
          .user-id-pill { display: none !important; }
        }

        @media (max-width: ${realAdmin ? 1240 : 1200}px) {
          .desktop-links { display: none; }
          .desktop-logout { display: none; }
          .mobile-btn-show { display: flex !important; }
          .logo-suffix { display: none; }
          /* Hide the pill completely on mobile — shown inside drawer instead */
          .user-id-pill {
            display: none !important;
          }
        }

        .nav-link {
          padding: 0.45rem 0.85rem; border-radius: 8px; font-size: 0.83rem;
          font-weight: 600; text-decoration: none; transition: all 0.18s ease;
          white-space: nowrap; display: flex; align-items: center; gap: 0.35rem;
        }
        .nav-link:hover { background: ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"}; }
        .nav-link.active {
          color: ${primary};
          background: ${isDark ? "rgba(255,255,255,0.06)" : `${primary}12`};
          font-weight: 700;
        }

        /* Dropdown */
        .dropdown-wrap { position: relative; }
        .dropdown-trigger {
          display: flex; align-items: center; gap: 0.4rem;
          padding: 0.45rem 0.85rem; border-radius: 8px;
          font-size: 0.83rem; font-weight: 600; cursor: pointer;
          border: none; background: none; font-family: 'Figtree', system-ui, sans-serif;
          transition: all 0.18s ease; white-space: nowrap;
        }
        .dropdown-trigger:hover { background: ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"}; }
        .dropdown-trigger.active { color: ${primary}; background: ${isDark ? "rgba(255,255,255,0.06)" : `${primary}12`}; }
        .dropdown-trigger .chevron { transition: transform 0.2s ease; }
        .dropdown-trigger.open .chevron { transform: rotate(180deg); }

        .dropdown-panel {
          position: absolute; top: calc(100% + 8px); left: 50%; transform: translateX(-50%);
          background: ${isDark ? "#1c1814" : "#fff"};
          border: 1px solid ${isDark ? "#211c17" : "#dfddd8"};
          border-radius: 16px; padding: 0.5rem;
          box-shadow: 0 20px 40px ${isDark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.12)"};
          animation: dropIn 0.18s ease; z-index: 100;
          min-width: 220px;
        }
        @keyframes dropIn {
          from { opacity: 0; transform: translateX(-50%) translateY(-6px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }

        .drop-item {
          display: flex; align-items: center; gap: 0.75rem;
          padding: 0.7rem 0.85rem; border-radius: 10px;
          text-decoration: none; transition: background 0.15s ease;
          color: ${text};
        }
        .drop-item:hover { background: ${isDark ? "rgba(255,255,255,0.06)" : "#f7f6f4"}; }
        .drop-item.active { background: ${isDark ? "rgba(255,255,255,0.06)" : `${primary}10`}; }
        .drop-item-icon {
          width: 32px; height: 32px; border-radius: 8px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }

        /* Admin pill */
        .admin-trigger {
          display: flex; align-items: center; gap: 0.4rem;
          padding: 0.45rem 1rem; border-radius: 8px; border: none;
          font-size: 0.83rem; font-weight: 800; cursor: pointer;
          font-family: 'Outfit', system-ui, sans-serif; letter-spacing: 0.5px;
          transition: all 0.18s ease;
          background: ${primary}; color: ${isDark ? "#000" : "#fff"};
        }
        .admin-trigger:hover { filter: brightness(1.1); }
        .admin-trigger .chevron { transition: transform 0.2s ease; }
        .admin-trigger.open .chevron { transform: rotate(180deg); }

        /* Icon Buttons */
        .icon-btn {
          width: 38px; height: 38px; border-radius: 10px;
          border: 1px solid ${border}; background: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s ease; flex-shrink: 0;
        }
        .icon-btn:hover { background: ${isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"}; }

        /* Cart badge */
        .cart-badge {
          position: absolute; top: -4px; right: -4px;
          background: #ef4444; color: #fff; border-radius: 50%;
          width: 17px; height: 17px; font-size: 9px; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
          border: 2px solid ${getColor("header")};
        }

        /* Mobile Overlay */
        .mob-overlay {
          position: fixed; inset: 0; z-index: 9999;
          background: ${isDark ? "#14110e" : "#f7f6f4"};
          display: flex; flex-direction: column;
          font-family: 'Figtree', system-ui, sans-serif;
        }

        .mob-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid ${isDark ? "rgba(255,255,255,0.07)" : "#dfddd8"};
          flex-shrink: 0;
        }

        .mob-body { flex: 1; overflow-y: auto; padding: 1.25rem 1.5rem; }

        .mob-section-label {
          font-size: 0.7rem; font-weight: 800; letter-spacing: 1.5px;
          text-transform: uppercase; margin-bottom: 0.6rem; margin-top: 1.25rem;
          font-family: 'Outfit', system-ui, sans-serif;
        }

        .mob-card {
          background: ${isDark ? "rgba(255,255,255,0.03)" : "#fff"};
          border: 1px solid ${isDark ? "rgba(255,255,255,0.07)" : "#dfddd8"};
          border-radius: 14px; overflow: hidden;
        }

        .mob-row {
          display: flex; align-items: center; gap: 0.85rem;
          padding: 1rem 1.1rem; text-decoration: none;
          color: ${text}; font-weight: 600; font-size: 0.9rem;
          border-bottom: 1px solid ${isDark ? "rgba(255,255,255,0.04)" : "#f4f4f2"};
          transition: background 0.15s;
        }
        .mob-row:last-child { border-bottom: none; }
        .mob-row:hover { background: ${isDark ? "rgba(255,255,255,0.04)" : "#f7f6f4"}; }
        .mob-row.active { color: ${primary}; }

        .mob-row-icon {
          width: 34px; height: 34px; border-radius: 9px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }

        .mob-logout-btn {
          margin: 0 1.5rem 1.5rem; padding: 1rem 1.5rem;
          border-radius: 14px; border: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 0.7rem;
          font-weight: 800; font-size: 0.95rem; font-family: 'Figtree', system-ui, sans-serif;
          background: rgba(239,68,68,0.08); color: #ef4444;
          transition: background 0.2s;
        }
        .mob-logout-btn:hover { background: rgba(239,68,68,0.14); }

        .mob-theme-btn {
          margin: 1rem 1.5rem 0.7rem; padding: 0.9rem 1.5rem; border-radius: 14px; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 0.7rem;
          font-weight: 700; font-size: 0.95rem; font-family: 'Figtree', system-ui, sans-serif;
          background: none; color: ${text}; border: 1px solid ${isDark ? "rgba(255,255,255,0.15)" : "#dfddd8"};
        }

        /* Phones: plain icons with a full-size tap area */
        @media (max-width: ${realAdmin ? 1240 : 1200}px) {
          .nav-bar { height: 4rem !important; }
          .nav-wrap { padding: 0 0.6rem 0 1.15rem; }
          .nav-wrap .nav-logo { width: 122px !important; height: 38px !important; }
          .nav-wrap .nav-actions { gap: 0.1rem !important; }
          .nav-wrap .nav-theme { display: none; }
          .nav-wrap .icon-btn { width: 44px; height: 44px; padding: 0; border: 0 !important; color: ${text}; }
          .nav-wrap .icon-btn svg { stroke: ${text}; width: 22px; height: 22px; }
          .nav-wrap .icon-btn.mobile-btn-show svg { width: 25px; height: 25px; }
          .nav-wrap .icon-btn:hover, .nav-wrap .icon-btn:active { background: ${isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.07)"}; }
          .nav-wrap .icon-btn:focus-visible { outline: 3px solid #ffb627; outline-offset: 1px; }
          .nav-wrap .cart-badge { top: 2px; right: 1px; min-width: 19px; width: auto; height: 19px; padding: 0 3px; border-radius: 10px; font-size: 11px; background: #ffb627; color: #16120d; }
        }

        .switch-item { width: 100%; border: 0; background: none; cursor: pointer; text-align: left; font-family: inherit; }
        .mob-switch {
          width: 100%; display: flex; align-items: center; gap: 0.85rem; padding: 0.9rem 1.1rem;
          border: 0; border-radius: 14px; background: #ffb627; color: #16120d; text-align: left; cursor: pointer; font-family: inherit;
        }
        .mob-push { margin-top: 0.75rem; }
        .mob-push:empty { display: none; }
        .mob-push .nt-push { font-size: 0.95rem; padding: 0.45rem 1.1rem; }
        .mob-switch strong, .mob-switch small { display: block; line-height: 1.35; }
        .mob-switch small { font-size: 0.8rem; }

        /* Divider */
        .nav-divider {
          width: 1px; height: 22px; margin: 0 0.25rem;
          background: ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"};
        }
      `}</style>

      <div className="nav-wrap">
        {/* ── Logo ── */}
        <div onClick={() => navigate({ to: "/" })}
          style={{ display: "flex", alignItems: "center", gap: "0.55rem", cursor: "pointer", flexShrink: 0 }}>
          {/* <div style={{ background: primary, padding: "0.45rem", borderRadius: "10px", display: "flex" }}>
            <LayoutDashboard size={19} color={isDark ? "#000" : "#fff"} />
          </div> */}
          <span className="logo-font" style={{
            fontSize: "1.15rem",
            fontWeight: 800,
            color: text,
            display: "flex",
            alignItems: "center",
            letterSpacing: "-0.5px"
          }}>
            <img
              className="nav-logo"
              src="/assets/dm-logo.webp"
              alt="DM Advance Tech"
              style={{ width: 148, height: 46, borderRadius: 8 }}
            />
          </span>
        </div>

        {/* ── User ID Pill — desktop only, hidden on mobile via CSS ── */}
        <span
          className="user-id-pill"
          style={{
            alignItems: "center",
            gap: "6px",
            whiteSpace: "nowrap",
            padding: "8px 12px",
            borderRadius: "999px",
            fontSize: "0.78rem",
            fontWeight: 700,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            background:
              theme === "dark"
                ? "rgba(148,163,184,0.12)"
                : "rgba(15,23,42,0.06)",
            color:
              theme === "dark"
                ? "#dfddd8"
                : "#38312a",
            border:
              theme === "dark"
                ? "1px solid rgba(148,163,184,.25)"
                : "1px solid rgba(148,163,184,.35)",
            boxShadow:
              theme === "dark"
                ? "0 2px 10px rgba(0,0,0,.25)"
                : "0 2px 8px rgba(15,23,42,.06)",
            backdropFilter: "blur(8px)",
          }}
        >
          <span
            style={{
              width: 9,
              height: 8,
              borderRadius: "50%",
              background: "#22c55e",
              boxShadow: "0 0 8px rgba(34,197,94,.6)",
              display: "inline-block",
            }}
          />
          <span style={{ opacity: 0.75 }}>User ID</span>
          <span
            style={{
              fontWeight: 800,
              padding: "2px 3px",
              borderRadius: "8px",
              background:
                theme === "dark"
                  ? "rgba(255,255,255,.06)"
                  : "rgba(255,255,255,.85)",
            }}
          >
            {userDetails?.userId}
          </span>
        </span>

        {/* ── Desktop Nav ── */}
        <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
          <nav className="desktop-links">
            {mainLinks.map(({ to, label }) => {
              const isActive = location.pathname === to;
              return (
                <Link key={to} to={to} className={`nav-link ${isActive ? "active" : ""}`}
                  style={{ color: isActive ? primary : getColor("navLink") }}>
                  {label}
                </Link>
              );
            })}

            {/* ── My Activity Dropdown ── */}
            {!isEmployee && <div className="dropdown-wrap" ref={activityRef}>
              <Button
                className={`dropdown-trigger ${isActivityActive ? "active" : ""} ${isActivityOpen ? "open" : ""}`}
                style={{ color: isActivityActive ? primary : getColor("navLink") }}
                onClick={() => setIsActivityOpen(v => !v)}
              >
                <ShoppingBag size={14} />
                My Activity
                <ChevronDown size={13} className="chevron" />
              </Button>

              {isActivityOpen && (
                <div className="dropdown-panel" style={{ minWidth: "240px" }}>
                  {activityLinks.map(({ to, label, icon: Icon, desc }) => {
                    const isActive = location.pathname === to;
                    return (
                      <Link key={to} to={to} className={`drop-item ${isActive ? "active" : ""}`}
                        onClick={() => setIsActivityOpen(false)}>
                        <div className="drop-item-icon"
                          style={{ background: isActive ? `${primary}20` : (isDark ? "rgba(255,255,255,0.05)" : "#f4f4f2") }}>
                          <Icon size={15} color={isActive ? primary : getColor("navLink")} />
                        </div>
                        <div>
                          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: isActive ? primary : text }}>
                            {label}
                          </div>
                          <div style={{ fontSize: "0.71rem", opacity: 0.5, marginTop: "1px" }}>{desc}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>}

            {/* ── Admin Dropdown ── */}
            {userAdmin && (
              <div className="dropdown-wrap" ref={adminRef} style={{ marginLeft: "0.35rem" }}>
                <Button
                  className={`admin-trigger ${isAdminOpen ? "open" : ""}`}
                  onClick={() => setIsAdminOpen(v => !v)}
                >
                  <Shield size={14} />
                  Admin
                  <ChevronDown size={13} className="chevron" />
                </Button>

                {isAdminOpen && (
                  <div className="dropdown-panel" style={{ minWidth: "200px", left: "auto", right: 0, transform: "none" }}>
                    <button type="button" className="drop-item switch-item" onClick={() => { setIsAdminOpen(false); setIsSwitchOpen(true); }}>
                      <div className="drop-item-icon" style={{ background: `${primary}20` }}>
                        <ArrowLeftRight size={15} color={primary} />
                      </div>
                      <span style={{ fontSize: "0.82rem", fontWeight: 700 }}>Switch user</span>
                    </button>
                    <PushToggle inMenu />
                    {adminLinks.map(({ to, label, icon: Icon }) => {
                      const isActive = location.pathname.startsWith(to);
                      return (
                        <Link key={to} to={to} className={`drop-item ${isActive ? "active" : ""}`}
                          onClick={() => setIsAdminOpen(false)}>
                          <div className="drop-item-icon"
                            style={{ background: isActive ? `${primary}20` : (isDark ? "rgba(255,255,255,0.05)" : "#f4f4f2") }}>
                            <Icon size={15} color={isActive ? primary : getColor("navLink")} />
                          </div>
                          <span style={{ fontSize: "0.82rem", fontWeight: 700, color: isActive ? primary : text }}>
                            {label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            {realAdmin && !userAdmin && (
              <Button className="admin-trigger" style={{ marginLeft: "0.35rem" }} onClick={() => setIsSwitchOpen(true)}>
                <ArrowLeftRight size={14} /> Switch user
              </Button>
            )}
          </nav>

          {/* ── Actions ── */}
          <div className="nav-actions" style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginLeft: "0.6rem" }}>
            <div className="nav-divider desktop-links" />

            {/* Cart */}
            {userAdmin && bookingMode !== "off" && <Button className="icon-btn" aria-label={`Notifications, ${unread} new`} onClick={() => navigate({ to: "/notifications" })} style={{ position: "relative" }}>
              <Bell size={16} color={primary} />
              {unread > 0 && <span className="cart-badge">{unread > 99 ? "99+" : unread}</span>}
            </Button>}

            {!isEmployee && <Button className="icon-btn" aria-label="Cart" onClick={() => navigate({ to: "/cart" })} style={{ position: "relative" }}>
              <ShoppingCart size={18} color={primary} />
              {cart.length > 0 && <span className="cart-badge">{cart.length}</span>}
            </Button>}

            {/* Theme */}
            <Button className="icon-btn nav-theme" aria-label="Change theme" onClick={toggleTheme}>
              {isDark ? <Sun size={17} color="#eab308" /> : <Moon size={17} color="#64748b" />}
            </Button>

            {/* Desktop Logout */}
            <Button className="desktop-links desktop-logout" onClick={handleLogOut}
              style={{
                height: "38px", padding: "0 1rem", fontSize: "0.83rem", fontWeight: 700,
                color: "#ef4444", border: "1.5px solid rgba(239,68,68,0.2)", borderRadius: "10px",
                background: "none", cursor: "pointer", fontFamily: "'Figtree', system-ui, sans-serif",
                transition: "all 0.15s", whiteSpace: "nowrap",
              }}
              onMouseEnter={e => (e.currentTarget.style.background = "rgba(239,68,68,0.08)")}
              onMouseLeave={e => (e.currentTarget.style.background = "none")}
            >
              <LogOut size={14} style={{ display: "inline", marginRight: "6px", verticalAlign: "middle" }} />
              Logout
            </Button>

            {/* Mobile Menu Button */}
            <Button
              className="icon-btn mobile-btn-show"
              aria-label="Open menu"
              onClick={() => setIsMobileMenuOpen(true)}
              style={{
                border: "none",
                display: isMobileMenuOpen ? "none" : undefined,
              }}
            >
              <Menu size={24} color={text} />
            </Button>
          </div>
        </div>
      </div>

      {isSwitchOpen && <SwitchDialog onClose={() => setIsSwitchOpen(false)} />}

      {/* ── Mobile Overlay ── */}
      {isMobileMenuOpen && (
        <div className="mob-overlay">
          {/* Header */}
          <div className="mob-header">
            {/* User info left */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <div style={{
                width: 38, height: 38, borderRadius: "10px",
                background: `${primary}20`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <User size={18} color={primary} />
              </div>
              <div>
                <div className="logo-font" style={{ fontWeight: 800, fontSize: "0.95rem", color: text }}>
                  {userDetails?.name || "My Account"}
                </div>
                {/* User ID shown here on mobile */}
                <div style={{
                  display: "flex", alignItems: "center", gap: "5px",
                  fontSize: "0.7rem", marginTop: "2px",
                }}>
                  <span style={{ opacity: 0.45 }}>{{ admin: "Admin", employee: "Employee", user: "Customer" }[bookingRole]}</span>
                  <span style={{ opacity: 0.25 }}>•</span>
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: "4px",
                    background: isDark ? "rgba(34,197,94,0.12)" : "rgba(34,197,94,0.1)",
                    color: "#16a34a",
                    border: "1px solid rgba(34,197,94,0.25)",
                    borderRadius: "999px",
                    padding: "1px 7px",
                    fontWeight: 700,
                    fontSize: "0.68rem",
                    letterSpacing: "0.04em",
                  }}>
                    <span style={{
                      width: 6, height: 6, borderRadius: "50%",
                      background: "#22c55e",
                      boxShadow: "0 0 6px rgba(34,197,94,.6)",
                      display: "inline-block",
                    }} />
                    ID: {userDetails?.userId}
                  </span>
                </div>
              </div>
            </div>

            {/* Close button */}
            <Button
              style={{ background: "none", border: "none", cursor: "pointer", padding: "4px" }}
              aria-label="Close menu"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X size={28} color={text} />
            </Button>
          </div>

          {/* Body */}
          <div className="mob-body">

            {(realAdmin || isSwitched()) && (
              <button type="button" className="mob-switch" onClick={realAdmin ? () => { setIsMobileMenuOpen(false); setIsSwitchOpen(true); } : switchBack}>
                {realAdmin ? <ArrowLeftRight size={20} aria-hidden /> : <ArrowLeft size={20} aria-hidden />}
                <span>
                  <strong>{realAdmin ? "Switch user" : "Back to admin"}</strong>
                  <small>{realAdmin ? "Log in as any customer or employee" : `You are logged in as ${userDetails?.name}`}</small>
                </span>
              </button>
            )}

            {userAdmin && <div className="mob-card mob-push"><PushToggle inMenu /></div>}

            {/* Main Pages */}
            <p className="mob-section-label" style={{ color: getColor("navLink") }}>Navigation</p>
            <div className="mob-card">
              {mainLinks.map(({ to, label, icon: Icon }) => {
                const isActive = location.pathname === to;
                return (
                  <Link key={to} to={to} className={`mob-row ${isActive ? "active" : ""}`}>
                    <div className="mob-row-icon"
                      style={{ background: isActive ? `${primary}20` : (isDark ? "rgba(255,255,255,0.05)" : "#f4f4f2") }}>
                      <Icon size={16} color={isActive ? primary : getColor("navLink")} />
                    </div>
                    <span>{label}</span>
                    <ChevronRight size={15} color={isActive ? primary : getColor("navLink")} style={{ marginLeft: "auto" }} />
                  </Link>
                );
              })}
            </div>

            {/* My Activity Group */}
            {!isEmployee && <>
            <p className="mob-section-label" style={{ color: primary }}>My Activity</p>
            <div className="mob-card">
              {activityLinks.map(({ to, label, icon: Icon, desc }) => {
                const isActive = location.pathname === to;
                return (
                  <Link key={to} to={to} className={`mob-row ${isActive ? "active" : ""}`}>
                    <div className="mob-row-icon"
                      style={{ background: isActive ? `${primary}20` : (isDark ? "rgba(255,255,255,0.05)" : "#f4f4f2") }}>
                      <Icon size={16} color={isActive ? primary : getColor("navLink")} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "0.88rem", fontWeight: 700 }}>{label}</div>
                      <div style={{ fontSize: "0.71rem", opacity: 0.45 }}>{desc}</div>
                    </div>
                    <ChevronRight size={15} color={isActive ? primary : getColor("navLink")} />
                  </Link>
                );
              })}
            </div>
            </>}

            {/* Admin */}
            {userAdmin && (
              <>
                <p className="mob-section-label" style={{ color: "#ef4444" }}>Admin Control</p>
                <div className="mob-card" style={{ borderColor: "rgba(239,68,68,0.18)" }}>
                  {adminLinks.map(({ to, label, icon: Icon }) => {
                    const isActive = location.pathname.startsWith(to);
                    return (
                      <Link key={to} to={to} className={`mob-row ${isActive ? "active" : ""}`}
                        style={{ color: isActive ? "#ef4444" : text }}>
                        <div className="mob-row-icon"
                          style={{ background: isActive ? "rgba(239,68,68,0.12)" : (isDark ? "rgba(255,255,255,0.05)" : "#f4f4f2") }}>
                          <Icon size={16} color={isActive ? "#ef4444" : getColor("navLink")} />
                        </div>
                        <span>{label}</span>
                        <ChevronRight size={15} color={isActive ? "#ef4444" : getColor("navLink")} style={{ marginLeft: "auto" }} />
                      </Link>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <Button className="mob-theme-btn" onClick={toggleTheme}>
            {isDark ? <Sun size={18} /> : <Moon size={18} />} {isDark ? "Light mode" : "Dark mode"}
          </Button>

          {/* Logout */}
          <Button className="mob-logout-btn" onClick={handleLogOut}>
            <LogOut size={20} />
            Secure Logout
          </Button>
        </div>
      )}
    </header>
  );
}