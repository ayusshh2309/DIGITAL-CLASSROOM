(() => {
  const layoutHost = document.getElementById("layout");
  if (!layoutHost) return;

  function ensureSupabaseSdk() {
    if (window.supabase?.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      let script = document.querySelector('script[data-supabase-sdk="true"]');
      if (script && ["failed", "ready"].includes(script.dataset.loadState)) {
        script.remove();
        script = null;
      }
      const isNew = !script;
      if (isNew) script = document.createElement("script");
      const onLoad = () => {
        script.dataset.loadState = "ready";
        if (window.supabase?.createClient) resolve();
        else reject(new Error("Supabase SDK loaded without its client factory."));
      };
      const onError = () => {
        script.dataset.loadState = "failed";
        reject(new Error("Supabase SDK could not be loaded."));
      };
      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", onError, { once: true });
      if (isNew) {
        script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
        script.dataset.supabaseSdk = "true";
        script.dataset.loadState = "loading";
        document.head.appendChild(script);
      }
    });
  }

  function ensureMfaAuth() {
    if (window.SmartLearningMFA) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "../js/mfa-auth.js";
      script.addEventListener("load", () => {
        if (window.SmartLearningMFA) resolve();
        else reject(new Error("MFA authentication helper loaded without its API."));
      }, { once: true });
      script.addEventListener("error", () => reject(new Error("MFA authentication helper could not be loaded.")), {
        once: true,
      });
      document.head.appendChild(script);
    });
  }

  function ensureTimezoneManager() {
    if (window.TimezoneManager) return Promise.resolve(window.TimezoneManager);
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "../js/timezone-manager.js";
      script.addEventListener("load", () => {
        if (window.TimezoneManager) resolve(window.TimezoneManager);
        else reject(new Error("Timezone manager loaded without its API."));
      }, { once: true });
      script.addEventListener("error", () => reject(new Error("Timezone manager could not be loaded.")), {
        once: true,
      });
      document.head.appendChild(script);
    });
  }

  if (!window.__teacherPageAuthGateInstalled) {
    window.__teacherPageAuthGateInstalled = true;
    const originalVisibility = document.documentElement.style.visibility;
    let replayingDOMContentLoaded = false;
    document.documentElement.style.visibility = "hidden";

    document.addEventListener(
      "DOMContentLoaded",
      (event) => {
        if (replayingDOMContentLoaded) return;
        event.stopImmediatePropagation();

        const showValidationError = (error) => {
          let panel = document.getElementById("teacherValidationError");
          if (!panel) {
            panel = document.createElement("main");
            panel.id = "teacherValidationError";
            panel.setAttribute("role", "alert");
            panel.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;gap:14px;padding:24px;background:#f8fafc;color:#172638;font:16px/1.5 sans-serif;visibility:visible;text-align:center";
            const heading = document.createElement("h1");
            heading.textContent = "Unable to verify your teacher account";
            const message = document.createElement("p");
            message.id = "teacherValidationErrorMessage";
            const retryButton = document.createElement("button");
            retryButton.type = "button";
            retryButton.textContent = "Retry";
            retryButton.style.cssText = "justify-self:center;padding:10px 18px;border:0;border-radius:6px;background:#00818a;color:#fff;font:inherit;font-weight:700;cursor:pointer";
            retryButton.addEventListener("click", () => {
              panel.remove();
              void validateAndContinue();
            });
            panel.append(heading, message, retryButton);
            document.body.append(panel);
          }
          panel.querySelector("#teacherValidationErrorMessage").textContent =
            `${error?.message || "A database or network error occurred."} You can retry without signing out.`;
        };

        const validateAndContinue = async () => {
          try {
            await ensureSupabaseSdk();
            await ensureMfaAuth();
            const authorized = await window.SmartLearningMFA.requireRole("teacher");
            if (!authorized) return;
            const teacher = await window.TeacherData.requireTeacher();
            if (!teacher) return;
            document.getElementById("teacherValidationError")?.remove();
            if (originalVisibility) {
              document.documentElement.style.visibility = originalVisibility;
            } else {
              document.documentElement.style.removeProperty("visibility");
            }
            replayingDOMContentLoaded = true;
            document.dispatchEvent(
              new Event("DOMContentLoaded", { bubbles: true }),
            );
            replayingDOMContentLoaded = false;
          } catch (error) {
            console.error("Teacher account validation failed.", error);
            showValidationError(error);
          }
        };

        void validateAndContinue();
      },
      { capture: true, once: true },
    );
  }

  const layoutPath = new URL("../components/layout.html", window.location.href);
  const requestedPage = window.location.pathname.split("/").pop();
  const currentPage = !requestedPage || requestedPage === "index.html"
    ? "teacher_dashboard.html"
    : requestedPage;
  const activePage = currentPage === "create-announcement.html"
    ? "announcements.html"
    : currentPage;
  const isTeacherDashboard = currentPage === "teacher_dashboard.html";

  if (!document.querySelector('link[data-layout-icons="font-awesome"]')) {
    const iconStylesheet = document.createElement("link");
    iconStylesheet.rel = "stylesheet";
    iconStylesheet.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css";
    iconStylesheet.dataset.layoutIcons = "font-awesome";
    document.head.appendChild(iconStylesheet);
  }

  if (!document.querySelector('link[data-smart-learning-theme="global"]')) {
    const themeStylesheet = document.createElement("link");
    themeStylesheet.rel = "stylesheet";
    themeStylesheet.href = "../css/theme.css";
    themeStylesheet.dataset.smartLearningTheme = "global";
    document.head.appendChild(themeStylesheet);
  }

  let profileChannel = null;
  let stopAuthWatch = null;

  fetch(layoutPath)
    .then((response) => {
      if (!response.ok) throw new Error(`Layout request failed: ${response.status}`);
      return response.text();
    })
    .then(async (html) => {
      layoutHost.innerHTML = html;
      if (isTeacherDashboard) {
        const topbar = layoutHost.querySelector(".topbar");
        const dashboardNotifications = document.querySelector("#dashboardNotifications");
        const menuToggle = topbar?.querySelector("#menuToggle");
        if (topbar && dashboardNotifications && menuToggle) {
          dashboardNotifications.prepend(menuToggle);
          topbar.remove();
        }
      }

      const profileName = isTeacherDashboard ? null : document.getElementById("profileNameEl");
      const teacherRole = isTeacherDashboard ? null : document.getElementById("profileRoleEl");
      const profileEmail = isTeacherDashboard ? null : document.getElementById("profileEmailEl");
      const avatar = isTeacherDashboard ? null : document.getElementById("avatarImg");
      const renderIdentity = async (profile, user) => {
        if (profileName) profileName.textContent = profile.full_name || "Teacher";
        if (profileEmail) profileEmail.textContent = user.email || "";
        if (teacherRole) {
          teacherRole.textContent = profile.teaching_mode === "subject_specialist"
            ? "Teacher · Subject Specialist"
            : "Teacher · Educator";
        }
        if (!avatar || !profile.profile_photo_url) {
          if (avatar) avatar.hidden = true;
          return;
        }
        try {
          avatar.src = await window.TeacherData.getTeacherProfilePhotoUrl(profile.profile_photo_url);
          avatar.alt = profile.full_name ? `${profile.full_name}'s profile photo` : "Teacher profile photo";
          avatar.hidden = false;
        } catch {
          avatar.hidden = true;
        }
      };

      if (window.TeacherData?.loadCurrentTeacherProfile) {
        try {
          const { client, user, profile } = await window.TeacherData.loadCurrentTeacherProfile();
          try {
            const timezoneManager = await ensureTimezoneManager();
            await timezoneManager.loadTeacherTimezone(client, profile.id);
          } catch (error) {
            console.warn("The teacher timezone could not be initialized.", error);
          }
          if (!isTeacherDashboard) {
            await renderIdentity(profile, user);
            try {
              profileChannel = window.TeacherData.subscribeToTeacherProfile(
                profile.id,
                (event) => {
                  if (event.eventType === "DELETE") {
                    void window.TeacherData.handleUnavailableTeacher(client);
                    return;
                  }
                  if (event.new) renderIdentity(event.new, user);
                },
                (status, error) => {
                  if (status !== "SUBSCRIBED") {
                    console.warn("Shared layout profile Realtime is unavailable.", {
                      status,
                      code: error?.code || error?.status || "UNKNOWN",
                      message: error?.message || "No additional error details.",
                    });
                  }
                },
              );
            } catch (error) {
              console.warn("Shared layout profile Realtime could not be started.", error);
            }
          }
          stopAuthWatch = window.TeacherData.watchAuthState(() => {
            window.location.assign("../teacher_registration/login.html");
          });
          window.addEventListener("beforeunload", () => {
            profileChannel?.unsubscribe();
            stopAuthWatch?.();
          });
        } catch (error) {
          if (["AUTH_REQUIRED", "TEACHER_UNAVAILABLE"].includes(error.code)) return;
          if (profileName) profileName.textContent = "Unable to load profile";
          if (avatar) avatar.hidden = true;
          console.error("Unable to load the shared teacher profile.", error);
          return;
        }
      }

      const legacySidebar = document.querySelector("body > .sidebar");
      const legacyWrapper = document.querySelector("body > .main-wrapper");
      const legacyHeader = legacyWrapper?.querySelector(":scope > .header");
      const legacyContent = legacyWrapper?.querySelector(":scope > .main-box-container");

      legacySidebar?.remove();
      legacyHeader?.remove();
      if (legacyWrapper && legacyContent) {
        legacyWrapper.replaceWith(...Array.from(legacyWrapper.children));
      }

      document.querySelectorAll(".sidebar-link[data-page]").forEach((link) => {
        link.classList.toggle("active", link.dataset.page === activePage);
      });

      const menuToggle = document.getElementById("menuToggle");
      const sidebar = document.getElementById("sidebar");
      const closeSidebar = () => {
        document.body.classList.remove("sidebar-open");
        menuToggle?.setAttribute("aria-expanded", "false");
        menuToggle?.setAttribute("aria-label", "Open navigation");
      };
      menuToggle?.addEventListener("click", () => {
        const isOpen = document.body.classList.toggle("sidebar-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
      });

      document.querySelectorAll(".sidebar-link").forEach((link) => {
        link.addEventListener("click", closeSidebar);
      });

      document.addEventListener("click", (event) => {
        if (
          document.body.classList.contains("sidebar-open") &&
          !sidebar?.contains(event.target) &&
          !menuToggle?.contains(event.target)
        ) {
          closeSidebar();
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && document.body.classList.contains("sidebar-open")) {
          closeSidebar();
          menuToggle?.focus();
        }
      });

      document.getElementById("logoutBtn")?.addEventListener("click", async (event) => {
        event.preventDefault();
        try {
          const client = window.TeacherData?.getSupabaseClient?.();
          if (client) await client.auth.signOut();
        } catch (error) {
          console.error("Unable to sign out.", error);
        }
        window.location.assign("../teacher_registration/login.html");
      });
    })
    .catch((error) => console.error("Unable to load shared dashboard layout.", error));
})();
