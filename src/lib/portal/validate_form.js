import { web_url, phone_format } from "./form_rules.js";

let next_id = 0;

// Reuse each field's existing constraints. Optional fields stay optional.
export function validate_form(form) {
  const original_novalidate = form.noValidate;
  form.noValidate = true;
  const errors = new Map();
  let summary;

  function clear(field) {
    const entry = errors.get(field);
    if (!entry) return;
    entry.node.remove();
    field.removeAttribute("aria-invalid");
    const ids = (field.getAttribute("aria-describedby") || "").split(/\s+/).filter((id) => id && id !== entry.node.id);
    if (ids.length) field.setAttribute("aria-describedby", ids.join(" "));
    else field.removeAttribute("aria-describedby");
    errors.delete(field);
  }

  function message(field) {
    if (!field.willValidate) return "";
    const value = field.value || "";
    const trimmed = value.trim();
    if (field.required && ["text", "search", "email", "url", "tel", "textarea"].includes(field.type) && !trimmed) return "Enter a value; spaces alone cannot be saved.";
    if (field.type === "url" && trimmed && !web_url(trimmed)) return "Enter a full HTTP or HTTPS link, such as https://example.com, without a username or password.";
    if (field.type === "tel" && !phone_format(value)) return "Enter a phone number. Country codes, spaces, brackets, hyphens and extensions are allowed.";
    if (trimmed && field.minLength > 0 && trimmed.length < field.minLength) return `Enter at least ${field.minLength} characters.`;
    if (field.maxLength > 0 && value.length > field.maxLength) return `Use ${field.maxLength} characters or fewer.`;
    return field.validity.valid ? "" : field.validationMessage;
  }

  function show(field, text) {
    clear(field);
    const node = document.createElement("span");
    node.id = `field-error-${++next_id}`;
    node.className = "field_validation_error";
    node.textContent = text;
    const label = field.closest("label");
    if (label) label.append(node);
    else field.after(node);
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", [field.getAttribute("aria-describedby"), node.id].filter(Boolean).join(" "));
    errors.set(field, { node });
  }

  function update_summary() {
    for (const field of errors.keys()) if (!form.contains(field) || !field.willValidate) clear(field);
    if (!errors.size) {
      summary?.remove();
      summary = null;
      return;
    }
    if (!summary) {
      summary = document.createElement("p");
      summary.className = "form_validation_summary";
      summary.setAttribute("role", "alert");
      form.prepend(summary);
    }
    summary.textContent = `Check ${errors.size === 1 ? "the highlighted field" : `the ${errors.size} highlighted fields`}. Your entries have been kept.`;
  }

  function submit(event) {
    if (event.submitter?.formNoValidate) return;
    for (const field of [...errors.keys()]) clear(field);
    for (const field of form.querySelectorAll("input, select, textarea")) {
      // Email and URL whitespace is not meaningful; update the Svelte binding too.
      if (["email", "url"].includes(field.type) && field.value !== field.value.trim()) {
        field.value = field.value.trim();
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
      const error = message(field);
      if (error) show(field, error);
    }
    update_summary();
    if (!errors.size) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const first = errors.keys().next().value;
    for (let parent = first.parentElement; parent && parent !== form; parent = parent.parentElement) {
      if (parent.tagName === "DETAILS") parent.open = true;
    }
    first.focus({ preventScroll: true });
    first.scrollIntoView({ block: "center" });
  }

  function correct(event) {
    if (errors.has(event.target) && !message(event.target)) clear(event.target);
    update_summary();
  }
  form.addEventListener("submit", submit, true);
  form.addEventListener("input", correct);
  form.addEventListener("change", correct);
  return {
    destroy() {
      form.noValidate = original_novalidate;
      form.removeEventListener("submit", submit, true);
      form.removeEventListener("input", correct);
      form.removeEventListener("change", correct);
      for (const field of [...errors.keys()]) clear(field);
      summary?.remove();
    },
  };
}
