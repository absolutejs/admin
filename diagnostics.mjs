// Package-owned offline checks. Only static call metadata is inspected.
const targets = [{ from: "@absolutejs/admin", name: "authorizeSiteAdmin" }];
function inspect(input, { absent, unknown }) {
  function admin(r) {
    const role = arg(r, 0),
      cap = arg(r, 1);
    validate(
      r,
      role,
      "a site admin role",
      (v) => typeof v === "string" && roles.has(v),
    );
    validate(
      r,
      cap,
      "a supported site capability",
      (v) => typeof v === "string" && capabilities.includes(v),
    );
    if (
      typeof role === "string" &&
      typeof cap === "string" &&
      roles.has(role) &&
      !roles.get(role)?.includes(cap)
    )
      r.errors.add(
        "The role lacks the requested capability. Check the authorization policy",
      );
  }
  function arg(r, index, key) {
    return r.call.argumentLiteral
      ? r.call.argumentLiteral(index, key)
      : unknown;
  }
  function validate(r, v, label, valid) {
    if (v === unknown) r.pending.add(label);
    else if (!valid(v)) r.errors.add("Provide " + label);
  }
  const capabilities = [
    "site.read",
    "site.deploy",
    "site.configure",
    "site.data.read",
    "site.data.manage",
    "site.secrets.manage",
    "site.security.read",
    "site.security.respond",
    "site.security.remediate",
    "site.team.manage",
    "site.delete",
  ];
  const roles = new Map([
    ["owner", capabilities],
    ["administrator", capabilities.slice(0, -1)],
    [
      "security",
      [
        "site.read",
        "site.security.read",
        "site.security.respond",
        "site.security.remediate",
      ],
    ],
    ["developer", capabilities.slice(0, 7)],
    ["viewer", ["site.read", "site.data.read", "site.security.read"]],
  ]);
  admin(input);
}
export default {
  contract: 1,
  check(context) {
    if (!context.reviewSource)
      return [
        {
          id: "source",
          label: "admin diagnostics",
          status: "skip",
          detail: "Use Doctor 0.147.0 or later for package source checks.",
        },
      ];
    return context.reviewSource(targets, inspect);
  },
};
