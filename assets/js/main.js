(() => {
  // Core DOM references and shared menu state.
  const body = document.body;
  const menu = document.querySelector("#menu");
  const menuId = "menu";
  const visibleClass = "is-menu-visible";
  const delay = 500;
  let touchPosX = null;
  let touchPosY = null;

  // Bail early if the expected template markup is missing.
  if (!menu || !body) return;

  // Keep template breakpoint helper behavior.
  if (typeof breakpoints === "function") {
    breakpoints({
      default: ["1681px", null],
      xlarge: ["1281px", "1680px"],
      large: ["981px", "1280px"],
      medium: ["737px", "980px"],
      small: ["481px", "736px"],
      xsmall: ["361px", "480px"],
      xxsmall: [null, "360px"],
    });
  }

  // Remove preload class shortly after full page load.
  window.addEventListener("load", () => {
    window.setTimeout(() => {
      body.classList.remove("is-preload");
    }, 100);
  });

  // Centralized close behavior used by multiple events.
  const hideMenu = (event) => {
    if (!body.classList.contains(visibleClass)) return;

    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    body.classList.remove(visibleClass);

    window.setTimeout(() => {
      menu.scrollTop = 0;
      menu.querySelectorAll("form").forEach((form) => form.reset());
    }, delay);
  };

  // Inject close button and keep menu mounted under <body>.
  const closeBtn = document.createElement("a");
  closeBtn.href = "#menu";
  closeBtn.className = "close";
  menu.append(closeBtn);
  body.append(menu);

  // Mobile/touch scrolling behavior.
  menu.style.msOverflowStyle = "-ms-autohiding-scrollbar";
  menu.style.webkitOverflowScrolling = "touch";

  // Improve touch tap highlighting on links.
  menu.querySelectorAll("a").forEach((link) => {
    link.style.webkitTapHighlightColor = "rgba(0,0,0,0)";
  });

  // Handle menu link clicks: close menu then navigate.
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || !menu.contains(link)) return;

    const href = link.getAttribute("href");
    const target = link.getAttribute("target");

    if (!href || href === "#" || href === "" || href === `#${menuId}`) return;

    event.preventDefault();
    event.stopPropagation();
    hideMenu();

    window.setTimeout(() => {
      if (target === "_blank") window.open(href);
      else window.location.href = href;
    }, delay + 10);
  });

  // Track touch start for swipe-close gesture.
  menu.addEventListener("touchstart", (event) => {
    const touch = event.touches[0];
    touchPosX = touch.pageX;
    touchPosY = touch.pageY;
  });

  // Detect horizontal swipe and prevent over-scrolling bounce.
  menu.addEventListener("touchmove", (event) => {
    if (touchPosX === null || touchPosY === null) return;

    const touch = event.touches[0];
    const diffX = touchPosX - touch.pageX;
    const diffY = touchPosY - touch.pageY;
    const boundary = 20;
    const delta = 50;

    // Hide on swipe from right panel.
    const isHorizontalSwipe =
      diffY < boundary && diffY > -boundary && diffX < -delta;

    if (isHorizontalSwipe) {
      touchPosX = null;
      touchPosY = null;
      hideMenu();
      return;
    }

    const panelHeight = menu.offsetHeight;
    const scrollSpace = menu.scrollHeight - menu.scrollTop;
    const isOutOfBoundsScroll =
      (menu.scrollTop < 0 && diffY < 0) ||
      (scrollSpace > panelHeight - 2 && scrollSpace < panelHeight + 2 && diffY > 0);

    if (isOutOfBoundsScroll) {
      event.preventDefault();
      event.stopPropagation();
    }
  });

  // Stop menu interactions from bubbling to body close handlers.
  ["click", "touchend", "touchstart", "touchmove"].forEach((eventType) => {
    menu.addEventListener(eventType, (event) => event.stopPropagation());
  });

  // Explicitly close when clicking the close anchor.
  menu.addEventListener("click", (event) => {
    const link = event.target.closest(`a[href="#${menuId}"]`);
    if (!link || !menu.contains(link)) return;

    event.preventDefault();
    event.stopPropagation();
    body.classList.remove(visibleClass);
  });

  // Click/tap outside menu closes it.
  ["click", "touchend"].forEach((eventType) => {
    body.addEventListener(eventType, hideMenu);
  });

  // Clicking any #menu toggle link opens/closes the panel.
  body.addEventListener("click", (event) => {
    const toggleLink = event.target.closest(`a[href="#${menuId}"]`);
    if (!toggleLink) return;

    event.preventDefault();
    event.stopPropagation();
    body.classList.toggle(visibleClass);
  });

  // Make each highlights card clickable using its existing link target.
  document.querySelectorAll(".highlights > section").forEach((section) => {
    const content = section.querySelector(".content");
    const primaryLink =
      section.querySelector("a.project-link") || section.querySelector("header a[href]");

    if (!content || !primaryLink) return;

    const navigate = () => {
      const href = primaryLink.getAttribute("href");
      const target = primaryLink.getAttribute("target");
      if (!href) return;

      if (target === "_blank") window.open(href);
      else window.location.href = href;
    };

    section.addEventListener("click", (event) => {
      // Let native anchor behavior run when directly clicking a link.
      if (event.target.closest("a")) return;
      navigate();
    });
  });

  const first = document.getElementById("checkbox-alpha");
  const second = document.getElementById("checkbox-beta");

  // Keep the pair of checkboxes mutually exclusive.
  const makeCheckboxesMutuallyExclusive = () => {
    if (!first || !second) return;

    first.addEventListener("change", () => {
      if (first.checked) second.checked = false;
    });

    second.addEventListener("change", () => {
      if (second.checked) first.checked = false;
    });
  };

  const hasAtLeastOneLogoChoice = () => {
    if (!first || !second) return true;
    return first.checked || second.checked;
  };

  makeCheckboxesMutuallyExclusive();

  // Lightweight anti-bot checks for contact form submissions.
  const setupSimpleBotDetector = () => {
    const contactForm = document.querySelector('form[action*="formly.email"]');
    if (!contactForm) return;

    const honeypot = contactForm.querySelector('input[name="hpot"]');
    const occupation = contactForm.querySelector("#category");
    const radioOptions = contactForm.querySelectorAll('input[name="radio"]');
    const minHumanDelayMs = 2500;
    const formLoadedAt = Date.now();

	const showError = (errorId, errorMessage) => {
		const errorElement = document.getElementById(errorId);
		if (errorElement) {
			errorElement.textContent = errorMessage;
		}
	};
	const clearError = (input) => {
		if (!input) return;
		const errorElement = document.getElementById(`${input.id}Error`);
		if (errorElement) errorElement.textContent = "";
		input.classList.remove('error');
	}

    contactForm.addEventListener("submit", (event) => {
      const isHoneypotFilled =
        honeypot && typeof honeypot.value === "string" && honeypot.value.trim() !== "";
      const isTooFastSubmit = Date.now() - formLoadedAt < minHumanDelayMs;
      const isOccupationMissing =
        occupation && typeof occupation.value === "string" && occupation.value.trim() === "";
      const isRadioChoiceMissing = !Array.from(radioOptions).some((radio) => radio.checked);
      const isLogoChoiceMissing = !hasAtLeastOneLogoChoice();

      if (isOccupationMissing) {
        event.preventDefault();
        event.stopPropagation();
        showError("occupationError", "Please select your occupation.");
      } else {
        const occupationError = document.getElementById("occupationError");
        if (occupationError) occupationError.textContent = "";
      }
      if (isRadioChoiceMissing) {
        event.preventDefault();
        event.stopPropagation();
        showError("radioError", "Please select an option for the number of pages.");
      } else {
        const radioError = document.getElementById("radioError");
        if (radioError) radioError.textContent = "";
      }
      if (isLogoChoiceMissing) {
        event.preventDefault();
        event.stopPropagation();
        showError("checkbox-alphaError", "Please select one logo option.");
      } else {
        clearError(first);
        clearError(second);
      }

      if (!isHoneypotFilled && !isTooFastSubmit) return;

      event.preventDefault();
      event.stopPropagation();
      alert("Submission blocked as potential automated traffic. Please try again.");
    });
  };

  setupSimpleBotDetector();
})();