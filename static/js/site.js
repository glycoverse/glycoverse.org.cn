document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const header = document.querySelector('.site-header');
  const closeMenu = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
  });
  document.addEventListener('click', (event) => {
    if (!toggle.contains(event.target)) closeMenu();
  });
  document.addEventListener('focusin', (event) => {
    if (!header.contains(event.target)) closeMenu();
  });
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  });

  const dialog = document.querySelector('.intro-dialog');
  if (dialog?.showModal) {
    const video = dialog.querySelector('video');
    document.getElementById('video').addEventListener('click', (event) => {
      event.preventDefault();
      dialog.showModal();
      // Native controls remain available if the browser declines playback.
      video.play().catch(() => {});
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => video.pause());
  }

  document.querySelectorAll('[data-code-workbench]').forEach((workbench) => {
    const tabs = Array.from(workbench.querySelectorAll('[role="tab"]'));
    const panels = Array.from(workbench.querySelectorAll('[role="tabpanel"]'));
    const filename = workbench.querySelector('[data-editor-filename]');
    const copy = workbench.querySelector('.copy-code');
    const label = copy.querySelector('span');
    let resetLabel;

    if (navigator.clipboard?.writeText) {
      copy.hidden = false;
      copy.addEventListener('click', async () => {
        const code = workbench.querySelector('[role="tabpanel"]:not([hidden]) code');
        try {
          await navigator.clipboard.writeText(code.textContent);
          label.textContent = 'Copied';
        } catch {
          label.textContent = 'Copy failed';
        }
        clearTimeout(resetLabel);
        resetLabel = setTimeout(() => { label.textContent = 'Copy'; }, 2000);
      });
    }

    const selectTab = (tab, moveFocus = false) => {
      tabs.forEach((candidate) => {
        const selected = candidate === tab;
        candidate.classList.toggle('is-active', selected);
        candidate.setAttribute('aria-selected', String(selected));
        candidate.tabIndex = selected ? 0 : -1;
      });

      panels.forEach((panel) => {
        panel.hidden = panel.id !== tab.getAttribute('aria-controls');
      });

      filename.textContent = tab.dataset.file;
      label.textContent = 'Copy';

      if (moveFocus) {
        tab.focus();
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
          return;
        }

        event.preventDefault();
        let nextIndex = index;

        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = tabs.length - 1;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          nextIndex = (index + 1) % tabs.length;
        }
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        }

        selectTab(tabs[nextIndex], true);
      });
    });
  });
});
