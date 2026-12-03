import { makeNamespaceSubcommands } from "./c";

// Non-prod environments; prod (a-parasut) has its own shortcut, `c`.
const CONTEXTS: { name: string; icon: string }[] = [
  { name: "dev", icon: "🟢" },
  { name: "staging", icon: "🟡" },
];

const namespaceSubcommands = makeNamespaceSubcommands();

const completionSpec: Fig.Spec = {
  name: "cn",
  description: "Connect to a non-prod pod's shell (pick context, namespace, then pod)",
  subcommands: CONTEXTS.map(({ name, icon }) => ({
    name,
    icon,
    description: "Kubernetes context",
    subcommands: namespaceSubcommands,
  })),
};

export default completionSpec;
