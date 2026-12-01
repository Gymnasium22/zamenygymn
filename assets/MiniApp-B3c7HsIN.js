import { c as useAuth, u as useStaticData, af as useLocation, ad as useNavigate, r as reactExports, ag as initTelegramMiniApp, X as getActiveSemester, ah as hapticLight, j as jsxRuntimeExports, P as isInsideTelegram, I as Icon, ai as openExternalAppUrl, aj as NavLink, ak as getTelegramUserName, al as Outlet, am as Navigate, ae as authAdapter } from './index-9kzRMtco.js';

const ALL_NAV = [
  { to: "dashboard", pageId: "dashboard", label: "Главная", icon: "Home", short: "Главная" },
  { to: "substitutions", pageId: "substitutions", label: "Замены", icon: "Repeat", short: "Замены" },
  { to: "schedule", pageId: "schedule", label: "Расписание", icon: "Calendar", short: "Распис." },
  { to: "duty", pageId: "duty", label: "Дежурство", icon: "Shield", short: "Дежур." },
  { to: "nutrition", pageId: "nutrition", label: "Питание", icon: "Coffee", short: "Питание" },
  { to: "absenteeism", pageId: "absenteeism", label: "Пропуски", icon: "UserX", short: "Проп." },
  { to: "bells", pageId: "bells", label: "Звонки", icon: "Bell", short: "Звонки" },
  { to: "directory", pageId: "directory", label: "Справочники", icon: "BookOpen", short: "Справ." },
  { to: "admin", pageId: "admin", label: "Админ.", icon: "Users", short: "Админ" },
  { to: "calendar", pageId: "calendar", label: "Календарь", icon: "Calendar", short: "Календ." },
  { to: "planner", pageId: "planner", label: "Планер", icon: "CheckSquare", short: "Планер" },
  { to: "reports", pageId: "reports", label: "Отчёты", icon: "BarChart2", short: "Отчёты" },
  { to: "export", pageId: "export", label: "Экспорт", icon: "Download", short: "Экспорт" },
  { to: "settings", pageId: "settings", label: "Настройки", icon: "Settings", short: "Настр." },
  { to: "archive", pageId: "archive", label: "Архив", icon: "Archive", short: "Архив" }
];
const PRIMARY_ORDER = [
  "dashboard",
  "substitutions",
  "schedule",
  "schedule2",
  "duty",
  "nutrition",
  "absenteeism",
  "planner"
];
const MiniShell = ({ children }) => {
  const { canViewPage, logout, organizationId, organizations, isSuperAdmin, switchOrganization, user } = useAuth();
  const { settings } = useStaticData();
  const location = useLocation();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = reactExports.useState(false);
  reactExports.useEffect(() => {
    initTelegramMiniApp();
    document.documentElement.classList.add("tg-mini-app", "app-mobile");
    document.body.classList.add("tg-mini-app", "app-mobile");
    return () => {
      document.documentElement.classList.remove("tg-mini-app", "app-mobile");
      document.body.classList.remove("tg-mini-app", "app-mobile");
    };
  }, []);
  reactExports.useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);
  const allowed = reactExports.useMemo(() => ALL_NAV.filter((n) => canViewPage(n.pageId)), [canViewPage]);
  const semester = getActiveSemester(/* @__PURE__ */ new Date(), settings) ?? 1;
  const scheduleNav = reactExports.useMemo(() => {
    const s1 = allowed.find((a) => a.pageId === "schedule");
    const s2 = allowed.find((a) => a.pageId === "schedule2");
    if (semester === 2) {
      if (s2) return { ...s2, label: "Расписание", short: "Распис." };
      if (s1) return { ...s1, label: "Расписание", short: "Распис." };
    } else {
      if (s1) return { ...s1, label: "Расписание", short: "Распис." };
      if (s2) return { ...s2, label: "Расписание", short: "Распис." };
    }
    return null;
  }, [allowed, semester]);
  const primary = reactExports.useMemo(() => {
    const list = [];
    const push = (item) => {
      if (!item) return;
      if (list.some((x) => x.pageId === item.pageId || x.to === item.to)) return;
      if (list.length >= 3) return;
      list.push(item);
    };
    for (const id of PRIMARY_ORDER) {
      if (id === "schedule" || id === "schedule2") {
        push(scheduleNav);
        continue;
      }
      push(allowed.find((a) => a.pageId === id) || null);
    }
    for (const a of allowed) {
      if (list.length >= 3) break;
      if (a.pageId === "schedule" || a.pageId === "schedule2") {
        push(scheduleNav);
      } else {
        push(a);
      }
    }
    return list;
  }, [allowed, scheduleNav]);
  const orgName = organizations.find((o) => o.id === organizationId)?.name || settings?.schoolName || "Управление учреждением";
  const go = reactExports.useCallback(
    (path) => {
      hapticLight();
      setMoreOpen(false);
      navigate(`/tg/${path}`);
    },
    [navigate]
  );
  const title = reactExports.useMemo(() => {
    const seg = location.pathname.replace(/^\/tg\/?/, "") || "dashboard";
    if (seg === "schedule" || seg === "schedule2") return "Расписание";
    return ALL_NAV.find((n) => n.to === seg)?.label || "Школа";
  }, [location.pathname]);
  const currentSeg = location.pathname.replace(/^\/tg\/?/, "") || "dashboard";
  const handleLogout = async () => {
    hapticLight();
    setMoreOpen(false);
    await logout();
    navigate("/tg", { replace: true });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-shell-root", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "tg-shell-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-shell-header__top", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: `tg-shell-header__org${isSuperAdmin && organizations.length > 1 ? " app-mobile-header__org--dup" : ""}`,
              title: orgName,
              children: orgName
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-shell-header__title", children: title })
        ] }),
        isSuperAdmin && organizations.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "select",
          {
            className: "tg-shell-org-select",
            value: organizationId || "",
            onChange: (e) => switchOrganization(e.target.value || null),
            "aria-label": "Организация",
            children: organizations.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: o.id, children: o.name }, o.id))
          }
        )
      ] }),
      isInsideTelegram() && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-shell-header__badge", children: "Telegram Mini App" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "tg-shell-main", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-shell-content", children }) }),
    moreOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-more", role: "dialog", "aria-label": "Все разделы", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          className: "tg-more__backdrop",
          "aria-label": "Закрыть",
          onClick: () => setMoreOpen(false)
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-more__panel", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-more__handle", "aria-hidden": true }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-more__head", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Разделы" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setMoreOpen(false),
              className: "tg-shell-icon-btn",
              "aria-label": "Закрыть",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "X", size: 18 })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-more__scroll", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-more__grid", children: allowed.map((item) => {
          const active = currentSeg === item.to;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              className: `tg-more__item ${active ? "is-active" : ""}`,
              onClick: () => go(item.to),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tg-more__item-icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: item.icon, size: 20 }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: item.label })
              ]
            },
            item.pageId
          );
        }) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-more__footer", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-more__user", title: user?.email || "", children: user?.email || "Гость" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-more__actions", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                className: "tg-more__action",
                onClick: () => {
                  hapticLight();
                  openExternalAppUrl();
                },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "ExternalLink", size: 16 }),
                  "Полная версия"
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                className: "tg-more__action tg-more__action--danger",
                onClick: handleLogout,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "LogOut", size: 16 }),
                  "Выйти"
                ]
              }
            )
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { className: "tg-shell-nav", "aria-label": "Навигация", children: [
      primary.map((item) => {
        const active = item.pageId === scheduleNav?.pageId ? currentSeg === "schedule" || currentSeg === "schedule2" : currentSeg === item.to;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          NavLink,
          {
            to: `/tg/${item.to}`,
            onClick: () => hapticLight(),
            className: () => `tg-shell-nav__item ${active ? "is-active" : ""}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tg-shell-nav__icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: item.icon, size: 20 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: item.short })
            ]
          },
          item.pageId
        );
      }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          className: `tg-shell-nav__item ${moreOpen ? "is-active" : ""}`,
          onClick: () => {
            hapticLight();
            setMoreOpen((o) => !o);
          },
          "aria-expanded": moreOpen,
          "aria-label": "Ещё разделы",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tg-shell-nav__icon", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "Menu", size: 20 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Ещё" })
          ]
        }
      )
    ] })
  ] });
};

const MiniApp = () => {
  const { role, loading: authLoading, isBlocked, user } = useAuth();
  const [email, setEmail] = reactExports.useState("");
  const [password, setPassword] = reactExports.useState("");
  const [error, setError] = reactExports.useState("");
  const [loading, setLoading] = reactExports.useState(false);
  const [showPassword, setShowPassword] = reactExports.useState(false);
  const navigate = useNavigate();
  const tgName = getTelegramUserName();
  reactExports.useEffect(() => {
    initTelegramMiniApp();
    try {
      sessionStorage.setItem("gym_entry", "telegram_mini");
    } catch {
    }
  }, []);
  reactExports.useEffect(() => {
    if (!authLoading && user && isBlocked) {
      setError("Аккаунт заблокирован. Обратитесь к администратору.");
    }
  }, [authLoading, user, isBlocked]);
  if (authLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-entry", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-entry__loader", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-entry__spinner" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Загрузка…" })
    ] }) });
  }
  if (role) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(MiniShell, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Outlet, {}) });
  }
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    hapticLight();
    try {
      const { error: authError } = await authAdapter.signIn(email.trim(), password);
      if (authError) throw authError;
    } catch {
      setError("Неверный email или пароль.");
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-entry", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-entry__bg", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-entry__card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-entry__brand", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-entry__logo", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: "GraduationCap", size: 26 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "Управление учреждением" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: isInsideTelegram() ? tgName ? `${tgName} · вход` : "Telegram Mini App" : "Мобильный вход" })
        ] })
      ] }),
      error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tg-entry__error", children: error }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleLogin, className: "tg-entry__form", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "tg-entry__label", children: [
          "Email",
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "email",
              autoComplete: "username",
              value: email,
              onChange: (e) => setEmail(e.target.value),
              placeholder: "name@school.by",
              required: true,
              className: "tg-entry__input"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "tg-entry__label", children: [
          "Пароль",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tg-entry__pass-wrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: showPassword ? "text" : "password",
                autoComplete: "current-password",
                value: password,
                onChange: (e) => setPassword(e.target.value),
                required: true,
                className: "tg-entry__input"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                className: "tg-entry__eye",
                onClick: () => setShowPassword((v) => !v),
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { name: showPassword ? "EyeOff" : "Eye", size: 18 })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "tg-entry__submit", disabled: loading, children: loading ? "Вход…" : "Войти" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "tg-entry__hint", children: "После входа — все разделы в компактном интерфейсе Mini App." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          className: "tg-entry__link",
          onClick: () => {
            hapticLight();
            if (isInsideTelegram()) {
              openExternalAppUrl("/login");
            } else {
              navigate("/login");
            }
          },
          children: "Полная версия (браузер)"
        }
      )
    ] })
  ] });
};
const MiniHomeRedirect = () => {
  const { allowedPages, role, loading } = useAuth();
  if (loading || !role) return null;
  const first = allowedPages.find(
    (p) => ["dashboard", "substitutions", "schedule", "schedule2", "duty", "nutrition"].includes(p)
  ) || allowedPages[0] || "dashboard";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Navigate, { to: `/tg/${first}`, replace: true });
};

export { MiniApp, MiniHomeRedirect, MiniApp as default };
